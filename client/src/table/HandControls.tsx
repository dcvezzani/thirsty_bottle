import type { TableView, ZoneView } from '@vct/shared';
import { useTable } from '../store/table';
import { handLookAction, handLookState, hasShownCards } from './seeHand';

/**
 * request-hand-view: "Ask to see hand" on another player's hand ("Asked…" while waiting for their answer).
 * open-hands-show: with open hands on it is "Show" (look at once, no request) and then "Hide".
 */
export function AskToSee({ view, seatId }: { view: TableView; seatId: string | null }) {
  const state = handLookState(view, seatId);
  if (!state) return null;
  const label = { show: 'Show', hide: 'Hide', ask: 'Ask to see', pending: 'Asked…' }[state];
  const aria = { show: 'Show hand', hide: 'Hide hand', ask: 'Ask to see hand', pending: 'Asked to see hand' }[state];
  return (
    <button
      className="hand-action"
      aria-label={aria}
      disabled={state === 'pending'}
      onClick={() => {
        if (state === 'ask') return void useTable.getState().send({ type: 'seeAsk', seat: seatId! });
        if (state === 'show' || state === 'hide') {
          const a = handLookAction(view, seatId!, state);
          if (a) void useTable.getState().send(a);
        }
      }}
    >
      {label}
    </button>
  );
}

/** request-hand-view: ends every show of my hand cards in one tap (offered while any of them is shown). */
export function StopShowingHand({ hand }: { hand: ZoneView }) {
  if (!hasShownCards(hand.cards)) return null;
  return (
    <button className="hand-action" aria-label="Stop showing my hand" onClick={() => useTable.getState().send({ type: 'unshow', cards: hand.cards.map((c) => c.h) })}>
      Stop showing
    </button>
  );
}
