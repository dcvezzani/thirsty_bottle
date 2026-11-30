import type { CardView, TableView } from '@vct/shared';

/**
 * request-hand-view: is the "Ask to see hand" control offered for this seat's hand?
 * 'ask' = offer it; 'pending' = I already asked (shows "Asked…"); null = not offered (not seated, my own hand,
 * an empty seat, or nothing of that hand is hidden from me).
 */
export function canAskToSee(view: TableView, seatId: string | null | undefined): 'ask' | 'pending' | null {
  if (!seatId || !view.me.seatId || view.me.spectator || seatId === view.me.seatId) return null;
  const seat = view.seats.find((s) => s.id === seatId);
  if (!seat?.playerId) return null;
  const hand = view.zones.find((z) => z.kind === 'hand' && z.seatId === seatId);
  if (!hand || !hand.cards.some((c) => !c.known)) return null;
  const pending = (view.requests ?? []).some((r) => r.kind === 'see' && r.dir === 'outgoing' && r.seatId === seatId);
  return pending ? 'pending' : 'ask';
}

/** Cards of my hand that I have shown to someone (the eye-marked ones): "Stop showing my hand" is offered while any exist. */
export const hasShownCards = (cards: CardView[]) => cards.some((c) => !!c.shownTo?.length);

/**
 * open-hands-show: what the control for another seat's hand offers. With open hands on, 'show' looks at the hand at once (no
 * request) and 'hide' ends a look (offered while any of its cards is peeked at by me); with open hands off it is the request
 * flow ('ask' / 'pending'). null = nothing is offered (not seated, a spectator, my own hand, an empty seat, nothing hidden).
 */
export type HandLook = 'show' | 'hide' | 'ask' | 'pending' | null;

export function handLookState(view: TableView, seatId: string | null | undefined): HandLook {
  if (!view.settings?.openHands) return canAskToSee(view, seatId);
  if (!seatId || !view.me.seatId || view.me.spectator || seatId === view.me.seatId) return null;
  const seat = view.seats.find((s) => s.id === seatId);
  if (!seat?.playerId) return null;
  const hand = view.zones.find((z) => z.kind === 'hand' && z.seatId === seatId);
  if (!hand) return null;
  if (hand.cards.some((c) => c.peeked)) return 'hide';
  return hand.cards.some((c) => !c.known) ? 'show' : null;
}

/** The action a Show or Hide tap sends: peek at the hidden cards, or stop peeking at the ones I peeked at. */
export function handLookAction(view: TableView, seatId: string, state: 'show' | 'hide') {
  const hand = view.zones.find((z) => z.kind === 'hand' && z.seatId === seatId);
  if (!hand) return null;
  if (state === 'show') {
    const cards = hand.cards.filter((c) => !c.known).map((c) => c.h);
    return cards.length ? ({ type: 'peek', cards } as const) : null;
  }
  const cards = hand.cards.filter((c) => c.peeked).map((c) => c.h);
  return cards.length ? ({ type: 'unpeek', cards } as const) : null;
}

/** Handles of cards I am peeking at in other players' hands, other than the hand of `keepSeat` (the table I am looking at). */
export function looksToEnd(view: TableView, keepSeat: string | null): string[] {
  const out: string[] = [];
  for (const z of view.zones) {
    if (z.kind !== 'hand' || z.seatId === view.me.seatId || z.seatId === keepSeat) continue;
    for (const c of z.cards) if (c.peeked) out.push(c.h);
  }
  return out;
}
