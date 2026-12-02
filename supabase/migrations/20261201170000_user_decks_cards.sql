-- Migration: User decks and cards for Phase 2 Vocabulary
-- Created for P2-A3: personal decks and manual cards with RLS

-- User decks: personal collections of cards
create table public.user_decks (
  id uuid not null default gen_random_uuid() primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null check (length(name) between 1 and 100),
  description text,
  is_preset boolean not null default false,
  preset_key text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, name)
);

-- User cards: individual cards in a deck, linked to a senseId from content
create table public.user_cards (
  id uuid not null default gen_random_uuid() primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  deck_id uuid not null references public.user_decks(id) on delete cascade,
  sense_id text not null check (length(sense_id) between 1 and 128),
  -- Optional overrides for personal cards
  custom_meaning_vi text,
  custom_example text,
  custom_note text,
  -- Status: new, learning, review, suspended, buried
  status text not null default 'new' check (status in ('new', 'learning', 'review', 'suspended', 'buried')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  -- Prevent duplicate cards for the same senseId in the same deck
  unique (deck_id, sense_id)
);

-- Link user_cards to review_cards for SRS (review_cards already exists from P1)
-- review_cards.card_id can reference user_cards.id for personal cards
-- For preset decks, review_cards.card_id uses a different format (e.g., "preset:hsk1:person")

-- Enable RLS
alter table public.user_decks enable row level security;
alter table public.user_cards enable row level security;

-- Revoke default permissions
revoke all on public.user_decks from anon, authenticated;
revoke all on public.user_cards from anon, authenticated;

-- User decks policies
grant select, insert, update, delete on public.user_decks to authenticated;

create policy "Read own decks" on public.user_decks
  for select to authenticated using ((select auth.uid()) = user_id);

create policy "Insert own decks" on public.user_decks
  for insert to authenticated with check ((select auth.uid()) = user_id);

create policy "Update own decks" on public.user_decks
  for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

create policy "Delete own decks" on public.user_decks
  for delete to authenticated using ((select auth.uid()) = user_id);

-- User cards policies
grant select, insert, update, delete on public.user_cards to authenticated;

create policy "Read own cards" on public.user_cards
  for select to authenticated using ((select auth.uid()) = user_id);

create policy "Insert own cards" on public.user_cards
  for insert to authenticated with check ((select auth.uid()) = user_id);

create policy "Update own cards" on public.user_cards
  for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

create policy "Delete own cards" on public.user_cards
  for delete to authenticated using ((select auth.uid()) = user_id);

-- Indexes for performance
create index idx_user_decks_user_id on public.user_decks(user_id);
create index idx_user_cards_user_id on public.user_cards(user_id);
create index idx_user_cards_deck_id on public.user_cards(deck_id);
create index idx_user_cards_sense_id on public.user_cards(sense_id);
create index idx_user_cards_status on public.user_cards(status);

-- Updated_at triggers
create trigger user_decks_updated_at before update on public.user_decks
  for each row execute function public.set_updated_at();

create trigger user_cards_updated_at before update on public.user_cards
  for each row execute function public.set_updated_at();