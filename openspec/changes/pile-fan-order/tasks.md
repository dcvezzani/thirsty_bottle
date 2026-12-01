## 1. Layout

- [ ] 1.1 Rework `createLens` in `scrubLens.ts`: slots never wider than a card; a pile that fits (`n * 15 <= width`) is an even spread from the board's left edge with no lens; a larger one uses the 15 px lens with a smooth ramp outwards and a 2 px floor; add the position/index mapping helpers (top at the right). Unit tests: even small spread, widths within [2, card width], non-increasing away from the pin, sum equals width, clamping at both ends, mapping round trip.

## 2. Order and tray

- [ ] 2.1 Use the mapping in `Zones.tsx` for the scrub (index, pin, preview) and the drop (slot `S - 1 - s`), paint the fan with the top card on top, and draw `LensFan` in a tray in the zone's own style (border, colour, label) over the pile's row, with no reflow. Unit tests for the scrub and drop mappings and the paint order.

## 3. Verification

- [ ] 3.1 Update the pile-scrub and pile-drop-lens e2e for the new direction (left end deepest or bottom slot, right end top), and add: a 7-card pile is an even spread with no gap wider than a card; the tray is drawn with the zone's colour and name and the layout does not move; a press right of a short spread shows the top card. Run lint, unit and the full e2e suites.
