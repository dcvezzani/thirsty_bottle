## Why

A seat chip is a drop target that passes cards to that player's hand, but a player's per-player zones, such as a Tableau, can only be reached by viewing their table, and a drag cannot get there: the player has to drop the cards, open the view, and pick them up again.

## What Changes

- While carrying cards, holding still over another player's seat chip for about 300 ms switches the board to that player's table, as "View table" does, so the cards can be released on one of their per-player zones, on their hand, or on a shared zone.
- Passing over a chip without holding does nothing, and a drop on the chip itself still passes the cards to that hand.
- The board returns to the table the player was looking at when the drag began: after the drop, if the drag is cancelled, or early by holding over the player's own chip, which appears in the bar while another table is shown.
- Only the client's view changes; the drop rules are unchanged (passing is always allowed, taking back still needs consent unless open hands is on).

## Capabilities

### New Capabilities

### Modified Capabilities
- `table-play`: a held drag over a seat opens that player's table for the drop and returns afterwards.

## Impact

- `client/src/table/drag.ts` (the hold over a seat in `dwellTick`, and returning the view when a drag ends or is cancelled), `client/src/table/ui.ts` (remembering the view to return to), `client/src/table/Seats.tsx` (chips keep working as drop targets in either view).
- No server change.
- Tests: unit tests for when a hold opens a table and which view is returned to, and an e2e that carries a card over a chip, drops it on another player's per-player zone and lands back on the player's own table.
