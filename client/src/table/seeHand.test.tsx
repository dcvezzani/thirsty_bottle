import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import type { CardView, TableView, ZoneView } from '@vct/shared';
import { canAskToSee, handLookAction, handLookState, hasShownCards, looksToEnd } from './seeHand';
import { AskToSee, StopShowingHand } from './HandControls';
import { Prompts, SeatSheet } from './Sheets';
import { useTable } from '../store/table';

vi.stubGlobal('ResizeObserver', class { observe() {} disconnect() {} unobserve() {} });
const send = vi.fn();
/** The action of the latest send (Sheets.tsx also passes an optional predictor as a second argument). */
const lastAction = () => send.mock.calls.at(-1)?.[0];
const original = useTable.getState().send;
useTable.setState({ send } as never);
afterEach(() => {
  cleanup();
  send.mockClear();
});
void original;

const card = (h: string, known: boolean, shownTo?: string[]): CardView => ({ h, faceUp: known, known, deck: 'd', def: h, ...(shownTo ? { shownTo } : {}) }) as unknown as CardView;
const hand = (seatId: string, cards: CardView[]) => ({ id: `hand:${seatId}`, name: 'Hand', kind: 'hand', seatId, layout: 'spread', cards }) as unknown as ZoneView;
const base = (over: Record<string, unknown> = {}) =>
  ({
    me: { playerId: 'pd', seatId: 's2', isHost: false, spectator: false },
    seats: [
      { id: 's1', playerId: 'pg', name: 'George', index: 0, handCount: 3 },
      { id: 's2', playerId: 'pd', name: 'Dave', index: 1, handCount: 1 },
      { id: 's3', playerId: null, name: '', index: 2, handCount: 0 },
    ],
    zones: [hand('s1', [card('a', false), card('b', false), card('c', true)]), hand('s2', [card('m', true)]), hand('s3', [])],
    requests: [],
    vacated: [],
    decks: [],
    settings: { openHands: false },
    ...over,
  }) as unknown as TableView;

describe('when the ask control is offered (3.1)', () => {
  it('offered for a hand with hidden cards; pending shows Asked…; never for my own, an empty seat, a spectator, or a fully shown hand', () => {
    expect(canAskToSee(base(), 's1')).toBe('ask');
    const pending = base({ requests: [{ id: 'r1', kind: 'see', dir: 'outgoing', seatId: 's1', from: 'pd', fromName: 'Dave', count: 0, to: '' }] });
    expect(canAskToSee(pending, 's1')).toBe('pending');
    expect(canAskToSee(base(), 's2')).toBeNull(); // my own
    expect(canAskToSee(base(), 's3')).toBeNull(); // empty seat
    expect(canAskToSee(base({ me: { playerId: 'x', seatId: null, isHost: false, spectator: true } }), 's1')).toBeNull();
    expect(canAskToSee(base({ zones: [hand('s1', [card('a', true), card('b', true)])] }), 's1')).toBeNull(); // nothing hidden
    expect(canAskToSee(base(), null)).toBeNull();
  });

  it('the button asks, and waits as "Asked…"', () => {
    render(<AskToSee view={base()} seatId="s1" />);
    fireEvent.click(screen.getByLabelText('Ask to see hand'));
    expect(send).toHaveBeenCalledWith({ type: 'seeAsk', seat: 's1' });
    cleanup();
    const pending = base({ requests: [{ id: 'r1', kind: 'see', dir: 'outgoing', seatId: 's1', from: 'pd', fromName: 'Dave', count: 0, to: '' }] });
    render(<AskToSee view={pending} seatId="s1" />);
    const b = screen.getByLabelText('Asked to see hand') as HTMLButtonElement;
    expect(b.textContent).toBe('Asked…');
    expect(b.disabled).toBe(true);
  });

  it('the seat sheet offers the same action', () => {
    render(<SeatSheet view={base()} seatId="s1" onClose={() => {}} />);
    fireEvent.click(screen.getByText('Ask to see hand'));
    expect(lastAction()).toEqual({ type: 'seeAsk', seat: 's1' });
  });

  it('the owner\'s prompt names the asker; Allow and Decline answer; the asker sees a waiting banner with Cancel', () => {
    const incoming = base({ me: { playerId: 'pg', seatId: 's1', isHost: false, spectator: false }, requests: [{ id: 'r1', kind: 'see', dir: 'incoming', seatId: 's1', from: 'pd', fromName: 'Dave', count: 0, to: '' }] });
    const { unmount } = render(<Prompts view={incoming} />);
    expect(screen.getByText('Dave asks to see your hand')).toBeTruthy();
    fireEvent.click(screen.getByText('Allow'));
    expect(lastAction()).toEqual({ type: 'seeRespond', requestId: 'r1', approve: true });
    fireEvent.click(screen.getByText('Decline'));
    expect(lastAction()).toEqual({ type: 'seeRespond', requestId: 'r1', approve: false });
    unmount();
    const outgoing = base({ requests: [{ id: 'r2', kind: 'see', dir: 'outgoing', seatId: 's1', from: 'pd', fromName: 'Dave', count: 0, to: '' }] });
    render(<Prompts view={outgoing} />);
    expect(screen.getByText('Waiting for George to let you see their hand…')).toBeTruthy();
    fireEvent.click(screen.getByText('Cancel'));
    expect(lastAction()).toEqual({ type: 'seeCancel', requestId: 'r2' });
  });
});

