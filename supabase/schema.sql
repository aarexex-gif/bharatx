-- BharatX Supabase/Postgres schema (run in Supabase SQL editor)
create extension if not exists pgcrypto;
create table if not exists profiles(id uuid primary key default gen_random_uuid(),handle text unique not null,name text,bio text,banner_url text,location text,avatar_url text,verified boolean default false,plan text default 'free',following int default 0,followers int default 0,created_at timestamptz default now());
create table if not exists posts(id uuid primary key default gen_random_uuid(),author_id uuid references profiles(id),body text check(char_length(body)<=25000),likes int default 0,reposts int default 0,views bigint default 0,created_at timestamptz default now());
create table if not exists articles(id uuid primary key default gen_random_uuid(),author_id uuid references profiles(id),title text,body text,cover text,likes int default 0,views bigint default 0,created_at timestamptz default now());
create table if not exists bookmarks(id uuid primary key default gen_random_uuid(),user_id uuid references profiles(id),post_id uuid references posts(id),folder text default 'Saved',created_at timestamptz default now());
create table if not exists follows(follower_id uuid references profiles(id),following_id uuid references profiles(id),primary key(follower_id,following_id));
create table if not exists communities(id uuid primary key default gen_random_uuid(),name text,members int default 0,topic text);
create table if not exists messages(id uuid primary key default gen_random_uuid(),sender_id uuid references profiles(id),receiver_id uuid references profiles(id),ciphertext text,created_at timestamptz default now());
create table if not exists payouts(id uuid primary key default gen_random_uuid(),user_id uuid references profiles(id),views bigint,amount_inr numeric,status text default 'pending',created_at timestamptz default now());
create table if not exists subscriptions(id uuid primary key default gen_random_uuid(),user_id uuid references profiles(id),plan text,razorpay_order_id text,status text,created_at timestamptz default now());
-- Enable RLS and add policies per table before public launch.
