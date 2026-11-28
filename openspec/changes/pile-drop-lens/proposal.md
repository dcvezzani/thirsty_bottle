## Why

Choosing where in a pile a carried card goes follows how far the finger travels from the top, while scrubbing a pile follows where the finger is, through a lens, across the whole board. The two feel different, and the drop can only reach the part of the pile within the zone's width. Choosing a drop location should work like the view scrub.

## What Changes

- Holding a carried card over a pile for about 300 ms fans it out across the full width of the board, as scrubbing a pile does. The drop slot is the one under the finger, through the same pinned lens: pinned where the finger held, and pinned again wherever it rests for about 300 ms. Any depth is reachable in one slide, and about 15 px steps in the lens move one slot.
- Releasing drops the carried cards at the slot under the finger, counted without the carried cards. Holding over the middle of the board puts the slot in the middle of the pile; sliding to the left end is the top, and releasing before the hold finishes still drops on top.
- While the pile is open for a drop, a finger inside the fan's row keeps the drop on that pile even over a neighbouring zone, and leaving that row closes the pile.
- The pile's zone no longer widens for a drop, since the fan is board-wide.
- The loupe still shows the card at the slot. The speed-based travel gap, used only by the drop, is retired.
- Spreads' hold-to-open, the view scrub and the face-down chip are unchanged.

## Capabilities

### New Capabilities

### Modified Capabilities
- `card-handling`: a held drag over a pile chooses the drop slot by position through a pinned lens, and the drop stays on the pile while the finger is in the fan's row.

## Impact

- `client/src/table/Zones.tsx` (the drop resolver uses the lens, the board-wide fan is drawn for a drop), `client/src/table/drag.ts` (target locking, closing, re-pinning on a rest), and removal of the travel code (`scrubGain.ts`, `RelativeScrub`, `openZone.from`).
- No server change: `move` already takes an `index`.
- Tests: unit tests for the locking and the slot mapping, and an e2e that holds over a pile, slides edge to edge, re-pins by resting and crosses a neighbouring zone.
