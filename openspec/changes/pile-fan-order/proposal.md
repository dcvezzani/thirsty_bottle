## Why

The temporary fan a pile turns into while it is scrubbed or held over for a drop has three faults. Its order is backwards: the top card is drawn at the left and painted underneath the cards below it, so the card a player wants most is the most hidden. It spills across neighbouring zones instead of sitting in a zone. And a pile of a few cards gets one huge slot beside a dense lens, leaving large, uneven gaps.

## What Changes

- The fan reads like a hand: the deepest card at the left, the top card at the right, each card painted over the one to its left. Sliding left goes deeper, sliding right returns to the top. Applies to the view scrub and to the drop slot; a drop's slot is still counted from the top, so the top slot is now at the right end.
- A press still selects the card under the finger, so pressing a pile that sits at the left edge starts on a deep card; a quick pull still takes the top card.
- No slot is wider than one card, so a fan never has a gap wider than a card. A pile whose cards fit the board is a plain, evenly spaced spread (starting at the board's left edge); only a pile too big for that is fisheyed, with 15 px slots around the pin narrowing smoothly outwards to a floor of 2 px. The whole pile still spans the board when it needs to.
- The fan is drawn in a tray styled as the pile's own zone (border, colour, label), spanning the board over the pile's row, so the zone looks expanded to hold it. Nothing reflows, so the pile does not move under the finger.
- The loupe, the See face-down chip, pinning and re-pinning, and the drop's row locking are unchanged.

## Capabilities

### New Capabilities

### Modified Capabilities
- `card-handling`: the order of a pile's fan, the no-gap slot rule, and the zone-styled tray; the lens and drop requirements are updated to match.

## Impact

- `client/src/table/scrubLens.ts` (slot profile, reversed order), `client/src/table/Zones.tsx` (index/slot mapping reversed for scrub and drop, `LensFan` drawn as a tray with the z-order reversed), `client/src/styles.css` (tray).
- No server change: `move` still takes an index from the top.
- Tests: unit tests for the slot profile and the order mapping; e2e updates to pile-scrub and pile-drop-lens (direction) plus a small-pile no-gap check.
