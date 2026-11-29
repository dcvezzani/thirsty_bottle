## Context

Choosing a drop slot in a pile follows finger travel with a speed-dependent gain (`RelativeScrub`), starting on top, and the fan is drawn inside the pile's zone, which widens to give room. Scrubbing a pile (pile-scrub-lens) follows the finger's position through a pinned lens (`createLens`) across the whole board, drawn by `LensFan`. The drop target is whatever zone is under the finger (`targetAt`), and a held drag opens a zone after about 300 ms (`dwellTick`).

## Goals / Non-Goals

**Goals:** the drop slot works like the view scrub: position over the whole board, a lens for precision, re-pinned on a rest.
**Non-Goals:** spreads, hands or columns; the loupe's behavior (it keeps showing the card at the slot); a setting.

## Decisions

- **Slots, not cards.** The lens is built over the number of slots: the pile's cards that stay (without the carried ones) plus one, so the last slot is the bottom. A finger maps to a slot, and the slot to the insertion index into the pile's full list by the existing `slotToIndex`.
- **Pinned at the hold, re-pinned at a rest.** When the pile opens (the dwell), the lens is pinned at the finger's x on the slot a plain layout puts there. Each further rest of about 300 ms pins it again at the finger's x on the slot it is on, as the scrub does, through a hook in `dwellTick`.
- **Board-wide fan.** While a pile is open for a drop the same `LensFan` as the scrub is drawn, with the carried cards left out, and the zone does not widen: `flowRows` is not given a pile as the open zone.
- **Keeping the drop on the pile.** `targetAt` first checks whether a pile is open for a drop and the point is inside the fan's rectangle (the board's width by the card row's height, with the existing exit margin); if so the target is that pile, with the slot's index. `dwellTick` closes the pile when the finger is outside that rectangle, instead of outside the zone's own box.
- **The loupe.** Unchanged: it shows the card at the slot (the card the dropped cards will sit above, or the last card for the bottom slot).
- **Retired.** `scrubGain.ts`, `RelativeScrub` and `openZone.from` were only used by the travel-based drop, so they are removed with their tests.

## Risks / Trade-offs

- Holding over the middle of the board puts the slot in the middle of the pile, so dropping on top needs a slide to the left end (or releasing before the hold finishes).
- The fan row can cover other zones while a pile is open for a drop; the finger leaving the row closes it.
- The drop target depends on the fan's rectangle, so it must be measured when the fan is drawn.
