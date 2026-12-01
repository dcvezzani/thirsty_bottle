# card-handling Specification

## Purpose
Makes viewing, selecting and moving cards fast and tedium-free on touch screens: scrubbing through fans and spreads, paint-selecting groups, and moving many cards in one smooth gesture.

## Requirements

### Requirement: Mobile hand and board layout
On narrow screens the client SHALL show the player's own hand as a fanned arc along the bottom edge, with spacing that adapts to the card count. Shared zones SHALL be laid out above it, scrollable and zoomable.

#### Scenario: Large hand on phone
- **WHEN** a player holds 20 cards on a 375-pixel-wide screen
- **THEN** all 20 cards stay reachable in the fanned hand, with overlap increased and the selected card raised

### Requirement: Scrub to preview
Pressing and sliding along a fanned hand or spread SHALL show the card under the finger large in a loupe docked at the top or the bottom edge of the screen, full width, covering whatever is there, the header and footer included, but not the zone being scrubbed. A scrub never changes the cards or the selection. On release the loupe goes away, unless the player's Card loupe preference is "Stay open".

#### Scenario: Scrub through own hand
- **WHEN** a player presses on their hand and slides sideways across 6 overlapping cards
- **THEN** each card in turn appears large in the loupe as it passes, and on release the hand and selection are unchanged

#### Scenario: Scrub over hidden cards
- **WHEN** a player scrubs across a spread containing face-down cards
- **THEN** face-down cards preview only their back image

#### Scenario: Haptic tick
- **WHEN** the scrub moves onto a new card on a device that supports vibration
- **THEN** the device gives a short haptic tick

### Requirement: Loupe side is chosen at press
When the press starts, the loupe SHALL go on the side with more free room beyond the pressed zone, the top on a tie, and stay there until it is dismissed.

#### Scenario: Zone near the top
- **WHEN** a player scrubs a zone in the upper part of the screen
- **THEN** the loupe docks at the bottom edge and stays there for the whole gesture

### Requirement: Fan out a pile for scrubbing
A player SHALL be able to temporarily fan out any pile to scrub through it, then collapse it again, either from the pile's action sheet or by sliding sideways across the pile. Fanning out SHALL NOT change card order or face state, and hidden cards SHALL show only their backs unless the player has turned on "See face-down".

#### Scenario: Browse the discard pile
- **WHEN** a player fans out a face-up discard pile of 15 cards and scrubs through it
- **THEN** they can preview every card, and on collapse the pile is unchanged for all participants

### Requirement: Gesture disambiguation
The client SHALL classify a press by its first movement. In a hand or a spread, sideways movement is a scrub and movement up or out of the zone picks up cards to drag. In a column the axes are swapped: movement along the column is a scrub, and sideways movement out of the column picks up cards. In every zone, a stationary hold of about 450 ms opens card info, a quick tap toggles selection, and two quick taps on the same card flip it.

#### Scenario: Scrub then pull out
- **WHEN** a player scrubs to a card and then moves the finger upward out of the fan
- **THEN** the scrub ends and that card (or the current selection, if the card is selected) is picked up for dragging

#### Scenario: Hold still for info
- **WHEN** a player presses a card without moving for about 450 ms
- **THEN** the card info view opens and no selection or move occurs

#### Scenario: Column axes are swapped
- **WHEN** a player presses a card in a column and slides downward
- **THEN** the column is scrubbed and no card is picked up

### Requirement: Paint selection
Once at least one card in a zone is selected, scrubbing in that zone SHALL paint selection. If the scrub starts on an unselected card, every card it passes over becomes selected; if it starts on a selected card, every card it passes over becomes deselected. When nothing is selected, scrubbing is preview-only.

#### Scenario: Select five cards in one stroke
- **WHEN** a player taps one card to select it, then scrubs starting on an unselected neighbor across 4 more cards
- **THEN** 5 cards are selected

#### Scenario: Deselect by painting
- **WHEN** a player scrubs starting on a selected card across 2 other selected cards
- **THEN** those 3 cards become deselected

### Requirement: Selection controls
While any cards are selected, the client SHALL show the selection count with a one-tap clear, and one-tap Flip and Send again to the last destination, on one line. Select all (in the zone), Clear and the face-down setting SHALL be in the actions sheet, and the toolbar SHALL show a tag while face down is on. The toolbar SHALL show a dot when there is unread chat. The selection SHALL clear automatically after the selected cards are moved, passed, played or flipped.

#### Scenario: Select all in zone
- **WHEN** a player opens the actions sheet and taps Select all while a spread of 8 cards is focused
- **THEN** all 8 cards are selected and the count shows 8

#### Scenario: Flip from the selection bar
- **WHEN** a player selects 3 face-down cards in a spread and taps Flip in the selection toolbar
- **THEN** all 3 cards turn face up in one action, and the selection clears

#### Scenario: Clear from the toolbar
- **WHEN** a player has cards selected and taps the clear control next to the count
- **THEN** the selection clears and the panel tabs return in the same row

#### Scenario: Face down is visible
- **WHEN** a player turns on face down in the actions sheet
- **THEN** the toolbar shows a face down tag until it is turned off

