-- P2-B3: thẻ tự thêm cần lưu chữ Hán và pinyin do người học nhập.
-- Chỉ thêm cột và ràng buộc độ dài (expand-only); RLS của user_cards đã có từ migration trước.
alter table public.user_cards
  add column if not exists custom_hanzi text check (custom_hanzi is null or length(custom_hanzi) between 1 and 40),
  add column if not exists custom_pinyin text check (custom_pinyin is null or length(custom_pinyin) between 1 and 120);

alter table public.user_cards
  add constraint user_cards_custom_meaning_len check (custom_meaning_vi is null or length(custom_meaning_vi) <= 200),
  add constraint user_cards_custom_example_len check (custom_example is null or length(custom_example) <= 200),
  add constraint user_cards_custom_note_len check (custom_note is null or length(custom_note) <= 500);

-- A card and its deck must belong to the same account.
alter table public.user_decks
  add constraint user_decks_id_user_unique unique (id, user_id);
alter table public.user_cards
  add constraint user_cards_deck_owner_fkey foreign key (deck_id, user_id)
  references public.user_decks (id, user_id) on delete cascade;
