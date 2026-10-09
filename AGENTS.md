# Architecture rules

- Admin player ordering is a non-mutating client-side display operation in `src/lib/adminPlayerSort.ts`; registration IDs remain assigned by the existing database sequence, so changing display order never renumbers accounts or alters balances.
- Admin player list data excludes accounts from the admin-only virtual-player registry before entering shared list/export state; fail closed if the registry cannot be read to avoid mixing bot accounts with real players.