### Requirement: Group drag
Dragging any selected card SHALL carry the whole selection as one stack with a count badge, keeping the cards' relative order. Valid drop zones SHALL highlight during the drag, and dropping onto a spread or hand SHALL insert at a visible gap that opens under the drag.

#### Scenario: Drag three cards into a spread
- **WHEN** a player drags 3 selected cards over a shared spread and releases between its 2nd and 3rd cards
- **THEN** a gap opens at that position during the drag, and the 3 cards land there in their original order

#### Scenario: Drop on a seat passes cards
- **WHEN** a player drops a selected stack onto another player's seat marker
- **THEN** the cards are passed to that player's hand

### Requirement: Quick destinations
The "Move to…" action SHALL list the player's 3 most recently used destinations first. A "Send again" shortcut SHALL repeat the last destination for the current selection with one tap.

#### Scenario: Repeat a destination
- **WHEN** a player moves one selection to "Discard" and then selects another card and taps "Send again"
- **THEN** the new card moves to "Discard" without opening the menu

### Requirement: Group actions are atomic
A move, flip or pass applied to several cards SHALL be performed as one action. It produces one log entry, all participants see it at once, and one undo reverses it entirely.

#### Scenario: Undo a group pass
- **WHEN** a player passes 5 cards in one drag and then presses undo within the undo window
- **THEN** all 5 cards return to the player's hand in their original positions

### Requirement: Handling responsiveness
Scrub preview, paint selection and drag SHALL track the finger at the display's frame rate (target 60fps) with up to 30 overlapping cards in a zone on a mid-range phone, without waiting for the server.

#### Scenario: Scrub a big hand
- **WHEN** a player scrubs back and forth across a 30-card hand on a mid-range phone
- **THEN** the preview follows the finger with no visible stutter or lag

### Requirement: Choosing a number of cards
Wherever an action takes a number of cards (draw, deal, peek, cut depth), the player SHALL be able to type any whole number in the valid range or set it with a slider. The control SHALL take no more space than a single input field. The valid range SHALL come from the current table state, and out-of-range entries SHALL be clamped when the player finishes editing.

#### Scenario: Type a new count
- **WHEN** a player clears the Draw count and types `12`
- **THEN** the field shows `12`, and the action reads "Draw 12"

#### Scenario: Drag the slider
- **WHEN** a player drags the slider in the Deal sheet
- **THEN** the number updates as the slider moves, and the deal uses that count

#### Scenario: Out of range clamps on commit
- **WHEN** a player types `99` as the draw count for a 40-card pile and leaves the field
- **THEN** the count becomes `40`

#### Scenario: Deal maximum follows selected seats
- **WHEN** a player deselects one of four seats while dealing from a 52-card pile
- **THEN** the maximum per seat becomes 17, and a larger chosen count is reduced to 17

#### Scenario: Empty field disables the action
- **WHEN** the count field is empty
- **THEN** the action button is disabled until a valid count is entered

#### Scenario: Same footprint as an input
- **WHEN** the Draw sheet is shown on a 375-pixel-wide phone
- **THEN** the count control is no taller than a standard input (44 pixels) and no wider than its container

### Requirement: One-finger scrolling outside cards
When the shared zones do not fit on screen, touching any part of the board that is not a card and moving SHALL scroll the board with the platform's native momentum. This includes zone labels, empty space inside a zone, and the space between zones. One finger on a card SHALL keep the card gestures defined in this capability. The player's own hand area outside the board SHALL NOT scroll the board.

#### Scenario: One finger on an empty zone scrolls
- **WHEN** a player on a phone swipes up with one finger starting on the "Empty" area of a zone
- **THEN** the board scrolls down to show the zones below

#### Scenario: One finger on a zone label scrolls
- **WHEN** a player swipes with one finger starting on a zone's label
- **THEN** the board scrolls, and the zone's actions sheet does not open

#### Scenario: One finger on a card still handles cards
- **WHEN** a player presses a card in a row and moves sideways
- **THEN** the cards are scrubbed as before and the board does not scroll

### Requirement: Two-finger scrolling anywhere on the board
Two fingers placed anywhere on the board, including over cards, and moved together SHALL scroll the board. The second finger SHALL cancel any card gesture the first finger started, without moving, selecting or revealing cards. After release the board SHALL keep moving briefly, slowing to a stop.

#### Scenario: Two fingers over cards scroll without moving them
- **WHEN** a player puts one finger on a card, adds a second finger, and moves both upward
- **THEN** the board scrolls, no card is picked up, moved or selected, and the log has no new entry

### Requirement: Scrolling while dragging
While a player drags cards, holding them within the top or bottom edge band of the board for a short pause SHALL scroll the board toward that edge. The closer the cards are to the edge, the faster it SHALL scroll. Scrolling SHALL stop when the cards leave the band or are dropped. Cards that pass through the band without pausing SHALL NOT scroll the board.

#### Scenario: Drag to an off-screen zone
- **WHEN** a player drags a card from the hand and holds it near the bottom edge of the board while the destination zone is below the visible area
- **THEN** the board scrolls until the zone is visible, and dropping the card there moves it into that zone

#### Scenario: Passing through the edge band does not scroll
- **WHEN** a dragged card crosses the bottom edge band without pausing, on its way from the hand to a visible zone
- **THEN** the board does not scroll

