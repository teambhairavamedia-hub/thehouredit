-- ============================================================================
-- The Hour Edit — booking requests
--
-- One row per "Plan Your Experience" submission. Nothing here books, prices or
-- confirms anything: a request is a conversation starter that a person reads.
-- ============================================================================

create extension if not exists "pgcrypto";

create table if not exists public.booking_requests (
  id            uuid primary key default gen_random_uuid(),
  created_at    timestamptz not null default now(),

  -- Step 1–3: what, when, how many
  purpose       text not null,
  timing        text,
  time_of_day   text,
  guests        text,

  -- Step 4: who to reply to
  name          text not null,
  email         text not null,
  phone         text,
  details       text,

  -- Workflow state for whoever picks the request up
  status        text not null default 'new'
                check (status in ('new', 'contacted', 'confirmed', 'closed'))
);

create index if not exists booking_requests_created_at_idx
  on public.booking_requests (created_at desc);

create index if not exists booking_requests_status_idx
  on public.booking_requests (status);

-- ----------------------------------------------------------------------------
-- Row level security
--
-- The table is closed by default. Writes go through the API route handler using
-- the service role key, which bypasses RLS; nothing reaches this table straight
-- from a browser, and no anonymous visitor can read other people's requests.
-- ----------------------------------------------------------------------------
alter table public.booking_requests enable row level security;

-- Authenticated staff can read the queue. Adjust to a role/claim check once
-- there is a real admin identity to key off.
drop policy if exists "booking_requests_read_authenticated" on public.booking_requests;
create policy "booking_requests_read_authenticated"
  on public.booking_requests
  for select
  to authenticated
  using (true);
