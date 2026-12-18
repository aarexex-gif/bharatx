-- BharatX reviewer test account setup (OPTIONAL — no longer required)
-- Demo login now works without a Supabase auth user: the password is
-- verified server-side in app/api/demo-login because the demo mailbox is
-- not a real inbox and can never complete Supabase "Confirm email".
-- Run this only if you also want a real Supabase user + profile row.
-- Step 1 (Dashboard): Authentication -> Users -> Add user
--   Email: reviewer@bharatx.app
--   Password: (the password shared privately with the reviewer)
--   Auto Confirm User: ON
-- Step 2: run this script to confirm the email and create the profile.

update auth.users
set email_confirmed_at = coalesce(email_confirmed_at, now()),
    raw_user_meta_data = coalesce(raw_user_meta_data, '{}'::jsonb)
      || '{"full_name":"BharatX Reviewer","name":"BharatX Reviewer"}'::jsonb
where email = 'reviewer@bharatx.app';

insert into public.profiles (id, handle, name, plan)
select id, '@bharatx_reviewer', 'BharatX Reviewer', 'free'
from auth.users
where email = 'reviewer@bharatx.app'
on conflict (id) do update
set handle = excluded.handle,
    name = excluded.name;