### Requirement: Column height control
A column SHALL keep its height bounded. Face-down cards SHALL show as thin slivers and face-up cards SHALL show at least their rank corner. The last card SHALL be shown in full. As the column grows, the overlap SHALL tighten to keep the column within about 2.5 card heights, but never so far that a face-up card's rank corner is hidden. A very long column SHALL grow taller rather than hide ranks.

#### Scenario: Column stays compact
- **WHEN** a column holds 6 face-down cards and 6 face-up cards
- **THEN** it is no taller than about 2.5 card heights, every face-up card's rank corner is visible, and the last card is shown in full

#### Scenario: Very long column keeps ranks visible
- **WHEN** a column holds 6 face-down cards and 13 face-up cards
- **THEN** every face-up card's rank corner is still visible, and the column is only as tall as that requires

### Requirement: Scrubbing a column
Pressing and sliding along a column SHALL temporarily open up the cards below the finger's card so they can be read; the finger's card and every card above it stay where they are. The card under the finger SHALL always be the card shown in the loupe and previewed in the column. On release the column SHALL return to its compressed form, with nothing changed. Paint selection SHALL work during a column scrub as it does in rows.

#### Scenario: Read a compressed card
- **WHEN** a player slides a finger down a compressed column and stops on the 4th card
- **THEN** the 4th card is opened up enough to read, and on release the column is compressed again and the selection is unchanged

#### Scenario: The card under the finger is the card shown
- **WHEN** a player slides a finger down a column of 12 cards, including face-down ones, and stops on the 7th card
- **THEN** the loupe shows the 7th card, which is the card drawn under the finger

#### Scenario: Scrubbing back up
- **WHEN** the player then slides the finger back up the column to the 3rd card
- **THEN** the loupe shows the 3rd card, which is the card drawn under the finger, and at no point does the shown card jump ahead of the finger

#### Scenario: Nothing moves under the finger
- **WHEN** the scrub moves onto another card
- **THEN** the cards above the new card are where they were in the compressed column

### Requirement: Hovering a column
With a mouse, hovering over a column SHALL open up the cards below the pointer's card in the same way, and preview the card under the pointer.

#### Scenario: Hover a compressed card
- **WHEN** a player moves a mouse pointer down a compressed column
- **THEN** the card under the pointer is previewed and the cards below it open up, and moving the pointer away compresses the column again

### Requirement: Picking up from a column
Picking up a card in a column SHALL pick up that card together with every card below it, in order. If the card is selected, the current selection SHALL be picked up instead.

#### Scenario: Move a run
- **WHEN** a player presses the 3rd of 5 cards in a column and moves sideways out of it, then drops onto another column
- **THEN** the 3rd, 4th and 5th cards move together, in order, to the end of the other column

#### Scenario: Move a single selected card
- **WHEN** a player taps the 3rd of 5 cards in a column to select it, then drags it to another zone
- **THEN** only that card moves

### Requirement: Slim empty zones
An empty spread, column or free zone SHALL take only a single bar about one tap target tall (44px), showing its name and that it is empty. While cards are dragged over it, it SHALL open to full size so the cards can be dropped. Empty piles keep their card-sized slot.

#### Scenario: Empty zones save space
- **WHEN** a table has 4 empty spread zones
- **THEN** each is shown as a 44px bar

#### Scenario: Dropping into an empty zone
- **WHEN** a player drags a card over an empty zone's bar
- **THEN** the zone opens to full size, and dropping the card places it in that zone

### Requirement: Fitting a row of zones on screen
When a row of fit-width zones is wider than the screen, the client SHALL shrink the cards in that row so the whole row fits, down to a minimum readable size. Only beyond that minimum SHALL the row wrap.

#### Scenario: Seven columns on a phone
- **WHEN** a row of 7 column zones is shown on a 375-pixel-wide screen
- **THEN** all 7 columns fit side by side with smaller cards, and the page does not scroll sideways

### Requirement: Quick flip
Two quick taps on the same card (within about 300 ms, with almost no movement) SHALL flip it. If that card is in the current selection, the whole selection SHALL be flipped instead. Two quick taps on a pile SHALL flip its top card. A quick flip SHALL be one action with one log entry and one undo, and SHALL follow the same permissions as any other flip. A single tap SHALL keep its immediate effect on cards; on a pile it MAY be delayed briefly so a second tap can be recognized.

#### Scenario: Flip one card
- **WHEN** a player double-taps a face-down card in a shared spread while nothing is selected
- **THEN** that card turns face up for everyone, nothing ends up selected, and the log records one flip

#### Scenario: Flip a selection
- **WHEN** a player has 3 cards selected and double-taps one of them
- **THEN** all 3 cards flip in one action and the selection clears

#### Scenario: Double tap outside the selection
- **WHEN** a player has 2 cards selected and double-taps a different, unselected card in the same zone
- **THEN** only that card flips, and the 2 cards stay selected

#### Scenario: Flip the top of a pile
- **WHEN** a player double-taps a face-down draw pile
- **THEN** its top card turns face up, and the zone sheet does not open

#### Scenario: Single tap on a pile still opens its sheet
- **WHEN** a player taps a pile once
- **THEN** the zone sheet opens after a short pause

