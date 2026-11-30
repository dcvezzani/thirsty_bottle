## Context

"Open hands" (`settings.openHands`) already lets players take, rotate and peek at cards in other players' hands: the reducer skips its `isOthersOwned` checks when it is on, and the log line for a peek names no card. "Requesting to see a hand" is a separate feature: `seeAsk`, a prompt to the owner, and on allowing the hand is shown to the asker like "Show to…". The control is `AskToSee` in `HandControls.tsx` (the viewed column) and a button in the seat sheet, both gated by `canAskToSee`.

## Goals / Non-Goals

**Goals:** look at another's hand at once when open hands is on; the viewer alone sees it; it ends when the viewer looks away or the setting is turned off.
**Non-Goals:** a new action or log text; changing the request flow when open hands is off; letting spectators look.

## Decisions

- **Reuse peek.** "Show" sends one `peek` for the hand's hidden cards, which the reducer already allows on others' hands when open hands is on, which keeps the look private to the viewer (`peekedBy`) and logs one line for everyone. "Hide" sends `unpeek` for the cards the viewer peeked at in that hand. No server change is needed for these.
- **The control.** A pure `handLookState(view, seatId)` returns `'show'` (open hands on, seated viewer, another player's hand with hidden cards), `'hide'` (some of the hand's cards are `peeked` by the viewer) or `null`, and the existing `canAskToSee` stays for open hands off. The control and the seat sheet button pick `Show` or `Hide` from it, or `Ask to see` as before. `Hide` takes precedence while any card is peeked; a card that joined later is hidden, so after a look `Show` is not offered until the viewer hides or looks again (the control offers `Hide`, and a second tap of `Show` after `Hide` re-peeks everything hidden).
- **Ending a look.** The UI keeps which seat the viewer is looking at. When the shown seat changes away from it, or the table screen goes away, the client sends `unpeek` for the cards it peeked in that hand.
- **Open hands off.** When the host turns open hands off, the reducer removes every player's peeks from cards in hands they do not own, so a look cannot outlast the setting. The viewer's control then reads `Ask to see`.
- **Labels.** The setting reads "Open hands: look at and take cards from hands without asking"; the control and the seat sheet button read `Show` or `Hide` under open hands and `Ask to see` otherwise.

## Risks / Trade-offs

- A peek logs a line naming the hand and the count, so looking is never secret; that is intended.
- Because it is a peek, cards that join the hand later are hidden from a viewer who is already looking, and they must tap `Hide` then `Show` to see them.
- Clearing peeks when the setting is turned off also clears peeks of others' hands made before it was turned on by the same route, which is the intended end of the permission.
