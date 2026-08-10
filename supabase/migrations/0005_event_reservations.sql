-- ============================================================================
-- The Hour Edit — event reservations
-- Atomic seat tracking and event registrations.
-- ============================================================================

create table if not exists public.event_reservations (
  id            uuid primary key default gen_random_uuid(),
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now(),

  event_id      uuid not null references public.events (id) on delete cascade,
  user_id       text, -- null for guest reservations
  name          text not null,
  email         text not null,
  phone         text,
  seats         integer not null default 1 check (seats > 0),
  status        text not null default 'confirmed' check (status in ('reserved', 'confirmed', 'cancelled', 'attended')),
  notes         text
);

create index if not exists event_reservations_event_id_idx on public.event_reservations (event_id);
create index if not exists event_reservations_user_id_idx on public.event_reservations (user_id);
create index if not exists event_reservations_email_idx on public.event_reservations (lower(email));

-- Partial unique index: prevent double-booking for active reservations
create unique index if not exists event_reservations_unique_active
  on public.event_reservations (event_id, lower(email))
  where (status != 'cancelled');

alter table public.event_reservations enable row level security;

-- ----------------------------------------------------------------------------
-- Stored Procedure: Atomic seat reservation with FOR UPDATE row-level locking
-- ----------------------------------------------------------------------------
create or replace function public.reserve_event_seats(
  p_event_id uuid,
  p_user_id text,
  p_name text,
  p_email text,
  p_phone text,
  p_seats integer default 1
)
returns jsonb
language plpgsql
security definer
as $$
declare
  v_event record;
  v_seats_taken integer;
  v_seats_left integer;
  v_reservation_id uuid;
begin
  -- Lock event row for atomic check
  select * into v_event
  from public.events
  where id = p_event_id and status = 'published'
  for update;

  if not found then
    return jsonb_build_object('ok', false, 'error', 'Event not found or unavailable.');
  end if;

  -- Count currently reserved seats
  select coalesce(sum(seats), 0) into v_seats_taken
  from public.event_reservations
  where event_id = p_event_id and status != 'cancelled';

  if v_event.seats_total is not null then
    v_seats_left := v_event.seats_total - v_seats_taken;
    if v_seats_left < p_seats then
      return jsonb_build_object('ok', false, 'error', 'sold_out', 'seats_left', greatest(0, v_seats_left));
    end if;
  end if;

  -- Insert reservation
  insert into public.event_reservations (event_id, user_id, name, email, phone, seats, status)
  values (p_event_id, p_user_id, p_name, lower(p_email), p_phone, p_seats, 'confirmed')
  returning id into v_reservation_id;

  return jsonb_build_object(
    'ok', true,
    'reservation_id', v_reservation_id,
    'event_title', v_event.title,
    'seats_reserved', p_seats
  );
exception
  when unique_violation then
    return jsonb_build_object('ok', false, 'error', 'You have already reserved a spot for this event.');
  when others then
    return jsonb_build_object('ok', false, 'error', SQLERRM);
end;
$$;
