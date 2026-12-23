-- Run this after creating your login in Supabase > Authentication > Users.
-- Replace the email with the one you used.
insert into public.admins (user_id)
select id from auth.users where email = 'you@example.com'
returning user_id; -- if this shows no rows, the email doesn't match