#### Scenario: Out of turn
- **WHEN** a player who is not the active player double-taps a card in a shared zone in turn-based mode
- **THEN** the card does not flip and the player is told whose turn it is

#### Scenario: Mouse double-click
- **WHEN** a player double-clicks a card with a mouse
- **THEN** it flips as with a double tap

### Requirement: Moving a whole pile
A player SHALL be able to move every card of a pile to another zone in one gesture: by selecting the whole pile and dragging it, or by tapping the pile and then pressing it again and dragging within the double-tap window. A moved pile SHALL keep its order: on another pile it lands on top, in a spread at the drop gap, and in a column at the end. Moving a pile SHALL be one action with one log entry and one undo. Dragging a pile that is not selected SHALL still take only its top card.

#### Scenario: Select a pile and drag it
- **WHEN** a player chooses Select all on a 40-card pile and drags it onto the Discard pile
- **THEN** all 40 cards land on top of Discard in their original order, the log records one move, and one undo restores both piles

#### Scenario: Tap, then drag
- **WHEN** a player taps a pile and, within the double-tap window, presses it again and drags it onto a spread
- **THEN** the whole pile moves into the spread at the drop gap, and the pile's sheet does not open

#### Scenario: Tap, then release still flips
- **WHEN** a player taps a pile and then taps it again without moving
- **THEN** only the top card flips, as before

#### Scenario: Plain drag takes one card
- **WHEN** a player drags a pile that is not selected
- **THEN** only the top card is picked up

#### Scenario: Selection bar on a pile
- **WHEN** a player chooses Select all on a 52-card pile
- **THEN** the pile shows as selected, the selection bar shows 52, and Move to… moves the whole pile

### Requirement: Selecting never moves the board
Selecting or deselecting cards SHALL NOT change the size or scroll position of the board, and the selection controls SHALL NOT cover any part of it. The controls SHALL appear in the row that otherwise holds the table's panel tabs and zoom buttons, at the same height, and the tabs SHALL return when the selection clears. Starting a selection SHALL close an open chat drawer.

#### Scenario: Double tap flips whether or not the card is selected
- **WHEN** a player double-taps a card that is unselected, and then double-taps one that is already selected
- **THEN** each double tap flips its card or selection, because the cards do not move between the two taps

#### Scenario: Layout stays put
- **WHEN** a player selects a card and clears the selection
- **THEN** the board's size and the position of every zone are the same before, during and after

#### Scenario: Open drawer closes
- **WHEN** a player selects a card while the chat drawer is open
- **THEN** the drawer closes and the selection controls show in the bottom row

### Requirement: Loupe stays on one side
The loupe's side SHALL NOT change during a gesture.

#### Scenario: Zone near the top
- **WHEN** a player scrubs a zone in the upper part of the board and slides down into a zone lower on the board
- **THEN** the loupe stays at the bottom throughout and never covers the zone under the finger

### Requirement: Pause to inspect while scrubbing
While scrubbing, holding still over a card for about 300 ms SHALL show that card's full details in the loupe, as the card details view does. Moving on returns the loupe to the large card. A card whose face the viewer cannot see still shows only what the card details rules allow.

#### Scenario: Pause on a card
- **WHEN** a player scrubs a spread and holds the finger still on one card for 300 ms
- **THEN** the loupe shows that card's name, description, metadata and abilities, and sliding on shows the next card large again

#### Scenario: Pause on a hidden card
- **WHEN** the player pauses on a face-down card in another player's hand
- **THEN** the loupe shows only the back image and the holder's name

### Requirement: Scrub across zones
A sideways scrub over a row of cards SHALL continue into the next card-row zone in the row and, past the end of a row, into the first one of the next row; sliding back past the start goes to the row above. The loupe SHALL name the zone and the row, and the device SHALL tick at each zone crossing. Piles, columns and free zones are not part of the strip. A selection painted from the starting zone stays in that zone.

#### Scenario: Slide into the neighbouring zone
- **WHEN** a player scrubs to the last card of the Discard zone and keeps sliding right
- **THEN** the scrub continues onto the first card of the next zone, and the loupe names that zone

#### Scenario: Wrap to the next row
- **WHEN** the player slides past the last card of the last zone in a row
- **THEN** the scrub continues at the first card of the first zone in the next row, and sliding back returns to the row above

#### Scenario: Empty zones
- **WHEN** a zone in the strip holds no cards
- **THEN** the scrub passes it without stopping on it

### Requirement: Zones open under a held drag
While a player carries cards, holding still over a zone for about 300 ms SHALL widen that zone in place so its cards can be aimed at; the neighbouring zones make room. Releasing drops the cards at the slot under the finger and the zone closes. The loupe shows the carried card.

#### Scenario: Aim at a small zone
- **WHEN** a player drags a card over a narrow zone and holds still for 300 ms
- **THEN** the zone widens and fans its cards, the player slides to the slot they want, and releasing there drops the card in that slot

#### Scenario: Pass over a zone
- **WHEN** the player drags across a zone without holding still
- **THEN** the zone does not widen

### Requirement: Zones pinned open
Holding still over a zone while scrubbing or selecting SHALL widen it, and it SHALL stay widened after the finger lifts so that several cards can be tapped or painted. Only one zone is pinned at a time. Scrolling the board does not close it.

