# P1-020 · blocker evidence

**Status: BLOCKED.** The active Phase 1 application has no verified lesson events to merge. [`app/page.tsx`](../../apps/web/src/app/page.tsx) renders the Phase 1 home; [`today/page.tsx`](../../apps/web/src/app/today/page.tsx) re-exports that route; [`lesson/page.tsx`](../../apps/web/src/app/lesson/page.tsx) and [`review/page.tsx`](../../apps/web/src/app/review/page.tsx) remain empty states. The older [`Study` module](../../apps/web/src/modules/study/study.tsx) that writes `StudyEvent` records is not mounted by any active app route and belongs to the G2 study flow.

The existing G2 implementation already stores events in IndexedDB in [`study-store.ts`](../../apps/web/src/platform/study-store.ts) and has an explicit “import guest events” action in [`study.tsx`](../../apps/web/src/modules/study/study.tsx). The [`study API`](../../apps/web/src/app/api/study/route.ts) accepts authenticated, user-scoped events and upserts on `(user_id, event_id)`, while [`20261128155132_study_events.sql`](../../supabase/migrations/20261128155132_study_events.sql) enables row-level security. This supports a manual G2 import path, but it does not demonstrate automatic Phase 1 merging on login.

Wiring a global importer now would make Phase 1 consume G2 events and draft learning behavior, or require inventing a Phase 1 event contract and merge policy. Neither is authorized by the available baseline. No auth, IndexedDB schema, migration, or RLS files were changed.

Unblock when an approved Phase 1 event producer/contract is available and the owner confirms the merge interaction and handling of guest data across account changes. Then verify transfer, retry after network failure, deduplication, and user isolation against Jiayou local Supabase.

The approved baseline also lacks the referenced `JIAYOU CHINESE — MASTER PROMPT v3.0`, `docs/PROJECT_MAP.md`, task cards, and `docs/rules/`; the available acceptance detail is limited to the user-provided P1-020 summary.
