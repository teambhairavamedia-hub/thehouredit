-- ============================================================================
-- The Hour Edit — event image storage
--
-- Admins were pasting third-party links into events.image_url. Most of them are
-- not image files at all: a Google Drive or Dropbox "share" URL serves an HTML
-- viewer page, so the <img> on the calendar renders as a broken alt string. The
-- ones that do work are outside our control and can vanish or start rate
-- limiting without notice.
--
-- Event images now live in a bucket we own.
-- ============================================================================

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'event-images',
  'event-images',
  true,
  5242880, -- 5 MB
  array['image/jpeg', 'image/png', 'image/webp', 'image/avif']
)
on conflict (id) do update
  set public             = excluded.public,
      file_size_limit    = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

-- The bucket is public on purpose: these images are rendered to anonymous
-- visitors on /whats-happening and /events/[slug], and a signed URL would
-- expire underneath a published event.
--
-- Public only ever means readable. storage.objects keeps RLS on with no policy
-- granted to anon or authenticated, so nothing in the browser can write here or
-- overwrite an existing image — uploads go through /api/admin/events/image,
-- which checks the ADMIN_EMAILS allowlist and then writes with the service role
-- key (service_role bypasses RLS, so it needs no policy of its own).