#### Scenario: Select several cards in a pinned zone
- **WHEN** a player pauses over a narrow zone while scrubbing, lifts the finger, and taps three of its cards
- **THEN** the zone stays widened and all three cards are selected

#### Scenario: Tap the felt
- **WHEN** a zone is pinned open with two cards selected and the player taps empty table
- **THEN** the zone returns to its normal size and the two cards stay selected

#### Scenario: Tap a control
- **WHEN** a zone is pinned open and the player taps the header's menu button
- **THEN** the menu opens and the zone closes

#### Scenario: Tap a card elsewhere
- **WHEN** a zone is pinned open and the player taps a card in another zone
- **THEN** that card's selection changes and the pinned zone closes, with the earlier selection kept

#### Scenario: Clear closes it
- **WHEN** a zone is pinned open and the player clears the selection
- **THEN** the zone closes

### Requirement: Closing a pinned zone
A pinned zone SHALL close when the player taps empty table, the header, a control, or a card in another zone (that tap still does its own action), opens a sheet or drawer, clears the selection, moves the cards out, or pins another zone. Closing keeps the selection.

#### Scenario: Selection survives closing
- **WHEN** a pinned zone closes while cards are selected
- **THEN** the same cards remain selected

### Requirement: Switch the loupe between card and details
The loupe SHALL have three views of a card: the large card, the card's details, and the true full view. Card and Details show the card upright; True full shows it at full size with its current rotation. Tapping the loupe (or its buttons) SHALL choose the next view in the order Card, Details, True full and back to Card.

#### Scenario: Choose details while scrubbing
- **WHEN** a player scrubs with one finger and taps the loupe with a second finger, and then slides on to the next card
- **THEN** the loupe shows the next card's details

#### Scenario: Go back to the card
- **WHEN** the player taps the loupe with the second finger two more times
- **THEN** the loupe shows the true full view and then the large card again

#### Scenario: True full shows the rotation
- **WHEN** a player has chosen the true full view and scrubs to a card rotated 90°
- **THEN** the loupe shows the card at full size rotated 90°, and in the Card and Details views the same card shows upright

### Requirement: The loupe view is kept
Until the player has chosen a view, the large card shows and holding still on a card peeks at its details until the finger moves on. A chosen view SHALL apply to every card shown in the loupe for the rest of the browser session until it is changed, and a pause SHALL NOT change a chosen view.

#### Scenario: A chosen card view wins over a pause
- **WHEN** a pause is peeking at a card's details, the player taps the loupe to go back to the large card, scrubs to another card and pauses on it
- **THEN** the loupe keeps showing the large card

#### Scenario: The choice lasts the session
- **WHEN** a player has chosen the details view, lifts, and scrubs another card later, even after reloading the page
- **THEN** the loupe shows that card's details

### Requirement: Loupe mode preference
A player SHALL be able to choose, for the device they are using, between "Second finger" and "Stay open" for the card loupe, from the table settings. The default is "Second finger" on a touch device that supports two or more touch points and "Stay open" otherwise. The choice SHALL be kept in the browser and SHALL NOT be shared with other players.

#### Scenario: Default on a phone
- **WHEN** a player opens the table settings for the first time on a phone
- **THEN** the Card loupe preference reads "Second finger"

#### Scenario: Default with a mouse
- **WHEN** a player opens the table settings for the first time on a desktop with only a mouse
- **THEN** the Card loupe preference reads "Stay open"

#### Scenario: The choice is kept
- **WHEN** a player chooses "Stay open" and reloads the page
- **THEN** the preference still reads "Stay open"

#### Scenario: Second finger mode
- **WHEN** the preference is "Second finger" and a player lifts the scrubbing finger
- **THEN** the loupe goes away; and a second finger that holds or moves instead of tapping does not switch the view

### Requirement: Stay-open loupe
With the preference "Stay open", releasing a scrub SHALL leave the last card viewed: it SHALL have an outline that differs from the selection outline, the loupe SHALL stay up with Card, Details and True full buttons, rotate buttons and a close button, and the card SHALL NOT be selected, shown a toolbar or given card actions. Touches outside the loupe's controls SHALL reach the board.

#### Scenario: Keep looking
- **WHEN** the preference is "Stay open" and a player scrubs to a card and lifts the finger
- **THEN** the loupe stays showing that card, the card has the viewed outline, nothing is selected, and the buttons switch between the card, its details and its true full view

#### Scenario: Board stays usable
- **WHEN** a card is viewed and the player taps a card elsewhere
- **THEN** that card is selected as usual and the viewing ends

### Requirement: Ending a stay-open view
A viewed card SHALL stop being viewed, and the loupe SHALL close, when the player taps the close button, presses Escape, starts another scrub or a drag, selects a card by tapping it, taps the viewed card again, taps empty table, or opens a sheet or drawer. Panning or scrolling the board SHALL NOT end it.

#### Scenario: Tap the felt
- **WHEN** a card is viewed and the player taps empty table
- **THEN** the loupe closes and the outline goes away

#### Scenario: Scroll the board
- **WHEN** a card is viewed and the player scrolls the board
- **THEN** the loupe and the outline stay

