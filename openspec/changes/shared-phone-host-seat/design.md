## Context

The phone connects as one person at a time, so the host's own connection closes while a guest has it. `onDisconnected` marks any player who drops (a disconnected seat after 5 s) and arms a grace timer that releases the seat in real-time mode (turn-based seats are kept); it skips guests (`state.guests`) but not the host who owns them. The seat view marks guests (`guest`) so clients say "on a shared phone"; nothing marks the host.

## Goals / Non-Goals

**Goals:** the host's seat is shown as on a shared phone and survives while their guests are at the table.
**Non-Goals:** keeping the host connected in the background (that would put their hand on the phone while a guest plays); changing guests' rules.

## Decisions

- **Who owns guests.** A guest's player record names its host (`guest_of`) and table. A pure server check, `hostsGuests(pid)`, is true when any guest of this table is owned by `pid` (through `players.guestsOfTable` and `guestOf`).
- **The grace period.** The expiry in `onDisconnected` returns early when `hostsGuests(pid)`, as it does for guests. Removing the last guest or the host leaving (`leaveTable` deletes the host's guests) means the next disconnect follows the ordinary rules. A host who is already disconnected when their last guest is removed is given a fresh grace period: `removeGuest` re-arms it for a disconnected owner.
- **The seat view.** The projection adds `phoneHost: true` to the seat of a player who `hostsGuests`, computed once per projection from the guests of the table.
- **The label.** Clients show "on a shared phone" for a seat that is `guest` or `phoneHost` and not connected, and do not give it the `away` look. The seat sheet's status line says the same.

## Risks / Trade-offs

- A host who truly walks away while guests remain keeps their seat until the table closes or the host removes the guests: this is the same as guests, and the table closes when idle or empty.
- The check runs on each disconnect and projection; guests per table are few, so the cost is negligible.
