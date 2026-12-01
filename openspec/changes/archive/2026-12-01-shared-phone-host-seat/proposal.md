## Why

When a phone is passed between guests, the host's own connection closes while a guest has it. Other players then see the host's seat as disconnected, and in real-time mode the server releases the host's seat after the normal two-minute reconnect grace, costing the host their seat and the host role. Guests were given "on a shared phone" and an exemption from the grace period; the host, whose phone it is, was not.

## What Changes

- While a table has guests on the host's phone, the host's seat is marked "on a shared phone", not "disconnected", whenever the host is not the connected person, for every participant. The seat chip no longer looks away.
- The host's seat is not released by the reconnect grace period in real-time mode while their guests are at the table, as a guest's seat already is. In turn-based mode seats were already kept.
- When the host's guests are gone (removed, or the host leaves), the host's seat follows the ordinary rules again.
- The seat view tells clients that a seat belongs to a player who has guests on their phone.

## Capabilities

### New Capabilities

### Modified Capabilities
- `shared-phone`: the host's seat while their phone is shared.

## Impact

- `server/src/tables.ts` (the grace period skips a player who has guests at the table), `server/src/projection.ts` and `shared/src/protocol.ts` (a `phoneHost` flag on the seat view).
- `client/src/table/Seats.tsx` and `Sheets.tsx` (the label and the chip's look for such a seat).
- Tests: a server test of the seat surviving the grace period and being flagged, client unit tests for the label, and an e2e with a host, a guest and a remote player.
