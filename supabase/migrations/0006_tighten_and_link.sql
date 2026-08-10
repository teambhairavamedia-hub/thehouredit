-- ============================================================================
-- The Hour Edit — tighten RLS and link user_id to booking_requests
-- ============================================================================

-- Add user_id and updated_at to booking_requests
alter table public.booking_requests
  add column if not exists user_id text,
  add column if not exists updated_at timestamptz default now();

create index if not exists booking_requests_user_id_idx
  on public.booking_requests (user_id);

-- Drop legacy open policies (access is enforced server-side via service role)
drop policy if exists "booking_requests_read_authenticated" on public.booking_requests;
drop policy if exists "contact_messages_read_authenticated" on public.contact_messages;
