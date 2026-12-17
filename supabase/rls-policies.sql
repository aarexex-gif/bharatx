-- BharatX Row Level Security policies
-- Run in Supabase SQL Editor AFTER supabase/schema.sql.
-- Project: https://sdergwbsavnbgajdqwgn.supabase.co (Mumbai ap-south-1)
-- Assumption: profiles.id = auth.uid() (Supabase Auth user id).
-- Public read for profiles/posts/articles/communities; writes are own-row only.
-- payouts/subscriptions: own read only, no client writes (service role only).

alter table profiles enable row level security;
alter table posts enable row level security;
alter table articles enable row level security;
alter table bookmarks enable row level security;
alter table follows enable row level security;
alter table communities enable row level security;
alter table messages enable row level security;
alter table payouts enable row level security;
alter table subscriptions enable row level security;

-- profiles: public read, own write
drop policy if exists "profiles public read" on profiles;
create policy "profiles public read" on profiles for select using (true);
drop policy if exists "profiles own insert" on profiles;
create policy "profiles own insert" on profiles for insert to authenticated with check (auth.uid() = id);
drop policy if exists "profiles own update" on profiles;
create policy "profiles own update" on profiles for update to authenticated using (auth.uid() = id) with check (auth.uid() = id);
drop policy if exists "profiles own delete" on profiles;
create policy "profiles own delete" on profiles for delete to authenticated using (auth.uid() = id);

-- posts: public read, own write
drop policy if exists "posts public read" on posts;
create policy "posts public read" on posts for select using (true);
drop policy if exists "posts own insert" on posts;
create policy "posts own insert" on posts for insert to authenticated with check (auth.uid() = author_id);
drop policy if exists "posts own update" on posts;
create policy "posts own update" on posts for update to authenticated using (auth.uid() = author_id) with check (auth.uid() = author_id);
drop policy if exists "posts own delete" on posts;
create policy "posts own delete" on posts for delete to authenticated using (auth.uid() = author_id);

-- articles: public read, own write
drop policy if exists "articles public read" on articles;
create policy "articles public read" on articles for select using (true);
drop policy if exists "articles own insert" on articles;
create policy "articles own insert" on articles for insert to authenticated with check (auth.uid() = author_id);
drop policy if exists "articles own update" on articles;
create policy "articles own update" on articles for update to authenticated using (auth.uid() = author_id) with check (auth.uid() = author_id);
drop policy if exists "articles own delete" on articles;
create policy "articles own delete" on articles for delete to authenticated using (auth.uid() = author_id);

-- communities: public read, authenticated create, no client update/delete
drop policy if exists "communities public read" on communities;
create policy "communities public read" on communities for select using (true);
drop policy if exists "communities auth insert" on communities;
create policy "communities auth insert" on communities for insert to authenticated with check (true);

-- bookmarks: own only
drop policy if exists "bookmarks own read" on bookmarks;
create policy "bookmarks own read" on bookmarks for select to authenticated using (auth.uid() = user_id);
drop policy if exists "bookmarks own insert" on bookmarks;
create policy "bookmarks own insert" on bookmarks for insert to authenticated with check (auth.uid() = user_id);
drop policy if exists "bookmarks own update" on bookmarks;
create policy "bookmarks own update" on bookmarks for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
drop policy if exists "bookmarks own delete" on bookmarks;
create policy "bookmarks own delete" on bookmarks for delete to authenticated using (auth.uid() = user_id);

-- follows: public read (follower counts), own write
drop policy if exists "follows public read" on follows;
create policy "follows public read" on follows for select using (true);
drop policy if exists "follows own insert" on follows;
create policy "follows own insert" on follows for insert to authenticated with check (auth.uid() = follower_id);
drop policy if exists "follows own delete" on follows;
create policy "follows own delete" on follows for delete to authenticated using (auth.uid() = follower_id);

-- messages: only sender/recipient can read; sender inserts; no client update/delete
drop policy if exists "messages participant read" on messages;
create policy "messages participant read" on messages for select to authenticated
  using (auth.uid() = sender_id or auth.uid() = receiver_id);
drop policy if exists "messages sender insert" on messages;
create policy "messages sender insert" on messages for insert to authenticated
  with check (auth.uid() = sender_id);

-- payouts: own read only; writes via service role (server) only
drop policy if exists "payouts own read" on payouts;
create policy "payouts own read" on payouts for select to authenticated using (auth.uid() = user_id);

-- subscriptions: own read only; writes via service role (server/Razorpay webhook) only
drop policy if exists "subscriptions own read" on subscriptions;
create policy "subscriptions own read" on subscriptions for select to authenticated using (auth.uid() = user_id);