describe('stop showing my hand (3.2)', () => {
  it('is offered only while a card of my hand is shown, and unshows every hand card', () => {
    const idle = hand('s2', [card('a', true), card('b', true)]);
    const { container, rerender } = render(<StopShowingHand hand={idle} />);
    expect(container.firstChild).toBeNull();
    expect(hasShownCards(idle.cards)).toBe(false);
    rerender(<StopShowingHand hand={hand('s2', [card('a', true, ['pg']), card('b', true)])} />);
    fireEvent.click(screen.getByLabelText('Stop showing my hand'));
    expect(send).toHaveBeenCalledWith({ type: 'unshow', cards: ['a', 'b'] });
  });
});

describe('open-hands-show: looking at a hand without asking (2.1)', () => {
  const open = (over: Record<string, unknown> = {}) => base({ settings: { openHands: true }, ...over });
  const peeked = (h: string): CardView => ({ ...card(h, true), peeked: true }) as unknown as CardView;

  it('with open hands on the control is Show for a hand with hidden cards, and Hide while any card is peeked at', () => {
    expect(handLookState(open(), 's1')).toBe('show');
    expect(handLookState(open({ zones: [hand('s1', [peeked('a'), peeked('b'), card('c', true)]), hand('s2', [card('m', true)])] }), 's1')).toBe('hide');
    // a card that joined later stays hidden while the viewer is looking: Hide is still what is offered
    expect(handLookState(open({ zones: [hand('s1', [peeked('a'), card('b', false)]), hand('s2', [card('m', true)])] }), 's1')).toBe('hide');
  });

  it('never for my own hand, an empty seat, a spectator or a hand with nothing hidden; with open hands off it is the request flow', () => {
    expect(handLookState(open(), 's2')).toBeNull();
    expect(handLookState(open(), 's3')).toBeNull();
    expect(handLookState(open({ me: { playerId: 'x', seatId: null, isHost: false, spectator: true } }), 's1')).toBeNull();
    expect(handLookState(open({ zones: [hand('s1', [card('a', true)]), hand('s2', [card('m', true)])] }), 's1')).toBeNull();
    expect(handLookState(base(), 's1')).toBe('ask');
  });

  it('Show peeks at the hidden cards at once, with no request; Hide stops peeking at the peeked ones', () => {
    const v = open();
    expect(handLookAction(v, 's1', 'show')).toEqual({ type: 'peek', cards: ['a', 'b'] });
    render(<AskToSee view={v} seatId="s1" />);
    fireEvent.click(screen.getByLabelText('Show hand'));
    expect(send).toHaveBeenCalledWith({ type: 'peek', cards: ['a', 'b'] });
    expect(send).not.toHaveBeenCalledWith({ type: 'seeAsk', seat: 's1' });
    cleanup();
    send.mockClear();
    const looking = open({ zones: [hand('s1', [peeked('a'), peeked('b'), card('c', true)]), hand('s2', [card('m', true)])] });
    expect(handLookAction(looking, 's1', 'hide')).toEqual({ type: 'unpeek', cards: ['a', 'b'] });
    render(<AskToSee view={looking} seatId="s1" />);
    expect((screen.getByLabelText('Hide hand') as HTMLButtonElement).textContent).toBe('Hide');
    fireEvent.click(screen.getByLabelText('Hide hand'));
    expect(send).toHaveBeenCalledWith({ type: 'unpeek', cards: ['a', 'b'] });
  });

  it('a look ends when the viewer stops viewing that table: only other hands that are not the one viewed', () => {
    const v = open({ zones: [hand('s1', [peeked('a'), peeked('b')]), hand('s2', [peeked('m')]), hand('s3', [peeked('z')])] });
    expect(looksToEnd(v, 's1')).toEqual(['z']); // viewing George: Dave's own hand never counts, George's is kept
    expect(looksToEnd(v, null).sort()).toEqual(['a', 'b', 'z']); // back on my own table: every look ends
  });
});
