-- Executed inside a transaction and rolled back by the local runner.
insert into auth.users(id) values
  ('c6929929-53c1-4c45-a847-ee2f577ad440'), ('24d11b64-39ab-49bb-bd8f-2e1d725cf36c');
insert into public.user_decks(id, user_id, name) values
  ('cb9454a3-1906-4692-889f-66ca88701948','c6929929-53c1-4c45-a847-ee2f577ad440','Bộ A'),
  ('c7377055-f702-4701-b7cc-806c3c45023c','24d11b64-39ab-49bb-bd8f-2e1d725cf36c','Bộ B');
insert into public.user_cards(user_id, deck_id, sense_id, custom_hanzi, custom_pinyin)
values ('24d11b64-39ab-49bb-bd8f-2e1d725cf36c','c7377055-f702-4701-b7cc-806c3c45023c','custom-b','人','rén');
set local role authenticated;
select set_config('request.jwt.claim.sub', 'c6929929-53c1-4c45-a847-ee2f577ad440', true);
do $$
begin
  if exists (select 1 from public.user_decks where name = 'Bộ B') or
     exists (select 1 from public.user_cards where sense_id = 'custom-b') then
    raise exception 'P2 RLS: visible cross-account data';
  end if;
  insert into public.user_cards(user_id, deck_id, sense_id, custom_hanzi, custom_pinyin)
  values ('c6929929-53c1-4c45-a847-ee2f577ad440','cb9454a3-1906-4692-889f-66ca88701948','custom-a','人','rén');
  if not exists (select 1 from public.user_cards where sense_id = 'custom-a' and custom_hanzi = '人') then
    raise exception 'P2 RLS: cannot read own card';
  end if;
  begin
    insert into public.user_cards(user_id, deck_id, sense_id)
    values ('c6929929-53c1-4c45-a847-ee2f577ad440','c7377055-f702-4701-b7cc-806c3c45023c','different-owner');
    raise exception 'P2 RLS: a card can refer to a different owner';
  exception when foreign_key_violation or insufficient_privilege then
    null;
  end;
end $$;
reset role;
