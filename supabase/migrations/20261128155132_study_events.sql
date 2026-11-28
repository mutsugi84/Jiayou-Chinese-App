create table public.study_events (
  user_id uuid not null references auth.users(id) on delete cascade,
  event_id uuid not null,
  pack_id text not null check (length(pack_id) between 1 and 100),
  pack_revision integer not null check (pack_revision > 0),
  schema_version integer not null check (schema_version > 0),
  choice_id text not null check (length(choice_id) between 1 and 64),
  occurred_at timestamptz not null,
  received_at timestamptz not null default now(),
  primary key (user_id, event_id)
);

alter table public.study_events enable row level security;
revoke all on public.study_events from anon, authenticated;
grant select on public.study_events to authenticated;
grant insert (user_id, event_id, pack_id, pack_revision, schema_version, choice_id, occurred_at)
  on public.study_events to authenticated;

create policy "Read own events" on public.study_events
  for select to authenticated using ((select auth.uid()) = user_id);

create policy "Append own events" on public.study_events
  for insert to authenticated with check ((select auth.uid()) = user_id);
