## 1. Board-wide fan for a drop

- [x] 1.1 Draw the lens fan across the board while a pile is open for a drop (carried cards left out), stop widening the pile's zone for a drop, and keep the drop on the pile while the finger is inside the fan's row (closing it when the finger leaves). Unit tests for the locking and closing rules.

## 2. Slot by position

- [x] 2.1 Make the drop slot the one under the finger through the lens over the staying cards plus one, pinned at the hold and pinned again at each rest; remove the travel-based code (`scrubGain.ts`, `RelativeScrub`, `openZone.from`) and its tests. Unit tests for the slot mapping and the re-pin.

## 3. Verification

- [x] 3.1 Update the pile-drop e2e and add: hold over a pile and see it fan across the board; release at the finger's slot; slide edge to edge (left end is the top slot, right end the bottom); small steps in the lens move one slot; resting re-pins; sliding over the neighbouring Discard keeps the drop on the pile; leaving the row closes it; a quick pass still drops on top; the loupe follows the slot. Run lint, unit and the full e2e suites.
