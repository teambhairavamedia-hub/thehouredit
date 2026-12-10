-- ============================================================================
-- The Hour Edit — event format: regular session or workshop
--
-- Dance and Wellness each run two kinds of listing: the regular class people
-- come back to week after week, and the one-off workshop. Our Calendar splits
-- those two categories by this column.
--
-- Defaults to 'regular', so every existing event reads as a regular session
-- until an admin marks it as a workshop. Categories other than Dance and
-- Wellness keep the default and the calendar ignores it for them.
-- ============================================================================

alter table public.events
  add column if not exists format text not null default 'regular';

do $$
begin
  if not exists (
    select 1 from pg_constraint where conname = 'events_format_check'
  ) then
    alter table public.events
      add constraint events_format_check check (format in ('regular', 'workshop'));
  end if;
end $$;

comment on column public.events.format is
  'regular | workshop. Splits Dance and Wellness on Our Calendar.';
