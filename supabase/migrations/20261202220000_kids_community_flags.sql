insert into public.feature_flags (flag_id, enabled)
values ('kids_mode', false), ('community', false)
on conflict (flag_id) do update set enabled = false;
