import type { TableView } from '@vct/shared';
import { getSocket } from '../store/app';
import { useTable } from '../store/table';
import { predictMove } from '../store/predict';
import { useUI, type DropTarget } from './ui';
import { EdgeScroller, bandSpeed } from './edgeScroll';
import { pointInRect } from './pileDrop';
import { holdViewStep } from './holdView';

/** Drop-target resolvers registered by rendered zones: client point → insertion index / free position. */
export const dropRegistry = new Map<string, (x: number, y: number) => { index?: number; pos?: { x: number; y: number } }>();
/** pile-drop-lens: pins an open pile's lens again at the finger's x (called when the carrying finger rests). */
export const pinRegistry = new Map<string, (x: number) => void>();

/** The pointer type of the latest press anywhere (a drag does not carry its own): the loupe is for touch and pen. */
let lastPointer = 'touch';
let lastPointerId = -1;
if (typeof document !== 'undefined')
  document.addEventListener(
    'pointerdown',
    (e) => {
      lastPointer = e.pointerType;
      lastPointerId = e.pointerId;
    },
    true,
  );

// hold-to-view-table: the board can change under a drag (another player's table replaces my zones and my hand's row is
// rebuilt), which drops the element that held the finger. The drag follows its own finger at window level, so it still
// ends where the finger lifts. (Element handlers run first; a second end finds no drag and does nothing.)
let dragPointer = -1;
const onWinMove = (e: PointerEvent) => {
  if (e.pointerId === dragPointer) moveDrag(e.clientX, e.clientY);
};
const onWinUp = (e: PointerEvent) => {
  if (e.pointerId === dragPointer) void endDrag(e.clientX, e.clientY);
};
const onWinCancel = (e: PointerEvent) => {
  if (e.pointerId === dragPointer) cancelDrag();
};
function watchWindow(on: boolean) {
  if (typeof window === 'undefined') return;
  const f = on ? window.addEventListener.bind(window) : window.removeEventListener.bind(window);
  f('pointermove', onWinMove as EventListener);
  f('pointerup', onWinUp as EventListener);
  f('pointercancel', onWinCancel as EventListener);
}
export const lastPointerType = () => lastPointer;

let lastSent = 0;
let boardEl: HTMLElement | null = null;
export function setBoardElement(el: HTMLElement | null) {
  boardEl = el;
}

function boardCoords(x: number, y: number) {
  const r = boardEl?.getBoundingClientRect();
  if (!r) return { x: 0, y: 0 };
  return { x: (x - r.left) / Math.max(1, r.width), y: (y - r.top) / Math.max(1, r.height) };
}

function broadcast(x: number, y: number, end = false) {
  const t = useTable.getState();
  const d = useUI.getState().drag;
  if (!t.tableId || !d) return;
  const now = performance.now();
  if (!end && now - lastSent < 66) return; // ~15 Hz
  lastSent = now;
  const p = boardCoords(x, y);
  getSocket()?.send({ t: 'table.drag', tableId: t.tableId, handles: d.handles, x: p.x, y: p.y, ...(end ? { end: true } : {}) });
}

/** The fan overlay's rectangle of the pile that is open for a drop, if any. */
function openFanRect(): { id: string; rect: DOMRect } | null {
  const open = useUI.getState().openZone;
  if (!open) return null;
  const fan = document.querySelector<HTMLElement>(`.pile-fan[data-fan-zone="${CSS.escape(open.id)}"]`);
  return fan ? { id: open.id, rect: fan.getBoundingClientRect() } : null;
}

export function targetAt(x: number, y: number): DropTarget {
  // pile-drop-lens: a finger in the open pile's fan row keeps the drop on that pile, even over a neighbouring zone
  const fan = openFanRect();
  if (fan && useUI.getState().drag && pointInRect(fan.rect, x, y, OPEN_EXIT_MARGIN)) {
    return { kind: 'zone', zone: fan.id, ...(dropRegistry.get(fan.id)?.(x, y) ?? {}) };
  }
  const els = document.elementsFromPoint(x, y) as HTMLElement[];
  for (const el of els) {
    const seat = el.closest<HTMLElement>('[data-drop-seat]');
    if (seat) return { kind: 'seat', seat: seat.dataset.dropSeat! };
    const zone = el.closest<HTMLElement>('[data-drop-zone]');
    if (zone) {
      const id = zone.dataset.dropZone!;
      const r = dropRegistry.get(id)?.(x, y) ?? {};
      return { kind: 'zone', zone: id, ...r };
    }
  }
  return null;
}

