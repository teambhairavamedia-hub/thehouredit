-- ============================================================================
-- The Hour Edit — lock down the reservation RPC, and fix indexes that the
-- application's actual queries could never use.
-- ============================================================================

-- ----------------------------------------------------------------------------
-- 1. reserve_event_seats was callable by anyone
--
-- Postgres grants EXECUTE on new functions to PUBLIC by default, so `anon` and
-- `authenticated` could both call this one — and `anon` is the key we ship to
-- every browser. Being SECURITY DEFINER, it then bypassed RLS and wrote to
-- event_reservations with whatever name, email, user_id and seat count the
-- caller passed, skipping every check the route handler performs. That let a
-- visitor forge reservations against another person's Clerk user id.
--
-- The only legitimate caller is the /api/events/reserve route handler, which
-- uses the service role key, so no client-facing role needs EXECUTE at all.
-- ----------------------------------------------------------------------------
revoke all on function public.reserve_event_seats(uuid, text, text, text, text, integer)
  from public, anon, authenticated;

grant execute on function public.reserve_event_seats(uuid, text, text, text, text, integer)
  to service_role;

-- ----------------------------------------------------------------------------
-- 2. Pin the search_path on the SECURITY DEFINER function
--
-- A SECURITY DEFINER function with a mutable search_path runs attacker-supplied
-- schemas ahead of public if anyone can create objects there. Pinning it is the
-- standard mitigation and clears Supabase's function_search_path_mutable lint.
-- ----------------------------------------------------------------------------
alter function public.reserve_event_seats(uuid, text, text, text, text, integer)
  set search_path = public, pg_temp;

-- ----------------------------------------------------------------------------
-- 3. Indexes that match the queries we actually run
--
-- event_reservations_email_idx is on lower(email), but every lookup filters
-- `email = $1` against an already-lowercased value, so the planner could never
-- use it — account page reads were sequential scans. Emails are stored
-- lowercased (the RPC lowers on insert, the route lowers before insert), so a
-- plain index is the one that matches.
--
-- booking_requests had no email index at all despite /account filtering on it.
-- ----------------------------------------------------------------------------
create index if not exists event_reservations_email_plain_idx
  on public.event_reservations (email);

create index if not exists booking_requests_email_idx
  on public.booking_requests (email);

-- ----------------------------------------------------------------------------
-- 4. Keep updated_at honest
--
-- Every table carries updated_at but only events and booking_requests were ever
-- given a new value, and only from application code. A trigger means the column
-- means something regardless of who writes the row.
-- ----------------------------------------------------------------------------
create or replace function public.touch_updated_at()
returns trigger
language plpgsql
set search_path = public, pg_temp
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

drop trigger if exists events_touch_updated_at on public.events;
create trigger events_touch_updated_at
  before update on public.events
  for each row execute function public.touch_updated_at();

drop trigger if exists event_reservations_touch_updated_at on public.event_reservations;
create trigger event_reservations_touch_updated_at
  before update on public.event_reservations
  for each row execute function public.touch_updated_at();

drop trigger if exists booking_requests_touch_updated_at on public.booking_requests;
create trigger booking_requests_touch_updated_at
  before update on public.booking_requests
  for each row execute function public.touch_updated_at();

drop trigger if exists profiles_touch_updated_at on public.profiles;
create trigger profiles_touch_updated_at
  before update on public.profiles
  for each row execute function public.touch_updated_at();
