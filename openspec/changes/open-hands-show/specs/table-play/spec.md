## ADDED Requirements

### Requirement: Looking at a hand with open hands
When open hands is on, a seated player viewing another player's table SHALL be able to look at that player's hand without asking, with a "Show" control from the viewed column or the seat sheet instead of "Ask to see", offered while some of its cards are hidden from them. It SHALL reveal every card currently in that hand to the viewer alone, with no prompt to the owner, and read "Hide" while the viewer is looking. Spectators SHALL NOT be offered it.

#### Scenario: Show instead of ask
- **WHEN** open hands is on and Dave views George's table, which holds 6 hidden cards
- **THEN** Dave's control reads "Show", and tapping it reveals all 6 fronts to Dave alone with no prompt to George

#### Scenario: Hide
- **WHEN** Dave taps "Hide"
- **THEN** George's hand returns to backs for Dave

#### Scenario: Open hands off
- **WHEN** open hands is off and Dave views George's table
- **THEN** Dave's control reads "Ask to see" and works as a request

#### Scenario: A later card stays hidden
- **WHEN** George draws a card while Dave is looking
- **THEN** Dave sees the earlier fronts and a back for the new card, and "Show" is offered again

### Requirement: A look is logged without naming cards
When a player looks at another's hand with open hands, the log SHALL say that they peeked at that many cards in that player's hand, to every participant, without naming any card.

#### Scenario: The log
- **WHEN** Dave taps "Show"
- **THEN** every participant sees that Dave peeked at 6 cards in George's hand, and no card is named

### Requirement: A look ends when it should
A player's look at another's hand with open hands SHALL end when they tap "Hide", when they stop viewing that player's table, and when the host turns open hands off.

#### Scenario: Stop viewing
- **WHEN** Dave is looking at George's hand and returns to his own table
- **THEN** George's hand is hidden from Dave again

#### Scenario: Open hands turned off
- **WHEN** the host turns open hands off while Dave is looking at George's hand
- **THEN** George's hand is hidden from Dave and his control reads "Ask to see"
