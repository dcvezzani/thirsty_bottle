## 1. Turning open hands off ends looks

- [x] 1.1 When the host turns open hands off, remove every player's peeks from cards in hands they do not own (reducer), with a reducer unit test and a server test that a viewer's look is cleared.

## 2. The Show and Hide control

- [x] 2.1 Add the pure `handLookState` (show, hide or none), use it in the viewed column's control and the seat sheet button (`Show` / `Hide` under open hands, `Ask to see` otherwise, none for spectators), send `peek` and `unpeek`, and end a look when the viewer stops viewing that table or leaves. Update the setting's label. Unit tests for the state and for ending a look.

## 3. Verification

- [x] 3.1 Add an e2e with two players and open hands: the control reads Show, shows the fronts to the viewer alone, logs one peek line, reads Hide, hides on Hide and when the viewer returns to their own table, and reads Ask to see with open hands off; turning open hands off while looking hides the hand. Run lint, unit and the full e2e suites.