#### Scenario: Tap the viewed card
- **WHEN** a card is viewed and the player taps it
- **THEN** the viewing ends and the card is not selected

### Requirement: Scrub along zone headers
Pressing a zone's header and sliding sideways SHALL travel from zone to zone along the headers of a row, for every kind of zone, and holding the finger against the left or right edge of the screen for about 0.35 s SHALL step to the next or previous row, again every 0.35 s while it keeps pushing. Zones with no cards are passed over. The device SHALL tick at each crossing, and releasing SHALL change nothing.

#### Scenario: Slide along the headers
- **WHEN** a player presses the Draw pile's header and slides right across the headers of Discard and Table
- **THEN** the loupe shows the top card of Draw, then of Discard, then the first card of Table, each with its zone name and count, and releasing leaves the table unchanged

#### Scenario: Step to the next row
- **WHEN** the player slides to the right edge of the screen and holds the finger there
- **THEN** after about 0.35 s the scrub moves to the next row of zones, and holding against the left edge steps back to the row above

#### Scenario: Column zone
- **WHEN** the scrub reaches a column
- **THEN** the loupe shows the column's last card and slides on without picking anything up

#### Scenario: Empty zone
- **WHEN** a zone in the strip holds no cards
- **THEN** the scrub passes it without stopping on it

### Requirement: Header scrub loupe
During a header scrub the loupe SHALL show the zone's most relevant card (a pile's top card, a column's last card, otherwise its first card) with the zone's name, card count and row. Holding still for 300 ms SHALL show that card's details.

#### Scenario: Pause on a header
- **WHEN** the player holds still on a zone for 300 ms during a header scrub
- **THEN** the loupe shows that card's full details, as it does for a card scrub

### Requirement: Header scrub enters the cards
Sliding down from a header into the same zone's cards during a header scrub SHALL start that zone's own scrub in the same stroke, sideways along a row and vertically along a column. Pressing a header and tapping or holding SHALL keep their existing meaning: a tap opens the zone's actions, and a still hold by the host starts arrange mode; a slide cancels both.

#### Scenario: Go from the header into a row
- **WHEN** a player presses the Table spread's header, slides down onto its cards and then slides sideways
- **THEN** the loupe follows the cards of Table one by one

#### Scenario: Go from the header into a column
- **WHEN** a player presses a column's header and slides down onto its cards
- **THEN** the scrub moves vertically along the column and no cards are picked up

#### Scenario: Tap still opens actions
- **WHEN** a player taps a zone's header
- **THEN** the zone's actions open and no scrub starts

#### Scenario: Slide cancels arrange mode
- **WHEN** the host presses a header and slides before the still hold completes
- **THEN** arrange mode does not start and the zone's actions do not open

### Requirement: Zone header press area
A zone header SHALL be pressable from an area taller than its text, extending a few pixels above and below it, without changing the zone's layout.

#### Scenario: Press just above a header
- **WHEN** a player presses a few pixels above a header, in the zone's top margin
- **THEN** the press counts as a press on that header

### Requirement: Rotation controls
The selection toolbar SHALL have a Rotate button that adds 45° clockwise to the selected cards per tap. The selection actions sheet SHALL offer rotating back 45° and forward 45°, and Upright. A zone's sheet SHALL offer Rotate all and Upright all. Each control SHALL be one action, and none SHALL work on cards the player may not flip.

#### Scenario: Rotate from the toolbar
- **WHEN** a player selects a card and taps Rotate in the selection toolbar twice
- **THEN** the card is rotated 90°, and the selection is kept

#### Scenario: Upright from the sheet
- **WHEN** a player selects cards rotated differently and taps Upright in the selection actions sheet
- **THEN** all the selected cards are upright

#### Scenario: Rotate all in a zone
- **WHEN** a player taps Rotate all in a spread's sheet
- **THEN** every card in the spread is rotated 45° more

### Requirement: Rotate from the loupe
While a card is shown in the loupe, a quick second-finger swipe across the loupe SHALL rotate that card by 45°, clockwise for a swipe to the right and counter-clockwise for a swipe to the left. The stay-open loupe SHALL have ↺ and ↻ buttons for the same. It SHALL NOT work on a card the player may not rotate.

#### Scenario: Swipe on the loupe
- **WHEN** a player holds a card with one finger so that it shows in the loupe and swipes a second finger to the right across the loupe
- **THEN** the card is rotated 45° clockwise and every participant sees it

#### Scenario: A tap still switches the loupe view
- **WHEN** a player taps the loupe with a second finger without swiping
- **THEN** the loupe view switches and no card is rotated

### Requirement: Rotate while carrying
While a card or a selection is carried, a quick tap of a second finger SHALL add 45° to the carried cards, shown on the carried cards at once, while a second finger that moves still pans the board. It SHALL NOT work on cards the player may not rotate.

#### Scenario: Tap while carrying
- **WHEN** a player drags a card and taps a second finger once on the board, then drops the card in another zone
- **THEN** the card lands in that zone rotated 45°

#### Scenario: Second finger that moves
- **WHEN** a player drags a card and puts a second finger on the board and moves it
- **THEN** the board pans as before and no rotation is added

