-- ============================================================================
-- The Hour Edit — user profiles extension
-- Keyed by Clerk User ID (clerk_user_id text primary key)
-- ============================================================================

create table if not exists public.profiles (
  clerk_user_id     text primary key,
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now(),
  phone             text,
  marketing_opt_in  boolean not null default false
);

create index if not exists profiles_created_at_idx
  on public.profiles (created_at desc);

alter table public.profiles enable row level security;
