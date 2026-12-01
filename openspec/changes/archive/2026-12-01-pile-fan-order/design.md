# Design

## Context

`createLens(n, left, width, pin)` in `scrubLens.ts` lays out one slot per card across the board, with `K = 6` cards of 15 px around the pin and everything else sharing the rest. It works in card order, index 0 (the top of the pile) at the left. `LensFan` in `Zones.tsx` draws the cards at those slots in a `position: fixed` overlay with `zIndex = i + 1`, so deeper cards cover shallower ones. The drop uses the same lens over the staying cards plus one, with slot 0 the top; `slotToIndex` turns a slot into the move's insertion index.

Observed faults: a 7-card pile gets six 15 px slots and one slot about 300 px wide (no upper bound on a slot); the overlay has no zone styling and floats over neighbours; the top card is leftmost and buried.

## Goals / Non-Goals

**Goals:**
- Fan order like a hand (deepest left, top right, top painted on top) for both scrub and drop.
- No slot wider than a card; small piles are an even spread; large piles keep the lens and still span the board.
- The fan reads as its zone expanded, without moving the layout.

**Non-Goals:**
- Changing the gestures, the pinning/re-pinning rule, the row locking, the loupe or the See face-down chip.
- Any server or protocol change.

## Decisions

1. **Layout in screen positions, mapping at the edges.** `createLens` lays out `n` slots left to right and knows nothing of pile order. Position `q` holds card `n - 1 - q` (top at the right). Two tiny pure helpers (`posToIndex(n, q)` and its inverse, the same function) convert at the call sites in `Zones.tsx`: scrub (`indexAt` result and the pin's card), the preview, and the fan's draw order. For a drop with `S` slots, slot `s` (0 = top) sits at position `S - 1 - s`. `slotToIndex` and the move's index are unchanged, so the server and the reducer are untouched.
2. **Slot width profile.** Let `cap = card width` and `Ls = 15`. If `n * Ls <= width` the pile fits: slots are all `min(cap, width / n)`, the spread starts at the board's left edge and ends at `left + n * slot`; there is no lens and the pin is ignored. Otherwise the lens applies: `K` cards of `Ls` around the pin (shrinking as today so the others stay at least 2 px), and the others share the remainder, which is under `Ls` by construction, so no slot exceeds `Ls`, let alone a card. The jump from 15 px to the outer slot is eased over a few cards with a linear ramp in slot width (sum kept equal to the width) so neighbouring slots differ by a bounded ratio; a unit test asserts widths are non-increasing away from the pin, within `[2, cap]`, and sum to the width.
3. **Presses past a short spread.** `indexAt` clamps to the last position, so a press to the right of a short spread shows the top card, and one to its left clamps to the deepest.
4. **Drawn order.** Cards are painted with `zIndex` increasing toward the top card (position order), so the top card is on top and the deepest at the back; the focus card is still raised and enlarged.
5. **Tray, not reflow.** `LensFan` already sits at `position: fixed` across the board. It gains a backing in the zone's own styling: the tray element draws the zone's background, dashed border, left colour bar and `name · count` label, sized to the board width and the pile row's height (label included), placed exactly over the pile's row. Cards are drawn inside it. The pile zone itself is not resized, so nothing moves and `anchor` stays valid. Rejected: widening the real zone (it reflows its siblings and moves the pile under the finger, which already misread slides once, so `anchor` was added); an overlay with no backing (what exists, reads as cards spilling over neighbours).
6. **The pile's own row.** The tray covers the pile's row but the zone label inside it uses the zone's colour, so the player sees one zone, wider. The row-lock rectangle used by the drop (`.pile-fan[data-fan-zone]`) stays the cards' own box, so locking is unchanged.

## Risks / Trade-offs

- A press at a left-edge pile starts on a deep card; chosen deliberately to keep "where my finger is is the target". A quick pull still takes the top card, and the loupe shows which card is under the finger.
- A tray over other zones hides them while the finger is down; it goes away with the fan, and the drop's row locking already treats that row as the pile's.
- Reversing the mapping touches the scrub, the drop slot and the preview; the unit tests pin each mapping, and the e2e checks direction at both ends.