### Requirement: Rotated cards keep their size
A rotated card SHALL be drawn at its normal size, rotated about its centre, in every kind of zone, in hands and while carried, and SHALL NOT be scaled down. Tap areas SHALL NOT change with rotation.

#### Scenario: A rotated card in a spread
- **WHEN** a card rotated 45° is in a spread of 6 cards
- **THEN** it is drawn tilted at the same size as the other cards

#### Scenario: A carried card
- **WHEN** a player carries a card rotated 90°
- **THEN** the carried card is drawn rotated at its normal size

#### Scenario: Tapping a rotated card
- **WHEN** a player taps the middle of a rotated card
- **THEN** it is selected like any other card

### Requirement: Zones make room for rotated cards
A zone SHALL grow so that the cards in it, at their rotations, are not clipped: on each side it reserves the extra room that the most rotated card in it needs beyond an upright card. A spread or a hand becomes wider and taller around its fan, a column wider, a pile bigger, and a zone among fit-width zones wider, its row-mates shrinking or wrapping as they already do.

#### Scenario: A spread with a card turned 45°
- **WHEN** a card in a spread is rotated 45°
- **THEN** the spread grows taller and wider, and the whole card is visible inside it

#### Scenario: A column with a card turned 90°
- **WHEN** a card in a column is rotated 90°
- **THEN** the column is wider, and the card is not clipped

#### Scenario: A row of zones
- **WHEN** a card in a zone that shares a row with other fit-width zones is rotated 45°
- **THEN** that zone is wider, and the other zones in the row shrink or wrap to make room

### Requirement: Room follows the rotations of drawn cards
The room a zone reserves SHALL follow the cards currently drawn in it and SHALL go away when they are upright again or gathered. A pile SHALL count the cards it draws: its top card and the differently turned cards drawn beneath it, and a pile with cards of more than one outline reserves room only to the right and above. Card slots, fan spacing and tap areas SHALL NOT change.

#### Scenario: Back to upright
- **WHEN** the only rotated card in a spread is set upright
- **THEN** the spread returns to the size it had before

#### Scenario: A pile counts what it draws
- **WHEN** an upright pile gets a card rotated 45° under its top card
- **THEN** the pile grows to hold that card, and returns to its size when the card is made upright

#### Scenario: Overlap
- **WHEN** a card rotated 45° sits among overlapping cards in a fan
- **THEN** it overlaps its neighbours like any other fanned card, and taps on its slot reach it

### Requirement: Piles show turned cards beneath
Beneath its top card a pile SHALL draw the first card of each outline that no card drawn above it has, as the card really is (face up, or its back, with its rotation), so that a card turned differently sticks out and can be seen. A card's outline is its rotation modulo 180°, so a pile draws at most three cards beneath the top. The cards beneath SHALL NOT be tappable, draggable or counted as cards in the zone, and the generic edge slivers SHALL stay.

#### Scenario: A differently turned card under three alike
- **WHEN** a pile holds, from the top, three upright cards and then a card rotated 90°
- **THEN** the rotated card is drawn beneath the top card, sticking out on its right

#### Scenario: A turned top card over an upright one
- **WHEN** the top card of a pile is rotated 90° and the card under it is face up and upright
- **THEN** the upright card is drawn beneath, and the part of it above the top card shows its real face

#### Scenario: The same outline is not drawn
- **WHEN** the top card is upright and the card under it is upside down
- **THEN** no extra card is drawn beneath, because it would be completely covered

#### Scenario: Only three are drawn
- **WHEN** a pile holds cards rotated 0°, 45°, 90° and 135° from the top
- **THEN** all four are drawn, and no further card is drawn however many more are in the pile

#### Scenario: Only the top card acts
- **WHEN** a player taps or drags the part of a card drawn beneath the top card
- **THEN** the pile's own action runs, exactly as for a tap on the top card

### Requirement: Reverse order controls
The selection actions sheet SHALL offer Reverse order for the selected cards, and a zone's sheet SHALL offer Reverse order for every card in the zone. Each is one action; neither is offered for cards the player may not flip, and reversing the selected cards SHALL keep the selection.

#### Scenario: Reverse the selection from the sheet
- **WHEN** a player selects the whole fan of cards in their hand, opens the actions sheet and taps Reverse order
- **THEN** the hand's order is reversed, the same cards are still selected, and the player can move them to a pile right away

#### Scenario: Reverse a zone from its sheet
- **WHEN** a player opens a spread's sheet and taps Reverse order
- **THEN** every card in the spread is in the opposite order

#### Scenario: Not in another player's zone
- **WHEN** a player has selected cards in another player's hand
- **THEN** Reverse order is not offered

### Requirement: Mixed piles line up at the bottom-left corner
When a pile draws cards of more than one outline, the rotated outline of every drawn card, the top card included, SHALL be placed with its bottom-left corner at the bottom-left corner of the pile's slot, so that a larger outline sticks out along the top and the right and the exposed part forms an L. A pile whose drawn cards share one outline SHALL stay centred.

#### Scenario: A landscape card under an upright one
- **WHEN** the top card of a pile is upright and the card under it is rotated 90°
- **THEN** the two share their bottom-left corner and the rotated card sticks out only on the right

