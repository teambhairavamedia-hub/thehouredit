-- ============================================================================
-- The Hour Edit — a second, upright crop for The Recommends
--
-- events.image_url is composed for the 16:9 frame on /events/[slug] and the
-- calendar rows. The Recommends rail is a narrow 3:4 column, so the same file
-- gets centre-cropped to a slice of itself there — a portrait shot loses the
-- subject's head, a landscape one loses both its sides.
--
-- Nullable on purpose: with nothing set the rail falls back to image_url, which
-- is what every existing event does today, so this changes nothing until an
-- upright crop is actually uploaded.
-- ============================================================================

alter table public.events
  add column if not exists portrait_image_url text;

comment on column public.events.portrait_image_url is
  'Upright 3:4 crop used by The Recommends rail. Falls back to image_url when null.';
