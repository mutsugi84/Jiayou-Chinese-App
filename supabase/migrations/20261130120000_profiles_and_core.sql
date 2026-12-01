-- Migration: profiles table with RLS
-- Created for Phase 1: user profiles, address_style, goals, progress

create table public.profiles (
  user_id uuid not null primary key references auth.users(id) on delete cascade,
  display_name text not null check (length(display_name) between 1 and 24),
  address_style text not null default 'to_cau' check (address_style in ('to_cau', 'minh_ban', 'em_anh_chi', 'toi_ban', 'tu_nhien')),
  goal text check (goal in ('communication', 'exam', 'travel', 'work', 'heritage', 'curious')),
  level text check (level in ('zero', 'basic', 'elementary', 'intermediate', 'advanced')),
  minutes_per_session integer not null default 10 check (minutes_per_session in (5, 10, 15, 20)),
  timezone text not null default 'Asia/Ho_Chi_Minh',
  is_child boolean not null default false,
  guardian_consent boolean,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Progress tracking: user progress per content pack
create table public.progress (
  user_id uuid not null references auth.users(id) on delete cascade,
  pack_id text not null check (length(pack_id) between 1 and 100),
  pack_revision integer not null check (pack_revision > 0),
  completed_lessons text[] not null default '{}',
  current_lesson text,
  current_step integer not null default 0,
  last_studied_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (user_id, pack_id, pack_revision)
);

-- Review cards for SRS (ts-fsrs)
create table public.review_cards (
  user_id uuid not null references auth.users(id) on delete cascade,
  card_id text not null check (length(card_id) between 1 and 128),
  pack_id text not null check (length(pack_id) between 1 and 100),
  pack_revision integer not null check (pack_revision > 0),
  -- FSRS fields
  due timestamptz not null,
  stability double precision not null,
  difficulty double precision not null,
  elapsed_days integer not null,
  scheduled_days integer not null,
  reps integer not null default 0,
  lapses integer not null default 0,
  state integer not null default 0, -- 0: New, 1: Learning, 2: Review, 3: Relearning
  last_review timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (user_id, card_id)
);

-- Review logs for analytics
create table public.review_logs (
  id uuid not null default gen_random_uuid() primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  card_id text not null check (length(card_id) between 1 and 128),
  pack_id text not null check (length(pack_id) between 1 and 100),
  pack_revision integer not null check (pack_revision > 0),
  rating integer not null check (rating between 1 and 4), -- 1: Again, 2: Hard, 3: Good, 4: Easy
  reviewed_at timestamptz not null default now(),
  state_before integer not null,
  state_after integer not null
);

-- Content error reports
create table public.reports (
  id uuid not null default gen_random_uuid() primary key,
  user_id uuid references auth.users(id) on delete set null,
  pack_id text not null check (length(pack_id) between 1 and 100),
  pack_revision integer not null check (pack_revision > 0),
  card_id text,
  lesson_id text,
  issue_type text not null check (issue_type in ('pinyin', 'meaning', 'hanzi', 'audio', 'grammar', 'cultural', 'typo', 'other')),
  description text not null,
  status text not null default 'open' check (status in ('open', 'triaged', 'fixed', 'wont_fix', 'duplicate')),
  created_at timestamptz not null default now(),
  resolved_at timestamptz,
  resolved_by uuid references auth.users(id) on delete set null
);

-- Feature flags
create table public.feature_flags (
  flag_id text not null primary key check (length(flag_id) between 1 and 64),
  enabled boolean not null default false,
  description text,
  owner text,
  expires_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Consents for privacy compliance
create table public.consents (
  user_id uuid not null references auth.users(id) on delete cascade,
  consent_type text not null check (consent_type in ('privacy_policy', 'terms_of_service', 'analytics', 'marketing', 'guardian')),
  version text not null,
  agreed boolean not null default false,
  agreed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (user_id, consent_type, version)
);

-- Enable RLS on all tables
alter table public.profiles enable row level security;
alter table public.progress enable row level security;
alter table public.review_cards enable row level security;
alter table public.review_logs enable row level security;
alter table public.reports enable row level security;
alter table public.feature_flags enable row level security;
alter table public.consents enable row level security;

-- Revoke default permissions
revoke all on public.profiles from anon, authenticated;
revoke all on public.progress from anon, authenticated;
revoke all on public.review_cards from anon, authenticated;
revoke all on public.review_logs from anon, authenticated;
revoke all on public.reports from anon, authenticated;
revoke all on public.feature_flags from anon, authenticated;
revoke all on public.consents from anon, authenticated;

-- Profiles policies
grant select on public.profiles to authenticated;
grant insert (user_id, display_name, address_style, goal, level, minutes_per_session, timezone)
  on public.profiles to authenticated;
grant update (display_name, address_style, goal, level, minutes_per_session, timezone)
  on public.profiles to authenticated;

create policy "Read own profile" on public.profiles
  for select to authenticated using ((select auth.uid()) = user_id);

create policy "Insert own profile" on public.profiles
  for insert to authenticated with check ((select auth.uid()) = user_id);

create policy "Update own profile" on public.profiles
  for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

-- Progress policies
grant select, insert, update on public.progress to authenticated;

create policy "Read own progress" on public.progress
  for select to authenticated using ((select auth.uid()) = user_id);

create policy "Insert own progress" on public.progress
  for insert to authenticated with check ((select auth.uid()) = user_id);

create policy "Update own progress" on public.progress
  for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

-- Review cards policies
grant select, insert, update on public.review_cards to authenticated;

create policy "Read own review cards" on public.review_cards
  for select to authenticated using ((select auth.uid()) = user_id);

create policy "Insert own review cards" on public.review_cards
  for insert to authenticated with check ((select auth.uid()) = user_id);

create policy "Update own review cards" on public.review_cards
  for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

-- Review logs policies
grant select, insert on public.review_logs to authenticated;

create policy "Read own review logs" on public.review_logs
  for select to authenticated using ((select auth.uid()) = user_id);

create policy "Insert own review logs" on public.review_logs
  for insert to authenticated with check ((select auth.uid()) = user_id);

-- Reports policies
grant select on public.reports to authenticated;
grant insert (user_id, pack_id, pack_revision, card_id, lesson_id, issue_type, description)
  on public.reports to authenticated;

create policy "Read own reports" on public.reports
  for select to authenticated using ((select auth.uid()) = user_id);

create policy "Insert own reports" on public.reports
  for insert to authenticated with check ((select auth.uid()) = user_id);

-- Feature flags: read for all authenticated, write for admin only
grant select on public.feature_flags to authenticated;

create policy "Read feature flags" on public.feature_flags
  for select to authenticated using (true);

-- Consents policies
grant select, insert, update on public.consents to authenticated;

create policy "Read own consents" on public.consents
  for select to authenticated using ((select auth.uid()) = user_id);

create policy "Insert own consents" on public.consents
  for insert to authenticated with check ((select auth.uid()) = user_id and consent_type <> 'guardian');

create policy "Update own consents" on public.consents
  for update to authenticated
  using ((select auth.uid()) = user_id and consent_type <> 'guardian')
  with check ((select auth.uid()) = user_id and consent_type <> 'guardian');

-- Updated_at trigger function
create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end $$;

-- Attach updated_at triggers
create trigger profiles_updated_at before update on public.profiles
  for each row execute function public.set_updated_at();

create trigger progress_updated_at before update on public.progress
  for each row execute function public.set_updated_at();

create trigger review_cards_updated_at before update on public.review_cards
  for each row execute function public.set_updated_at();

create trigger feature_flags_updated_at before update on public.feature_flags
  for each row execute function public.set_updated_at();

create trigger consents_updated_at before update on public.consents
  for each row execute function public.set_updated_at();
