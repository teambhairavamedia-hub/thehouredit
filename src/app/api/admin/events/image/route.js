import { randomUUID } from 'node:crypto';

import { NextResponse } from 'next/server';
import { isAdmin } from '@/lib/auth';
import { getSupabaseServerClient } from '@/lib/supabase/server';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const BUCKET = 'event-images';

/* Mirrors allowed_mime_types on the bucket in 0010_event_images.sql. Checking
   here turns a rejected upload into a sentence the admin can act on rather than
   a raw storage error. */
const ALLOWED = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'image/avif': 'avif',
};

const MAX_BYTES = 5 * 1024 * 1024;

export async function POST(request) {
  if (!(await isAdmin())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
  }

  let file;
  try {
    const formData = await request.formData();
    file = formData.get('file');
  } catch {
    return NextResponse.json({ error: 'Expected a multipart form upload.' }, { status: 400 });
  }

  if (!file || typeof file.arrayBuffer !== 'function') {
    return NextResponse.json({ error: 'No file was attached.' }, { status: 422 });
  }

  const extension = ALLOWED[file.type];
  if (!extension) {
    return NextResponse.json(
      { error: 'Images must be JPG, PNG, WebP or AVIF.' },
      { status: 422 },
    );
  }

  if (file.size > MAX_BYTES) {
    return NextResponse.json(
      { error: `That image is ${(file.size / 1024 / 1024).toFixed(1)} MB. The limit is 5 MB.` },
      { status: 413 },
    );
  }

  const supabase = getSupabaseServerClient();
  if (!supabase) {
    return NextResponse.json({ error: 'Supabase server client unavailable.' }, { status: 503 });
  }

  /* A random name rather than the uploaded filename: two admins picking
     poster.jpg would otherwise collide, and upsert is off so the second would
     fail — or worse, silently replace a live event's image. */
  const path = `${randomUUID()}.${extension}`;

  const { error } = await supabase.storage
    .from(BUCKET)
    .upload(path, await file.arrayBuffer(), { contentType: file.type, upsert: false });

  if (error) {
    console.error('[admin/events/image] upload failed:', error.message);
    /* The bucket is created by migration, not on demand — a missing one means
       0010 has not been applied, which is worth saying plainly. */
    if (/bucket not found/i.test(error.message)) {
      return NextResponse.json(
        { error: 'The event-images bucket does not exist yet. Apply migration 0010_event_images.sql.' },
        { status: 503 },
      );
    }
    return NextResponse.json({ error: 'Could not upload the image.' }, { status: 500 });
  }

  const { data } = supabase.storage.from(BUCKET).getPublicUrl(path);

  return NextResponse.json({ ok: true, url: data.publicUrl }, { status: 201 });
}