// --- scrolling while dragging (table-scrolling) ---
const edge = new EdgeScroller();
let edgeFrame = 0;
let edgeLast = 0;
function edgeTick(now: number) {
  edgeFrame = 0;
  const d = useUI.getState().drag;
  if (!d || !boardEl) return edge.reset();
  const r = boardEl.getBoundingClientRect();
  const v = edge.speed(d.y, now, r.top, r.bottom);
  const dt = Math.min(50, now - (edgeLast || now));
  edgeLast = now;
  if (v !== 0) {
    const before = boardEl.scrollTop;
    boardEl.scrollTop += (v * dt) / 1000;
    // the zone under the cards changed: re-evaluate the drop target
    if (boardEl.scrollTop !== before) useUI.setState({ drag: { ...d, over: targetAt(d.x, d.y) } });
  }
  if (bandActive(d.y, r)) edgeFrame = requestAnimationFrame(edgeTick);
  else edge.reset();
}
function bandActive(y: number, r: DOMRect) {
  return bandSpeed(y, r.top, r.bottom) !== 0;
}
function edgeWatch(y: number) {
  if (!boardEl || edgeFrame) return;
  if (!bandActive(y, boardEl.getBoundingClientRect())) return;
  edgeLast = 0;
  edgeFrame = requestAnimationFrame(edgeTick);
}
function edgeStop() {
  cancelAnimationFrame(edgeFrame);
  edgeFrame = 0;
  edge.reset();
}

// --- scrub-loupe: a held drag opens the zone under the cards so a slot can be aimed at ---
export const OPEN_DWELL_MS = 300;
const OPEN_EXIT_MARGIN = 16;
let rest = { x: 0, y: 0, t: 0 };
let dwellTimer: ReturnType<typeof setInterval> | null = null;

/** A zone can open in place when it is a spread with room to give (a fit-width card row on the board), or a pile that has cards. */
export function openable(id: string) {
  const q = CSS.escape(id);
  return !!document.querySelector(`.zone.zone-spread.w-fit[data-drop-zone="${q}"]`) || !!document.querySelector(`.zone.zone-pile:not([data-count="0"])[data-drop-zone="${q}"]`);
}

let pinnedFor = -1;
function dwellTick() {
  const d = useUI.getState().drag;
  if (!d) return stopDwell();
  const now = performance.now();
  if (Math.hypot(d.x - rest.x, d.y - rest.y) > 8) rest = { x: d.x, y: d.y, t: now };
  const open = useUI.getState().openZone;
  if (open) {
    // stays open until the finger has clearly left the zone, so shifting neighbours cannot make it flicker
    // (a pile open for a drop is as wide as its fan: the finger has to leave the fan's row)
    const fan = openFanRect();
    const el = document.querySelector(`[data-drop-zone="${CSS.escape(open.id)}"]`);
    const r = fan?.rect ?? el?.getBoundingClientRect();
    const inside = !!r && pointInRect(r, d.x, d.y, OPEN_EXIT_MARGIN);
    if (!inside && !open.pinned) useUI.setState({ openZone: null });
    // pile-drop-lens: a rest pins the pile's lens again under the finger
    else if (fan && now - rest.t >= OPEN_DWELL_MS && pinnedFor !== rest.t) {
      pinnedFor = rest.t;
      pinRegistry.get(open.id)?.(d.x);
    }
  }
  // hold-to-view-table: resting over a seat chip shows that player's table, so the cards can be dropped on its zones
  if (now - rest.t >= OPEN_DWELL_MS && d.over?.kind === 'seat') {
    const view = useTable.getState().view;
    const st = useUI.getState();
    const step = view ? holdViewStep({ view, viewSeat: st.viewSeat, dragReturn: st.dragReturn, overSeat: d.over.seat }) : null;
    if (step) {
      useUI.setState({ viewSeat: step.viewSeat, dragReturn: step.dragReturn });
      rest = { x: d.x, y: d.y, t: now }; // the layout changes under the finger: wait again before opening anything else
      const cur = useUI.getState().drag;
      if (cur) useUI.setState({ drag: { ...cur, over: targetAt(cur.x, cur.y) } });
      return;
    }
  }
  if (now - rest.t >= OPEN_DWELL_MS && d.over?.kind === 'zone' && d.over.zone !== open?.id && openable(d.over.zone)) {
    useUI.setState({ openZone: { id: d.over.zone, pinned: false } });
    // evaluate the target now that the zone is open (a resting finger sends no move): the gap and the loupe show at once
    const cur = useUI.getState().drag;
    if (cur) useUI.setState({ drag: { ...cur, over: targetAt(cur.x, cur.y) } });
  }
}
function stopDwell() {
  if (dwellTimer) clearInterval(dwellTimer);
  dwellTimer = null;
}

