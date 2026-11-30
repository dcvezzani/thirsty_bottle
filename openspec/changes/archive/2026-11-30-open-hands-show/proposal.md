## Why

"Open hands" lets players take cards from other hands without asking, but looking at another player's hand still needs their permission through "Ask to see". With open hands on, a player should be able to look at a hand straight away.

## What Changes

- With Open hands on, the "Ask to see" control on another player's table view and in their seat sheet becomes "Show". It reveals that hand to the viewer at once, with no request and no prompt to the owner, and reads "Hide" while the viewer is looking.
- The reveal is private to the viewer, and the log says that they peeked at the hand's cards (naming no card) for everyone.
- It ends when the viewer taps "Hide", stops viewing that player's table, or the host turns Open hands off. Cards that join the hand later stay hidden, so "Show" returns for them.
- With Open hands off nothing changes: the viewer asks and the owner answers. Spectators get no control.
- The setting's label becomes "Open hands: look at and take cards from hands without asking".

## Capabilities

### New Capabilities

### Modified Capabilities
- `table-play`: with open hands on, a hand can be looked at without asking, and turning open hands off ends such looks.

## Impact

- `client/src/table/seeHand.ts`, `HandControls.tsx` and `Sheets.tsx` (the control, its label and the setting's label), and a small look-tracking state so a look ends when the viewer leaves that table.
- `shared/src/reducer.ts`: turning Open hands off clears the peeks others have into hands.
- No new action: the existing `peek` and `unpeek` are reused.
- Tests: reducer and client unit tests, and an e2e with two players.
