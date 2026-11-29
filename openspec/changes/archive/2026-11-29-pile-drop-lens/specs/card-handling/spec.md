## MODIFIED Requirements

### Requirement: Piles open under a held drag
While a player carries cards, holding still over a pile that has cards for about 300 ms SHALL fan the pile out across the full width of the board, with the drop slot under the finger through a lens pinned where the finger held and again wherever it rests for about 300 ms. Releasing SHALL drop the cards at that slot, counted from the top, and the pile SHALL collapse. Releasing before the hold, or over an empty pile, SHALL drop the cards on top.

#### Scenario: Drop into the middle of a pile
- **WHEN** a player carries a card over a pile of 30 cards, holds for 300 ms, slides to a slot in the middle and releases
- **THEN** the card is inserted at that depth in the pile and the pile collapses

#### Scenario: Release without moving
- **WHEN** a player holds a carried card over a pile until it fans out and releases without moving the finger
- **THEN** the card is dropped at the slot under the finger, which is in the middle of the pile when the finger is over the middle of the board; sliding to the left end drops it on top

#### Scenario: Slow movement steps one slot at a time
- **WHEN** a player moves the finger within the lens after the pile has fanned out
- **THEN** each step of about 15 px moves the slot by one, so any single slot can be chosen, and a slide across the board passes through the whole pile

#### Scenario: Pass over a pile
- **WHEN** a player drags a card across a pile without holding still
- **THEN** the pile does not fan out and a drop lands on top

#### Scenario: Return a card to its own pile
- **WHEN** a player lifts a card from a pile and drops it back into the same pile at a chosen slot
- **THEN** the slot is counted in the pile without the lifted card, and the card ends up there

## ADDED Requirements

### Requirement: The drop stays on the open pile
While a pile is open for a drop, a finger inside the row of the fan SHALL keep the drop on that pile even when it is over a neighbouring zone, and moving the finger out of that row SHALL close the pile so the drop goes to whatever is under the finger.

#### Scenario: Slide across a neighbouring zone
- **WHEN** a player slides the finger along the open pile's fan over a Discard pile beside it and releases there
- **THEN** the card is dropped into the open pile at that slot, not into the Discard

#### Scenario: Leave the row
- **WHEN** a player moves the finger out of the fan's row onto another zone
- **THEN** the pile closes and releasing there drops the card in that zone
