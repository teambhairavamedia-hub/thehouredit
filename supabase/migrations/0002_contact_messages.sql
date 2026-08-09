-- ============================================================================
-- The Hour Edit — contact messages
--
-- One row per submission from /contact. Same shape and same closed-by-default
-- posture as booking_requests.
-- ============================================================================

create extension if not exists "pgcrypto";

create table if not exists public.contact_messages (
  id            uuid primary key default gen_random_uuid(),
  created_at    timestamptz not null default now(),

  name          text not null,
  email         text not null,
  phone         text,
  message       text not null,

  status        text not null default 'new'
                check (status in ('new', 'replied', 'closed'))
);

create index if not exists contact_messages_created_at_idx
  on public.contact_messages (created_at desc);

create index if not exists contact_messages_status_idx
  on public.contact_messages (status);

-- ----------------------------------------------------------------------------
-- Row level security
--
-- Closed by default. Writes go through the API route handler using the service
-- role key, which bypasses RLS; nothing reaches this table straight from a
-- browser, and no anonymous visitor can read other people's messages.
-- ----------------------------------------------------------------------------
alter table public.contact_messages enable row level security;

drop policy if exists "contact_messages_read_authenticated" on public.contact_messages;
create policy "contact_messages_read_authenticated"
  on public.contact_messages
  for select
  to authenticated
  using (true);
