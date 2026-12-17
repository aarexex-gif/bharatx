-- BharatX reach cap + payout protection (run in Supabase SQL editor).
-- Mirrors lib/reach.ts and lib/earning.ts. profiles.plan already exists
-- ('free' | 'premium' | 'premium_plus'); these tables log the inputs the
-- server needs to enforce distribution budgets and validated payouts.

-- One row per served impression (sample/aggregate at scale).
create table if not exists impressions(
  id uuid primary key default gen_random_uuid(),
  post_id uuid references posts(id),
  author_id uuid references profiles(id),
  viewer_id uuid references profiles(id), -- null = logged out (never payout-valid)
  surface text, -- 'following' | 'for_you' | 'explore' | 'profile'
  is_follower boolean default false,
  created_at timestamptz default now()
);
create index if not exists impressions_author_day_idx
  on impressions(author_id, created_at);

-- Daily non-follower distribution budget per author (Free cap enforcement).
-- Budgets: free 25,000/day, premium 250,000/day, premium_plus 1,000,000/day.
-- Beyond budget, ranking applies progressive slowdown (lib/reach.ts
-- reachSlowdownFactor); followers are never budget-capped.
create or replace view author_daily_distribution as
select author_id, date_trunc('day', created_at) as day,
       count(*) filter (where not is_follower) as non_follower_impressions
from impressions group by author_id, date_trunc('day', created_at);

-- Ad-validated view ledger: only logged-in, unique, original-content
-- views inside the rolling 30-day window are inserted here by the
-- server validation job (bot/repeat/self/bought/copied excluded).
create table if not exists validated_views(
  id uuid primary key default gen_random_uuid(),
  post_id uuid references posts(id),
  author_id uuid references profiles(id),
  viewer_id uuid references profiles(id) not null,
  day date not null default current_date,
  unique(post_id, viewer_id, day)
);

-- Payout review + cap enforcement. Free monthly view payout cap: Rs 10,000.
alter table payouts add column if not exists plan text default 'free';
alter table payouts add column if not exists review_status text default 'pending_manual_review';
alter table payouts add column if not exists period_start date;
alter table payouts add column if not exists period_end date;
-- Server payout job must: sum validated_views in rolling 30 days, check
-- plan eligibility (views/followers/subscribers), apply rate, cap Free
-- at 10000, hold first payout for manual review, and pro-rata reduce/
-- defer if the ads+subscriptions rewards budget does not cover the
-- period (disclosed in the creator payout statement).
