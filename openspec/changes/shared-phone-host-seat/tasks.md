## 1. Keep the host's seat

- [ ] 1.1 Add `hostsGuests` on the server, skip the grace period for a player who has guests at the table, re-arm it when their last guest is removed while they are disconnected, and add `phoneHost` to the seat view. Server tests: the host's seat survives the real-time grace period while a guest has the phone and is flagged, and follows the ordinary rules after the last guest is removed.

## 2. Show it

- [ ] 2.1 Show "on a shared phone" instead of disconnected, and no away look, for a seat that is a guest or a host with guests, in the seat chip's name and the seat sheet's status. Unit tests for the label.

## 3. Verification

- [ ] 3.1 Add an e2e with a host, a guest and a remote player: with the phone connected as the guest, the remote player sees the host's seat marked "on a shared phone" and not away. Run lint, unit and the full e2e suites.