export function startDrag(handles: string[], fromZone: string, x: number, y: number) {
  useUI.setState({ drag: { handles, fromZone, x, y, over: null }, preview: null, loupe: null, viewed: null, dragReturn: null });
  rest = { x, y, t: performance.now() };
  pinnedFor = -1;
  stopDwell();
  dragPointer = lastPointerId;
  watchWindow(true);
  dwellTimer = setInterval(dwellTick, 60);
  broadcast(x, y);
  edgeWatch(y);
}

export function moveDrag(x: number, y: number) {
  const d = useUI.getState().drag;
  if (!d) return;
  useUI.setState({ drag: { ...d, x, y, over: targetAt(x, y) } });
  broadcast(x, y);
  edgeWatch(y);
}

/** A drop (or a cancel) closes a zone that the drag opened; a pinned one stays only if the cards went back into it. */
function closeAfterDrag(droppedInto: string | null) {
  stopDwell();
  watchWindow(false);
  const open = useUI.getState().openZone;
  if (open && !(open.pinned && open.id === droppedInto)) useUI.setState({ openZone: null });
  // hold-to-view-table: back to the table that was on screen when the drag began
  const ret = useUI.getState().dragReturn;
  if (ret) useUI.setState({ viewSeat: ret.seat, dragReturn: null });
  // pile-drop-lens: the lens and the loupe that followed the slot go with the drag (no scrub is running during a one-finger drag)
  const st = useUI.getState();
  if (st.dropLens) useUI.setState({ dropLens: null });
  if (st.loupe && !st.viewed) useUI.setState({ preview: null, loupe: null });
}

export function cancelDrag() {
  edgeStop();
  closeAfterDrag(null);
  const d = useUI.getState().drag;
  if (d) broadcast(d.x, d.y, true);
  useUI.setState({ drag: null });
}

/** Destination zone id for a target. */
export function destZone(view: TableView, t: DropTarget): string | null {
  if (!t) return null;
  if (t.kind === 'seat') return `hand:${t.seat}`;
  return view.zones.some((z) => z.id === t.zone) ? t.zone : null;
}

/** Default face for a move: playing from my hand to a shared zone turns cards face up unless "face down" is on. */
export function defaultFace(view: TableView, from: string, to: string, faceDown: boolean): 'up' | 'down' | undefined {
  const src = view.zones.find((z) => z.id === from);
  const dst = view.zones.find((z) => z.id === to);
  if (!src || !dst) return undefined;
  if (dst.kind !== 'hand' && src.kind === 'hand' && src.seatId === view.me.seatId) return faceDown ? 'down' : 'up';
  if (dst.kind !== 'hand' && faceDown) return 'down';
  return undefined;
}

export async function moveCards(handles: string[], from: string, to: string, opts: { index?: number; pos?: { x: number; y: number }; face?: 'up' | 'down' } = {}) {
  const view = useTable.getState().view;
  if (!view || !handles.length) return;
  const face = opts.face ?? defaultFace(view, from, to, useUI.getState().faceDown);
  const action = { type: 'move' as const, cards: handles, to, ...(opts.index !== undefined ? { index: opts.index } : {}), ...(face ? { face } : {}), ...(opts.pos ? { pos: opts.pos } : {}) };
  useUI.getState().clear();
  useUI.getState().pushRecent(to);
  return useTable.getState().send(action, (v) => predictMove(v, handles, to, opts.index, face));
}

export async function endDrag(x: number, y: number) {
  edgeStop();
  const d = useUI.getState().drag;
  if (!d) return;
  const over = targetAt(x, y);
  broadcast(x, y, true);
  useUI.setState({ drag: null });
  closeAfterDrag(over?.kind === 'zone' ? over.zone : null);
  const view = useTable.getState().view;
  if (!view) return;
  const to = destZone(view, over);
  if (!to) return;
  let index = over?.kind === 'zone' ? over.index : undefined;
  if (to === d.fromZone && index !== undefined) {
    // reordering within a zone: index is relative to the list after removal
    const z = view.zones.find((zz) => zz.id === to)!;
    const before = z.cards.slice(0, index).filter((c) => d.handles.includes(c.h)).length;
    index -= before;
    const unchanged = z.cards.findIndex((c) => c.h === d.handles[0]) === index && d.handles.length === 1;
    if (unchanged) return;
  }
  if (to === d.fromZone && index === undefined && !(over?.kind === 'zone' && over.pos)) return;
  return moveCards(d.handles, d.fromZone, to, { index, pos: over?.kind === 'zone' ? over.pos : undefined });
}
