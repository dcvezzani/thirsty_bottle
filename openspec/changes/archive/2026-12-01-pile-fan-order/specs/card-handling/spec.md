## MODIFIED Requirements

### Requirement: Scrub a pile in place
A sideways slide on a pile SHALL fan the pile out across the board and scrub through every card with the loupe, the deepest card at the left end and the top card at the right end, each card painted over the one to its left. The card under the finger SHALL be the one shown, highlighted in the fan, so the whole pile can be scrubbed in one slide however big it is. The pile SHALL collapse when the finger lifts, unless the Card loupe preference is "Stay open", and a scrub SHALL NOT change the cards.

#### Scenario: Slide across a pile
- **WHEN** a player slides sideways across a pile of 30 cards
- **THEN** the pile fans out across the board with the top card at the right end, each card in turn appears in the loupe as the finger passes it, and on release the pile collapses with its order and faces unchanged

#### Scenario: Sliding left goes deeper
- **WHEN** a player slides the finger left over an open fan
- **THEN** the loupe moves to cards deeper in the pile, and sliding right returns toward the top card

#### Scenario: The press lands on the card under the finger
- **WHEN** a player presses a pile that sits at the left edge of the board
- **THEN** the loupe starts on the card at that spot in the fan, a deep one, and not on the top card

#### Scenario: Slow movement steps card by card
- **WHEN** a player moves the finger within the lens of a pile of 52 cards
- **THEN** each step of about 15 px moves the loupe by one card, so any single card can be chosen

#### Scenario: A fast sweep covers the pile
- **WHEN** a player slides across the width of the board over a pile of 52 cards
- **THEN** the loupe passes through the whole pile, from the deepest card at the left end to the top card at the right end

#### Scenario: Pull still takes the top card
- **WHEN** a player pulls up or out from a pile instead of sliding sideways
- **THEN** the top card is picked up for dragging, as before; a sideways drag of an unselected pile is a scrub, so a card is taken to a neighbouring zone by pulling up first

#### Scenario: A selected pile still carries its selection
- **WHEN** a pile whose cards are selected is dragged sideways toward another zone
- **THEN** the selected cards are carried, as before, instead of scrubbing

#### Scenario: Other gestures unchanged
- **WHEN** a player taps, double-taps or holds on a pile
- **THEN** the pile's action sheet opens, the top card flips, or the top card's info opens, as before

### Requirement: A lens refines a pile scrub
When a pile has too many cards for every card to have a 15 px slot across the board, the cards around a pinned point SHALL have 15 px slots, about six cards across, and slots SHALL narrow smoothly away from it so the whole pile still spans the board. The lens SHALL be pinned where the finger presses and pinned again where it rests for about 300 ms. No slot SHALL be narrower than 2 px, so a pile too big for the width gets a smaller lens.

#### Scenario: Fine-tune inside the lens
- **WHEN** a player presses on a pile of 52 cards and moves the finger a short way
- **THEN** each step of about 15 px near where it pressed moves the loupe by one card

#### Scenario: Rest to re-pin
- **WHEN** a player slides to the far end of the pile and rests the finger for 300 ms
- **THEN** the lens settles under the finger and further small movements step one card at a time there

#### Scenario: A very large pile
- **WHEN** a pile has more cards than the board can show at 2 px each outside a full lens
- **THEN** the lens is smaller and no card is narrower than 2 px

### Requirement: Piles open under a held drag
While a player carries cards, holding still over a pile that has cards for about 300 ms SHALL fan the pile out across the board in the same order as a scrub, with the drop slot under the finger through a lens pinned where the finger held and again wherever it rests for about 300 ms. Releasing SHALL drop the cards at that slot, counted from the top, which is at the right end, and the pile SHALL collapse. Releasing before the hold, or over an empty pile, SHALL drop the cards on top.

#### Scenario: Drop into the middle of a pile
- **WHEN** a player carries a card over a pile of 30 cards, holds for 300 ms, slides to a slot in the middle and releases
- **THEN** the card is inserted at that depth in the pile and the pile collapses

#### Scenario: The top slot is at the right
- **WHEN** a player slides the finger to the right end of the open fan and releases
- **THEN** the card is dropped on top of the pile, and releasing at the left end drops it at the bottom

#### Scenario: Release without moving
- **WHEN** a player holds a carried card over a pile until it fans out and releases without moving the finger
- **THEN** the card is dropped at the slot under the finger, which is in the middle of the pile when the finger is over the middle of the fan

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

### Requirement: A pile's fan has no gaps
No slot in a pile's fan SHALL be wider than one card, so the cards never leave a gap wider than a card. A pile whose cards all fit the board with slots of at least 15 px SHALL be drawn as an evenly spaced spread, starting at the board's left edge, with no lens. A pile too big for that SHALL use the lens.

#### Scenario: A small pile
- **WHEN** a player scrubs a pile of 7 cards
- **THEN** the fan is an even spread of 7 cards with equal spacing, the top card at its right end, and no empty stretch inside it

#### Scenario: A medium pile
- **WHEN** a player scrubs a pile of 30 cards on a narrow screen
- **THEN** every card's slot is no wider than a card and the spacing narrows smoothly from the finger outwards, with no large uneven gaps

#### Scenario: Press past the end of a small spread
- **WHEN** a player presses a pile of 7 cards at a spot to the right of the end of its spread
- **THEN** the top card is the one shown

### Requirement: The fan sits in its zone's tray
While a pile is fanned for a scrub or a drop, the fan SHALL be drawn inside a tray in the pile zone's own style, with its border, colour and name, spanning the board over the pile's row, so the zone appears to expand to hold the fan. The surrounding layout SHALL NOT move, and the tray SHALL go away with the fan.

#### Scenario: The zone holds its fan
- **WHEN** a player scrubs the Discard pile
- **THEN** the fan is inside a tray with the Discard zone's border, colour and name, rather than floating over other zones

#### Scenario: Nothing moves
- **WHEN** a pile is fanned in a row with other zones
- **THEN** the other zones stay where they are and the pile stays under the finger
