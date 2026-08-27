-- ============================================================================
-- The Hour Edit — receipt / invoice numbering for paid reservations
--
-- A paid reservation is a financial record, so the number printed on it has to
-- be stable and unique: once a guest has seen "THE/2627/000004" on their
-- receipt, that string must keep pointing at the same payment forever. Deriving
-- it from a row count would renumber every later receipt the moment one row
-- disappears, so the number is allocated once from a sequence and stored.
-- ============================================================================

create sequence if not exists public.event_invoice_seq;

alter table public.event_reservations
  add column if not exists invoice_number    text,
  add column if not exists invoice_issued_at timestamptz;

-- Partial: unpaid reservations all carry NULL, and a plain unique index would
-- treat those as distinct anyway — the predicate just keeps the index small.
create unique index if not exists event_reservations_invoice_number_idx
  on public.event_reservations (invoice_number)
  where invoice_number is not null;

-- ----------------------------------------------------------------------------
-- Allocate on first view, never twice.
--
-- The row is locked before it is read, so two tabs opening the same receipt at
-- the same moment cannot both take a sequence value: the second waits, sees the
-- number the first stored, and returns it. Only 'paid' reservations get one — a
-- free RSVP has no payment to receipt, and issuing a number for it would put a
-- financial document against money that never moved.
-- ----------------------------------------------------------------------------
create or replace function public.assign_invoice_number(p_reservation_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_res    record;
  v_year   integer;
  v_month  integer;
  v_fy     text;
  v_serial bigint;
  v_number text;
  v_issued timestamptz;
begin
  select * into v_res
  from public.event_reservations
  where id = p_reservation_id
  for update;

  if not found then
    return jsonb_build_object('ok', false, 'error', 'not_found');
  end if;

  if v_res.payment_status <> 'paid' then
    return jsonb_build_object('ok', false, 'error', 'not_paid');
  end if;

  if v_res.invoice_number is not null then
    return jsonb_build_object(
      'ok', true,
      'invoice_number', v_res.invoice_number,
      'issued_at', v_res.invoice_issued_at
    );
  end if;

  -- Indian financial year runs April to March, so a payment taken in January
  -- 2027 belongs to FY 2026-27 and prints as "2627". Read in IST, not UTC: a
  -- payment at 02:00 IST on 1 April is still April here and March in UTC.
  v_year  := extract(year  from (v_res.created_at at time zone 'Asia/Kolkata'));
  v_month := extract(month from (v_res.created_at at time zone 'Asia/Kolkata'));
  if v_month < 4 then
    v_year := v_year - 1;
  end if;
  v_fy := to_char(v_year % 100, 'FM00') || to_char((v_year + 1) % 100, 'FM00');

  v_serial := nextval('public.event_invoice_seq');
  v_number := 'THE/' || v_fy || '/' || lpad(v_serial::text, 6, '0');

  update public.event_reservations
     set invoice_number    = v_number,
         invoice_issued_at = coalesce(invoice_issued_at, now())
   where id = p_reservation_id
  returning invoice_issued_at into v_issued;

  return jsonb_build_object(
    'ok', true,
    'invoice_number', v_number,
    'issued_at', v_issued
  );
end;
$$;

-- ----------------------------------------------------------------------------
-- Postgres grants EXECUTE to PUBLIC on every new function, and `anon` is the key
-- shipped to every browser — so a fresh SECURITY DEFINER function is callable by
-- anyone until it is revoked. Only the receipt page calls this, and it uses the
-- service role key.
-- ----------------------------------------------------------------------------
revoke all on function public.assign_invoice_number(uuid) from public, anon, authenticated;
grant execute on function public.assign_invoice_number(uuid) to service_role;

revoke all on sequence public.event_invoice_seq from public, anon, authenticated;
grant usage, select on sequence public.event_invoice_seq to service_role;

-- ----------------------------------------------------------------------------
-- Drop the read policy 0008 put on payments
--
-- `using (user_id = auth.uid()::text or user_id is null)` — the second half of
-- that grants every authenticated caller read access to every guest payment
-- row, names, emails, phone numbers and amounts included, since guest checkouts
-- store user_id as null.
--
-- It is also unused: sessions here are Clerk, not Supabase auth, so auth.uid()
-- is null and nothing in the app ever reaches this table as the `authenticated`
-- role. Every read goes through a route handler on the service role key, which
-- bypasses RLS — the same rule the rest of the schema follows.
-- ----------------------------------------------------------------------------
drop policy if exists "payments_read_own" on public.payments;

-- ----------------------------------------------------------------------------
-- Drop the superseded six-argument reserve_event_seats
--
-- 0008 wrote a ten-argument version of this function. `create or replace` only
-- replaces a matching signature, so the original six-argument function from
-- 0005 was left in place beside it. Both then answered to a call naming the
-- first six parameters, and PostgREST refuses to choose between overloads:
-- every free RSVP came back as PGRST203 and the site reported "could not
-- reserve your spot just now".
--
-- The ten-argument version defaults all four payment columns, so it covers the
-- free path completely and the old one has no remaining caller.
-- ----------------------------------------------------------------------------
drop function if exists public.reserve_event_seats(uuid, text, text, text, text, integer);

-- ----------------------------------------------------------------------------
-- 0008 replaced reserve_event_seats with a wider signature, which Postgres
-- treats as a new function — so it came back with EXECUTE granted to PUBLIC and
-- a mutable search_path, undoing what 0007 locked down on the old six-argument
-- form. Same treatment, applied to the signature that is actually live.
-- ----------------------------------------------------------------------------
revoke all on function public.reserve_event_seats(uuid, text, text, text, text, integer, text, text, numeric, text)
  from public, anon, authenticated;

grant execute on function public.reserve_event_seats(uuid, text, text, text, text, integer, text, text, numeric, text)
  to service_role;

alter function public.reserve_event_seats(uuid, text, text, text, text, integer, text, text, numeric, text)
  set search_path = public, pg_temp;
