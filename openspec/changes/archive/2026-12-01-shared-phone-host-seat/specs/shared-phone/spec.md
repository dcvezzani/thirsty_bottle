## ADDED Requirements

### Requirement: The host's seat while the phone is shared
While a table has guests on a host's phone, the host's seat SHALL be marked "on a shared phone", not "disconnected", for every participant whenever the host is not the connected person, and it SHALL NOT be released by the reconnect grace period in either mode. When those guests are gone, the host's seat SHALL follow the ordinary connection rules again.

#### Scenario: A guest has the phone
- **WHEN** Dave's phone is connected as his guest Sally
- **THEN** every participant sees Dave's seat marked "on a shared phone" and not disconnected

#### Scenario: A long pass in real-time mode
- **WHEN** a guest keeps the phone for longer than the reconnect grace period in a real-time table
- **THEN** Dave still has his seat, his hand and the host role

#### Scenario: The guests are removed
- **WHEN** Dave removes his last guest while his phone is connected as Sally and Dave's connection is closed
- **THEN** Dave's seat follows the ordinary rules, showing as disconnected and expiring after the grace period in real-time mode
