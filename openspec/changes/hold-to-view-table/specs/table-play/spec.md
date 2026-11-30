## ADDED Requirements

### Requirement: Held drags open a player's table
While a player carries cards, holding still over another player's seat chip for about 300 ms SHALL switch the board to that player's table, so the cards can be released on one of their per-player zones, on their hand or on a shared zone. Passing over the chip without holding SHALL NOT switch the view, and releasing on the chip itself SHALL pass the cards to that player's hand as before.

#### Scenario: Drop on another player's zone
- **WHEN** Alex carries a card, holds over Mike's seat chip until Mike's table opens, and releases on Mike's Tableau
- **THEN** the card is passed into Mike's Tableau

#### Scenario: Pass over a chip
- **WHEN** Alex drags a card across Mike's chip without holding
- **THEN** the board does not switch to Mike's table

#### Scenario: Drop on the chip
- **WHEN** Alex releases a carried card on Mike's chip
- **THEN** the card is passed to Mike's hand, as before

### Requirement: The view returns after a held drag
When a held drag has switched the board to another player's table, the board SHALL return to the table the player was looking at when the drag began after the drop or when the drag is cancelled, and holding still over the player's own seat chip, which is shown while another table is on screen, SHALL return it early.

#### Scenario: Back after the drop
- **WHEN** Alex drops the card on Mike's Tableau
- **THEN** the board shows Alex's own table again

#### Scenario: Cancel
- **WHEN** Alex's drag is cancelled while Mike's table is shown
- **THEN** the board returns to the table Alex was looking at

#### Scenario: Hold over my own chip
- **WHEN** Alex holds a carried card over his own seat chip while Mike's table is shown
- **THEN** the board returns to Alex's own table and the drag carries on

#### Scenario: Started on another table
- **WHEN** Alex was viewing Sam's table, carries a card over Mike's chip and drops it
- **THEN** the board returns to Sam's table
