do $$
begin
  if exists (select from pg_tables where schemaname = 'public' and not rowsecurity) then
    raise exception 'A table in public has RLS disabled';
  end if;
end $$;

insert into auth.users (id, email) values
  ('e964143c-a52c-449e-a181-74cdd28f745a', 'phase1-user-a@example.invalid'),
  ('2bb18475-7962-4722-9fc4-827477482947', 'phase1-user-b@example.invalid');
insert into public.feature_flags (flag_id) values ('phase1-rls-fixture');

set local role authenticated;
select set_config('request.jwt.claim.sub', 'e964143c-a52c-449e-a181-74cdd28f745a', true);

update public.profiles set display_name = 'Fixture A' where user_id = auth.uid();
insert into public.progress (user_id, pack_id, pack_revision) values (auth.uid(), 'fixture', 1);
insert into public.review_cards (
  user_id, card_id, pack_id, pack_revision, due, stability, difficulty, elapsed_days, scheduled_days
) values (auth.uid(), 'fixture', 'fixture', 1, now(), 1, 1, 0, 0);
insert into public.review_logs (
  user_id, card_id, pack_id, pack_revision, rating, state_before, state_after
) values (auth.uid(), 'fixture', 'fixture', 1, 3, 0, 1);
insert into public.reports (user_id, pack_id, pack_revision, issue_type, description)
  values (auth.uid(), 'fixture', 1, 'typo', 'Fixture');
insert into public.consents (user_id, consent_type, version)
  values (auth.uid(), 'analytics', 'phase1-fixture');
insert into public.study_events (user_id, event_id, pack_id, pack_revision, schema_version, choice_id, occurred_at)
  values (auth.uid(), 'eaa835fc-5855-4423-a377-bbefa84a115a', 'fixture', 1, 1, 'answer', now());

-- Phase 2: user_decks and user_cards
insert into public.user_decks (user_id, name, description, is_preset)
  values (auth.uid(), 'Fixture Deck', 'Test deck', false);
insert into public.user_cards (user_id, deck_id, sense_id, status)
  values (auth.uid(), (select id from public.user_decks where user_id = auth.uid() and name = 'Fixture Deck'), 'test-sense', 'new');

do $$
declare
  relation text;
  owner_id uuid := auth.uid();
  other_id uuid := '2bb18475-7962-4722-9fc4-827477482947';
  matches integer;
  write_column text;
  cross_user_insert text;
begin
  foreach relation in array array['profiles', 'progress', 'review_cards', 'review_logs', 'reports', 'consents', 'study_events', 'user_decks', 'user_cards'] loop
    write_column := case when relation = 'profiles' then 'display_name' else 'user_id' end;
    perform set_config('request.jwt.claim.sub', owner_id::text, true);
    execute format('select count(*) from public.%I where user_id = $1', relation) into matches using owner_id;
    if matches <> 1 then raise exception '%: owner must see fixture', relation; end if;
    if relation not in ('review_logs', 'reports', 'study_events') then
      execute format('update public.%I set %I = %I where user_id = $1', relation, write_column, write_column)
        using owner_id;
      get diagnostics matches = row_count;
      if matches <> 1 then raise exception '%: owner update failed', relation; end if;
    end if;

    perform set_config('request.jwt.claim.sub', other_id::text, true);
    execute format('select count(*) from public.%I where user_id = $1', relation) into matches using owner_id;
    if matches <> 0 then raise exception '%: cross-user read allowed', relation; end if;

    begin
      execute format('update public.%I set %I = %I where user_id = $1', relation, write_column, write_column)
        using owner_id;
      get diagnostics matches = row_count;
      if matches <> 0 then raise exception '%: cross-user update allowed', relation; end if;
    exception when insufficient_privilege then
      if relation not in ('review_logs', 'reports', 'study_events') then raise; end if;
    end;
  end loop;

  foreach cross_user_insert in array array[
    'insert into public.profiles (user_id, display_name) values ($1, ''Impostor'')',
    'insert into public.progress (user_id, pack_id, pack_revision) values ($1, ''foreign'', 1)',
    'insert into public.review_cards (user_id, card_id, pack_id, pack_revision, due, stability, difficulty, elapsed_days, scheduled_days) values ($1, ''foreign'', ''fixture'', 1, now(), 1, 1, 0, 0)',
    'insert into public.review_logs (user_id, card_id, pack_id, pack_revision, rating, state_before, state_after) values ($1, ''foreign'', ''fixture'', 1, 3, 0, 1)',
    'insert into public.reports (user_id, pack_id, pack_revision, issue_type, description) values ($1, ''foreign'', 1, ''typo'', ''Fixture'')',
    'insert into public.consents (user_id, consent_type, version) values ($1, ''analytics'', ''foreign'')',
    'insert into public.study_events (user_id, event_id, pack_id, pack_revision, schema_version, choice_id, occurred_at) values ($1, ''21e8a0a2-57e3-467b-866a-9348c19bc6aa'', ''foreign'', 1, 1, ''answer'', now())',
    'insert into public.user_decks (user_id, name) values ($1, ''Foreign Deck'')',
    'insert into public.user_cards (user_id, deck_id, sense_id) values ($1, (select id from public.user_decks where user_id = $1 and name = ''Foreign Deck''), ''foreign-sense'')'
  ] loop
    begin
      execute cross_user_insert using owner_id;
      raise exception 'cross-user insert allowed: %', cross_user_insert;
    exception when insufficient_privilege then null;
    end;
  end loop;
  begin
    update public.profiles set guardian_consent = true where user_id = other_id;
    raise exception 'authenticated role can set guardian consent on profiles';
  exception when insufficient_privilege then null;
  end;
  begin
    insert into public.consents (user_id, consent_type, version, agreed)
      values (other_id, 'guardian', 'phase1-fixture', true);
    raise exception 'authenticated role can submit guardian consent';
  exception when insufficient_privilege then null;
  end;

  if not exists (select from public.feature_flags where flag_id = 'phase1-rls-fixture' and not enabled) then
    raise exception 'authenticated role cannot read the disabled fixture flag';
  end if;
  begin
    update public.feature_flags set enabled = true where flag_id = 'phase1-rls-fixture';
    raise exception 'authenticated role can modify feature flags';
  exception when insufficient_privilege then null;
  end;
  begin
    insert into public.reports (user_id, pack_id, pack_revision, issue_type, description, status)
      values (other_id, 'fixture', 1, 'typo', 'Fixture', 'fixed');
    raise exception 'authenticated role can assign report moderation status';
  exception when insufficient_privilege then null;
  end;

end $$;

reset role;
set local role anon;
do $$
declare
  relation text;
begin
  foreach relation in array array[
    'profiles', 'progress', 'review_cards', 'review_logs', 'reports', 'feature_flags', 'consents', 'study_events', 'user_decks', 'user_cards'
  ] loop
    begin
      execute format('select 1 from public.%I limit 1', relation);
      raise exception 'anon role can read %', relation;
    exception when insufficient_privilege then null;
    end;
  end loop;
end $$;
reset role;