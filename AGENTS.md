# Architecture rules

- Admin player ordering is a non-mutating client-side display operation in `src/lib/adminPlayerSort.ts`; registration IDs remain assigned by the existing database sequence, so changing display order never renumbers accounts or alters balances.