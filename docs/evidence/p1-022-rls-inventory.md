# P1-022 · RLS inventory

**Status: BLOCKED for the requested seven-table scope.**

The approved baseline contains one migration and one application table: `public.study_events`. That migration enables RLS, grants authenticated users SELECT and INSERT, and adds own-row policies for those operations. The study API is the only application query found for a public table.

The existing [`g2-browser.mjs`](../../tests/g2-browser.mjs) already checks that account B cannot read, update, or insert a row owned by account A for `study_events`. The existing [G1 evidence](./g1.md) reports this local Supabase isolation check as passing, but it was not rerun as part of this inventory task.

There are no six additional tables in the approved baseline to test. Creating schemas or policies merely to reach seven would invent data contracts and security rules. No migrations, Auth settings, or RLS policies were changed.

Unblock when the owner supplies the seven-table inventory and approved operations/roles for each table. Then add and run local Supabase A/B read/write tests for those actual contracts.
