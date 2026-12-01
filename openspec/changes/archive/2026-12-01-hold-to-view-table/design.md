## Context

A held drag opens a zone after about 300 ms (`dwellTick` in `drag.ts`), but only for spreads and piles; a seat chip is a drop target (`data-drop-seat`) whose target is `{ kind: 'seat' }`. Viewing another player's table is the UI state `viewSeat`, read through `shownSeat`; while it is set the board shows that seat's per-player zones and hand, and the seat bar lists every seat except the one shown, so the player's own chip appears.

## Goals / Non-Goals

**Goals:** reach another player's zones during a drag; return to where the player was.
**Non-Goals:** changing what may be dropped where; staying on the other table; a setting; any server change.

## Decisions

- **Hold over a seat.** `dwellTick` already measures how long the finger has rested. When the drag's target is a seat (`over.kind === 'seat'`), the rest lasts the dwell time, and the seat is not the table already shown, it sets `viewSeat` to that seat.
- **Remembering the way back.** The first time a drag switches the view, the table shown at that moment (`viewSeat`, null for the player's own) is remembered in the UI state (`dragReturn`). Switching again, to a third table or back to the player's own, keeps the same way back.
- **Going back.** `closeAfterDrag` (called when a drag ends or is cancelled) restores `viewSeat` from `dragReturn` and clears it. Holding over the player's own chip while another table is shown sets `viewSeat` to the remembered table and the drag carries on.
- **Drop targets.** Nothing changes: a drop is resolved by `targetAt` on the element under the finger, which after the switch is a zone of the shown table. The seat chip of the table now shown is not in the bar; the other chips, including the player's own, are.
- **A drag that follows its own finger.** Switching tables rebuilds the board and the hand dock, which removes the element that held the finger, so its pointer events stopped and the drag never ended. A drag now also listens at window level for the move, lift and cancel of the pointer that started it (the latest press when the drag begins) and ends there; the element handlers still run first and a second end finds no drag and does nothing.
- **The finger keeps carrying.** The carried handles are the viewer's own and do not change when the view does, so the drag is not interrupted; only the layout under the finger changes.

## Risks / Trade-offs

- The switch changes the layout under the finger (the viewing banner and the hand dock appear), which can move zones by a few dozen pixels; the finger keeps carrying and the player aims after the switch.
- The player's own chip moves into the bar when another table is shown; holding over it is the way back, and releasing elsewhere returns anyway.
