-- ============================================================================
-- The Hour Edit — events
-- Stores published, draft, and cancelled experiences/workshops/events.
-- ============================================================================

create table if not exists public.events (
  id                uuid primary key default gen_random_uuid(),
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now(),

  slug              text unique not null,
  title             text not null,
  category          text not null check (category in ('wellness', 'dance', 'experiences', 'events')),
  category_label    text not null,
  starts_at         timestamptz not null,
  duration_minutes  integer default 60,
  time_label        text not null, -- e.g. "08:00"

  summary           text,
  description       text,
  image_url         text,
  badge             text,
  seats_total       integer, -- null means unlimited
  price_note        text default 'Free RSVP',

  status            text not null default 'published' check (status in ('draft', 'published', 'cancelled')),
  created_by        text
);

create index if not exists events_starts_at_idx on public.events (starts_at);
create index if not exists events_status_idx on public.events (status);
create index if not exists events_category_idx on public.events (category);

alter table public.events enable row level security;