#### Scenario: A diagonal card under an upright one
- **WHEN** the top card of a pile is upright and the card under it is rotated 45°
- **THEN** the two share their bottom-left corner and the diagonal card sticks out along the top and the right, forming an L

#### Scenario: A turned top card
- **WHEN** the top card of a pile is rotated 90° over an upright card
- **THEN** the turned top card sits in the bottom-left corner of the pile and the upright card sticks out above it

#### Scenario: One outline stays centred
- **WHEN** every card a pile draws has the same outline
- **THEN** the pile looks as it did before, with its card centred

#### Scenario: Back to one outline
- **WHEN** the differently turned card of a mixed pile is made upright
- **THEN** the pile returns to being centred and to its normal size

### Requirement: Room for a mixed pile
The room a mixed pile reserves SHALL be to the right and above, as much as its largest outline needs, and none below or to the left; in a row of fit-width zones its zone is wider by that amount. The pile's tap area SHALL cover the whole of the drawn area.

#### Scenario: Room on two sides only
- **WHEN** a pile gets a card turned 45° under its upright top card
- **THEN** the pile's box grows to the right and above and does not grow below or to the left

#### Scenario: Tapping the L
- **WHEN** a player taps the part of a card that sticks out above or to the right of the top card
- **THEN** the pile's own action runs

### Requirement: The loupe fills the room beyond the zone
The loupe SHALL be as tall as the free room on its side of the pressed zone, at most 60% of the screen height; when neither side has about 35% it takes the larger side at that minimum. It SHALL be as wide as the screen with a small margin, at most about 720 px, and stay clear of the notch and home-indicator areas.

#### Scenario: A hand on a phone
- **WHEN** a player scrubs the hand at the bottom of a phone screen
- **THEN** the loupe is docked at the top, spans the screen's width, covers the header, is no more than 60% of the screen high, and shows the card larger than 220 px wide

#### Scenario: A zone in the middle
- **WHEN** a player scrubs a zone in the middle of the screen
- **THEN** the loupe takes the side with more room at a reduced height of at least about 35% of the screen, and stays on that side throughout

#### Scenario: A wide screen
- **WHEN** a player scrubs on a screen wider than 720 px
- **THEN** the loupe is about 720 px wide and centred

### Requirement: The card fills the loupe
The card SHALL fill the loupe's height up to the width available. Details SHALL put the card on the left and the text beside it, and True full SHALL show the card in a square box as tall as the loupe.

#### Scenario: Details and True full
- **WHEN** the loupe shows Details, and then True full, for a rotated card
- **THEN** Details has the card on the left and its text on the right, and True full shows the card rotated in a square as tall as the loupe

#### Scenario: A big card
- **WHEN** a player scrubs a card on a phone
- **THEN** the card in the loupe is as tall as the loupe leaves room for, not capped at a small size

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

### Requirement: See face-down cards while scrubbing a pile
While scrubbing a pile that has cards the player cannot see, the loupe SHALL offer a "See face-down" chip. A second finger tapping the chip SHALL toggle it during the scrub, and in stay-open mode a button in the loupe's controls SHALL toggle it. It SHALL be off at the start of every scrub. Turning it on SHALL peek at every card of the pile for that player, logging one peek line for everyone. Turning it off, or ending the scrub, SHALL clear that peek for those cards.

#### Scenario: Look through a face-down deck
- **WHEN** a player scrubs a face-down pile and a second finger taps "See face-down"
- **THEN** the loupe shows the faces of the cards as the scrub passes them, and the log shows one line that the player peeked at the pile's cards

#### Scenario: Chip off by default
- **WHEN** a player starts a new scrub on a pile after using the chip in an earlier one
- **THEN** the chip is off and face-down cards show their backs

#### Scenario: Peek ends with the scrub
- **WHEN** the scrub ends while the chip is on
- **THEN** the player's peek at those cards is cleared and the cards are face-down for them again

#### Scenario: No chip where it cannot work
- **WHEN** the pile has no cards the player cannot see, or the player is a spectator, or the pile is another player's own
- **THEN** the loupe shows no "See face-down" chip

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

### Requirement: The loupe follows the drop gap
While a carried card is held over an open pile, the loupe SHALL show the card at the gap, the one the dropped cards will sit directly above (the last card for the bottom slot), following it as the gap moves, and it SHALL go away with the drop or when the drag leaves the pile. The mouse does not get the loupe.

#### Scenario: The loupe follows the gap
- **WHEN** a player holds a carried card over a pile until it fans out and then moves the gap down the pile
- **THEN** the loupe shows the card at the gap, starting with the top card, and follows it card by card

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

### Requirement: The drop stays on the open pile
While a pile is open for a drop, a finger inside the row of the fan SHALL keep the drop on that pile even when it is over a neighbouring zone, and moving the finger out of that row SHALL close the pile so the drop goes to whatever is under the finger.

#### Scenario: Slide across a neighbouring zone
- **WHEN** a player slides the finger along the open pile's fan over a Discard pile beside it and releases there
- **THEN** the card is dropped into the open pile at that slot, not into the Discard

#### Scenario: Leave the row
- **WHEN** a player moves the finger out of the fan's row onto another zone
- **THEN** the pile closes and releasing there drops the card in that zone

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
