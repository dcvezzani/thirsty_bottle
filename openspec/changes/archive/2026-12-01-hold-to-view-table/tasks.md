## 1. Open a table under a held drag

- [x] 1.1 Switch the board to another player's table when a carried drag has rested over their seat chip for the dwell time, remembering the table shown when the drag began, and return to it when the drag ends, is cancelled or rests over the player's own chip. Make the drag follow its own finger at window level so a changed board cannot strand it. Unit tests for when a hold opens a table, that passing over does not, and which view is returned to (including starting on a third table).

## 2. Verification

- [x] 2.1 Add an e2e with two players: carry a card over the other player's chip and hold until their table opens, drop it on their per-player zone and land back on the player's own table; drop on the chip still passes to the hand; passing over does not switch; hold over the player's own chip returns early; a cancelled drag returns. Run lint, unit and the full e2e suites.
