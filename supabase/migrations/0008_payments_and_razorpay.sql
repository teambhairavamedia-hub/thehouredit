-- ============================================================================
-- The Hour Edit — payments & Razorpay integration
-- ============================================================================

-- 1. Create payments tracking table
create table if not exists public.payments (
  id                  uuid primary key default gen_random_uuid(),
  created_at          timestamptz not null default now(),
  updated_at          timestamptz not null default now(),

  user_id             text, -- Clerk user ID if logged in
  booking_type        text not null default 'event' check (booking_type in ('event', 'space', 'custom')),
  reference_id        uuid, -- References event_id, reservation_id, or booking_request_id
  
  razorpay_order_id   text not null unique,
  razorpay_payment_id text unique,
  razorpay_signature  text,

  amount              numeric(10, 2) not null check (amount >= 0),
  currency            text not null default 'INR',
  status              text not null default 'created' check (status in ('created', 'authorized', 'captured', 'paid', 'failed', 'refunded')),

  customer_name       text not null,
  customer_email      text not null,
  customer_phone      text,

  metadata            jsonb default '{}'::jsonb
);

create index if not exists payments_order_id_idx on public.payments (razorpay_order_id);
create index if not exists payments_payment_id_idx on public.payments (razorpay_payment_id);
create index if not exists payments_user_id_idx on public.payments (user_id);
create index if not exists payments_created_at_idx on public.payments (created_at desc);

alter table public.payments enable row level security;

-- Authenticated users can view their own payments
drop policy if exists "payments_read_own" on public.payments;
create policy "payments_read_own"
  on public.payments
  for select
  to authenticated
  using (user_id = auth.uid()::text or user_id is null);

-- 2. Enhance events table with numeric price
alter table public.events
  add column if not exists price numeric(10, 2) not null default 0,
  add column if not exists currency text not null default 'INR';

-- 3. Enhance event_reservations with payment details
alter table public.event_reservations
  add column if not exists payment_id text,
  add column if not exists order_id text,
  add column if not exists amount_paid numeric(10, 2) not null default 0,
  add column if not exists payment_status text not null default 'free'
    check (payment_status in ('free', 'pending', 'paid', 'failed', 'refunded'));

create index if not exists event_reservations_payment_id_idx on public.event_reservations (payment_id);
create index if not exists event_reservations_order_id_idx on public.event_reservations (order_id);

-- 4. Update reserve_event_seats procedure to support payment attributes
create or replace function public.reserve_event_seats(
  p_event_id uuid,
  p_user_id text,
  p_name text,
  p_email text,
  p_phone text,
  p_seats integer default 1,
  p_payment_id text default null,
  p_order_id text default null,
  p_amount_paid numeric default 0,
  p_payment_status text default 'free'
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

  -- Insert reservation with payment tracking
  insert into public.event_reservations (
    event_id,
    user_id,
    name,
    email,
    phone,
    seats,
    status,
    payment_id,
    order_id,
    amount_paid,
    payment_status
  )
  values (
    p_event_id,
    p_user_id,
    p_name,
    lower(p_email),
    p_phone,
    p_seats,
    'confirmed',
    p_payment_id,
    p_order_id,
    p_amount_paid,
    p_payment_status
  )
  returning id into v_reservation_id;

  return jsonb_build_object(
    'ok', true,
    'reservation_id', v_reservation_id,
    'event_title', v_event.title,
    'seats_reserved', p_seats,
    'amount_paid', p_amount_paid,
    'payment_status', p_payment_status
  );
exception
  when unique_violation then
    return jsonb_build_object('ok', false, 'error', 'You have already reserved a spot for this event.');
  when others then
    return jsonb_build_object('ok', false, 'error', SQLERRM);
end;
$$;
