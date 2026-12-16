'use client';

import { useState } from 'react';

import { formatEventShortDateIST, isEventExpired, toPuneInputValue } from '@/lib/dates';

/* `starts_at` is the machine truth — sorting, expiry, reservations all read it.
   `time_label` is only ever the string a visitor reads. Typing them into two
   separate boxes let them drift, so a 1:00 PM event could advertise "08:00" on
   the calendar. Both the label and duration_minutes are derived from the start
   and end pickers now, which means they cannot disagree. */
function formatClock(hhmm) {
  const [h, m] = String(hhmm).split(':').map(Number);
  if (Number.isNaN(h) || Number.isNaN(m)) return '';
  const suffix = h >= 12 ? 'PM' : 'AM';
  const hour12 = h % 12 === 0 ? 12 : h % 12;
  return `${hour12}:${String(m).padStart(2, '0')} ${suffix}`;
}

function deriveSchedule(startsAt, endTime) {
  const startClock = String(startsAt).slice(11, 16);
  const startLabel = formatClock(startClock);
  if (!startLabel) return { time_label: '', duration_minutes: 60 };
  const endLabel = formatClock(endTime);
  if (!endLabel) return { time_label: startLabel, duration_minutes: 60 };

  const [sh, sm] = startClock.split(':').map(Number);
  const [eh, em] = String(endTime).split(':').map(Number);
  let minutes = eh * 60 + em - (sh * 60 + sm);
  /* An end earlier than the start is a session running past midnight, not a
     typo to reject — the late slots do exactly this. */
  if (minutes <= 0) minutes += 24 * 60;

  return { time_label: `${startLabel} – ${endLabel}`, duration_minutes: minutes };
}

/* The table stores a start and a length; the form asks for a start and an end.
   This is deriveSchedule run backwards, so an event loaded for editing shows the
   same end time the admin originally typed. */
function endTimeFromDuration(startsAtInput, durationMinutes) {
  const startClock = String(startsAtInput).slice(11, 16);
  const [sh, sm] = startClock.split(':').map(Number);
  if (Number.isNaN(sh) || Number.isNaN(sm)) return '';

  const total = (sh * 60 + sm + (Number(durationMinutes) || 60)) % (24 * 60);
  return `${String(Math.floor(total / 60)).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`;
}

/* Categories that Our Calendar splits into Regular / Workshop. Any other
   category is always saved as 'regular' and shows no format choice. */
const FORMAT_CATEGORIES = ['dance', 'wellness'];

const EMPTY_FORM = {
  title: '',
  slug: '',
  category: 'wellness',
  category_label: 'Wellness',
  format: 'regular',
  starts_at: '',
  end_time: '',
  summary: '',
  description: '',
  image_url: '',
  portrait_image_url: '',
  badge: 'Limited Seats',
  seats_total: 15,
  price: 0,
  price_note: 'Free Spot',
  status: 'published',
};

/* What the bucket and the upload route will actually take. */
const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/avif'];

/* The picker deliberately offers more than that. Listing only the four in
   `accept` means the file dialog hides everything else, so choosing a HEIC off a
   phone or a GIF simply does nothing: no file selected, no change event, no
   error — the field looks broken. Show every image and explain the ones we
   cannot take. */
const ACCEPT_TYPES = 'image/*';

const MAX_UPLOAD_BYTES = 5 * 1024 * 1024;

/* Both crops need the same picker, hint and preview. One component so the
   second one cannot quietly fall behind the first. */
function ImageField({ label, hint, value, busy, failed, problem, onFile, onClear, onLoad, onError }) {
  return (
    <div className="admin-form-group">
      <label className="admin-form-label">{label}</label>

      <input
        type="file"
        className="admin-input"
        accept={ACCEPT_TYPES}
        disabled={busy}
        onChange={(e) => {
          onFile(e.target.files?.[0]);
          /* Clearing it lets the same file be re-picked after a failed upload,
             which the browser otherwise ignores. */
          e.target.value = '';
        }}
      />
      <p className="text-2xs text-muted" style={{ marginTop: '0.35rem' }}>
        {busy ? 'Uploading…' : hint}
      </p>

      {/* Beside the input that caused it. The page-level banner sits above the
          whole form, which on this page is a long scroll away from the field a
          failed upload belongs to — the picker just looked inert. */}
      {problem ? (
        <p className="field-error" style={{ display: 'block', marginTop: '0.35rem' }} role="alert">
          {problem}
        </p>
      ) : null}

      {value ? (
        <div className="admin-image-preview">
          {/* A stored image can still fail: rows created before uploads existed
              hold links to other people's servers, and this is the only place
              that shows up before a visitor sees it. */}
          {failed ? (
            <p className="field-error" style={{ display: 'block', margin: 0 }}>
              This image is not loading. Pick a file to replace it.
            </p>
          ) : (
            <img src={value} alt="" onLoad={onLoad} onError={onError} />
          )}

          <button
            type="button"
            className="btn btn-outline"
            style={{ fontSize: '0.65rem', padding: '0.2rem 0.4rem' }}
            onClick={onClear}
          >
            Remove
          </button>
        </div>
      ) : null}
    </div>
  );
}

export default function AdminEventsClient({ initialEvents }) {
  const [events, setEvents] = useState(initialEvents);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [uploadingField, setUploadingField] = useState(null);
  const [previewFailed, setPreviewFailed] = useState({});
  const [uploadErrors, setUploadErrors] = useState({});

  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);

  function handleCategoryChange(cat) {
    const labels = {
      wellness: 'Wellness',
      dance: 'Dance',
      experiences: 'Experience',
      events: 'Event',
    };
    setForm((prev) => ({
      ...prev,
      category: cat,
      category_label: labels[cat] || 'Event',
      format: FORMAT_CATEGORIES.includes(cat) ? prev.format : 'regular',
    }));
  }

  function handleTitleChange(title) {
    /* Only while creating. The slug is the public URL of an event that may
       already be shared and booked against, so retitling a live listing must
       not silently move it and 404 everyone holding the old link. It stays
       editable by hand for the times that is genuinely wanted. */
    if (editingId) {
      setForm((prev) => ({ ...prev, title }));
      return;
    }

    const slug = title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)+/g, '');

    setForm((prev) => ({ ...prev, title, slug }));
  }

  function closeForm() {
    setShowForm(false);
    setEditingId(null);
    setPreviewFailed({});
    setUploadErrors({});
    setForm(EMPTY_FORM);
  }

  /* One form serves both jobs. Editing loads the row back into the same fields
     rather than standing up a second form that would drift out of step with the
     create one every time a column is added. */
  function startEdit(eventItem) {
    const startsAt = toPuneInputValue(eventItem.starts_at);

    setForm({
      title: eventItem.title || '',
      slug: eventItem.slug || '',
      category: eventItem.category || 'wellness',
      category_label: eventItem.category_label || '',
      format: eventItem.format || 'regular',
      starts_at: startsAt,
      end_time: endTimeFromDuration(startsAt, eventItem.duration_minutes),
      summary: eventItem.summary || '',
      description: eventItem.description || '',
      image_url: eventItem.image_url || '',
      portrait_image_url: eventItem.portrait_image_url || '',
      badge: eventItem.badge || '',
      seats_total: eventItem.seats_total ?? '',
      price: Number(eventItem.price) || 0,
      price_note: eventItem.price_note || '',
      status: eventItem.status || 'published',
    });

    setEditingId(eventItem.id);
    setPreviewFailed({});
    setUploadErrors({});
    setError('');
    setShowForm(true);
  }

  /* The file goes straight to our own Supabase bucket and the form keeps only
     the URL that comes back, so image_url is always something we serve. */
  async function handleImageUpload(file, field) {
    if (!file) return;

    const reject = (message) => setUploadErrors((prev) => ({ ...prev, [field]: message }));

    /* Checked here as well as on the server so the answer is immediate and
       names the file the admin actually picked. */
    if (!ALLOWED_TYPES.includes(file.type)) {
      const kind = file.type || file.name.split('.').pop()?.toUpperCase() || 'that file';
      reject(
        `${kind} cannot be used on the web. Save it as JPG, PNG or WebP first — ` +
          'a phone photo is usually HEIC and needs exporting.',
      );
      return;
    }

    if (file.size > MAX_UPLOAD_BYTES) {
      reject(
        `That image is ${(file.size / 1024 / 1024).toFixed(1)} MB and the limit is 5 MB. ` +
          'Resize it to about 2000px on its long edge and it will land well under.',
      );
      return;
    }

    setUploadingField(field);
    reject('');
    try {
      const body = new FormData();
      body.append('file', file);

      const res = await fetch('/api/admin/events/image', { method: 'POST', body });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.ok) throw new Error(data.error || `Upload failed (${res.status}).`);

      setPreviewFailed((prev) => ({ ...prev, [field]: false }));
      setForm((prev) => ({ ...prev, [field]: data.url }));
    } catch (err) {
      /* A network fault reaches here with TypeError's unhelpful text, so it is
         worth saying which half of the exchange gave up. */
      const message =
        err instanceof TypeError
          ? 'The upload could not reach the server. Check the dev server is running and try again.'
          : err.message || 'Could not upload the image.';
      setUploadErrors((prev) => ({ ...prev, [field]: message }));
    } finally {
      setUploadingField(null);
    }
  }

  function clearImage(field) {
    setPreviewFailed((prev) => ({ ...prev, [field]: false }));
    setUploadErrors((prev) => ({ ...prev, [field]: '' }));
    setForm((prev) => ({ ...prev, [field]: '' }));
  }

  function imageStateFor(field) {
    return {
      value: form[field],
      failed: Boolean(previewFailed[field]),
      busy: uploadingField === field,
      problem: uploadErrors[field] || '',
    };
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const { end_time, ...fields } = form;
      const payload = { ...fields, ...deriveSchedule(form.starts_at, end_time) };

      const res = await fetch('/api/admin/events', {
        method: editingId ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(editingId ? { ...payload, id: editingId } : payload),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.ok) {
        throw new Error(data.error || (editingId ? 'Failed to save changes.' : 'Failed to create event.'));
      }

      if (editingId) {
        /* The row carries seats_taken and reservations_paid, which the events
           table never returns — keep the counts the page loaded with. */
        setEvents(events.map((ev) => (ev.id === editingId ? { ...ev, ...data.event } : ev)));
        closeForm();
        return;
      }

      setEvents([
        {
          ...data.event,
          seats_taken: 0,
          reservations_active: 0,
          reservations_paid: 0,
        },
        ...events,
      ]);
      closeForm();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  /* fetch only rejects on a network fault, so a 403 or 500 skipped both the
     success branch and the catch — the button appeared to do nothing at all.
     Every failure now lands in the error banner the form already renders. */
  async function handleToggleStatus(eventItem) {
    const nextStatus = eventItem.status === 'published' ? 'draft' : 'published';
    setError('');
    try {
      const res = await fetch('/api/admin/events', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: eventItem.id, status: nextStatus }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.ok) throw new Error(data.error || `Could not update status (${res.status}).`);
      setEvents(events.map((e) => (e.id === eventItem.id ? { ...e, status: nextStatus } : e)));
    } catch (err) {
      setError(err.message || 'Could not update status.');
    }
  }

  /* Cancelling is what an admin usually means by "take this down": the event
     leaves the public calendar and every reservation, receipt and payment
     record stays where it is. Deleting cascades those rows away. */
  async function handleCancelEvent(eventItem) {
    if (
      !confirm(
        `Cancel "${eventItem.title}"? It comes off the calendar and stops taking bookings. ` +
          `Existing reservations and their receipts are kept, and anyone already booked will need to be contacted and refunded separately.`,
      )
    ) {
      return;
    }

    setError('');
    try {
      const res = await fetch('/api/admin/events', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: eventItem.id, status: 'cancelled' }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.ok) throw new Error(data.error || `Could not cancel the event (${res.status}).`);
      setEvents(events.map((e) => (e.id === eventItem.id ? { ...e, status: 'cancelled' } : e)));
    } catch (err) {
      setError(err.message || 'Could not cancel the event.');
    }
  }

  /* The route is the authority on whether a delete is allowed: it re-counts the
     reservations itself and refuses outright when any of them were paid. The
     counts in this table came from the last page load, so they are used to
     shape the wording, never to decide — a 409 carrying `confirmable` means
     free RSVPs only, and the admin is asked once more before it goes through
     with force=1. */
  async function handleDelete(eventItem) {
    if (eventItem.reservations_paid > 0) {
      setError(
        `"${eventItem.title}" has ${eventItem.reservations_paid} paid ${
          eventItem.reservations_paid === 1 ? 'reservation' : 'reservations'
        } with receipts issued against them. Cancel the event instead — deleting it would erase those payment records.`,
      );
      return;
    }

    if (!confirm(`Delete "${eventItem.title}"? This cannot be undone.`)) return;

    setError('');
    try {
      const attempt = (force) =>
        fetch(`/api/admin/events?id=${eventItem.id}${force ? '&force=1' : ''}`, {
          method: 'DELETE',
        });

      let res = await attempt(false);
      let data = await res.json().catch(() => ({}));

      if (res.status === 409 && data.confirmable) {
        const held = data.reservations || 0;
        const proceed = confirm(
          `${held} free ${held === 1 ? 'RSVP is' : 'RSVPs are'} held against "${eventItem.title}". ` +
            `Delete the event and ${held === 1 ? 'that RSVP' : 'those RSVPs'} anyway?`,
        );
        if (!proceed) return;

        res = await attempt(true);
        data = await res.json().catch(() => ({}));
      }

      if (!res.ok || !data.ok) throw new Error(data.error || 'Could not delete the event.');
      setEvents(events.filter((e) => e.id !== eventItem.id));
    } catch (err) {
      setError(err.message || 'Could not delete the event.');
    }
  }

  const schedule = deriveSchedule(form.starts_at, form.end_time);
  const landscape = imageStateFor('image_url');
  const portrait = imageStateFor('portrait_image_url');
  const uploading = Boolean(uploadingField);


  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-lg)' }}>
        <span className="editorial-label">{events.length} Events Total</span>
        <button
          type="button"
          className="btn btn-primary"
          onClick={() => {
            setError('');
            if (showForm) closeForm();
            else setShowForm(true);
          }}
        >
          {showForm ? 'Close' : '+ Create New Event'}
        </button>
      </div>

      {/* Outside the create form: publish/delete failures happen with the form
          closed, and a banner nested inside it would never be seen. */}
      {error ? (
        <p className="field-error" style={{ display: 'block', marginBottom: 'var(--space-md)' }} role="alert">
          {error}
        </p>
      ) : null}

      {showForm ? (
        <div className="plan-frame mb-2xl" style={{ aspectRatio: 'auto', padding: 'var(--space-xl)', display: 'block', textAlign: 'left' }}>
          <h3 className="editorial-heading" style={{ fontSize: 'var(--text-xl)', marginBottom: 'var(--space-lg)' }}>
            {editingId ? 'Edit Event' : 'Create New Event'}
          </h3>

          <form onSubmit={handleSubmit}>
            <div className="grid-12" style={{ gap: 'var(--space-md)' }}>
              <div className="col-span-6">
                <div className="admin-form-group">
                  <label className="admin-form-label">Event Title</label>
                  <input
                    type="text"
                    className="admin-input"
                    value={form.title}
                    onChange={(e) => handleTitleChange(e.target.value)}
                    placeholder="e.g. Morning Movement"
                    required
                  />
                </div>
              </div>

              <div className="col-span-6">
                <div className="admin-form-group">
                  <label className="admin-form-label">URL Slug</label>
                  <input
                    type="text"
                    className="admin-input"
                    value={form.slug}
                    onChange={(e) => setForm({ ...form, slug: e.target.value })}
                    placeholder="e.g. morning-movement"
                    required
                  />
                </div>
              </div>

              <div className="col-span-4">
                <div className="admin-form-group">
                  <label className="admin-form-label">Category</label>
                  <select
                    className="admin-select"
                    value={form.category}
                    onChange={(e) => handleCategoryChange(e.target.value)}
                  >
                    <option value="wellness">Wellness</option>
                    <option value="dance">Dance</option>
                    <option value="experiences">Experiences</option>
                    <option value="events">Events</option>
                  </select>
                </div>
                {FORMAT_CATEGORIES.includes(form.category) && (
                  <div className="admin-form-group">
                    <label className="admin-form-label">Format</label>
                    <select
                      className="admin-select"
                      value={form.format}
                      onChange={(e) => setForm({ ...form, format: e.target.value })}
                    >
                      <option value="regular">Regular</option>
                      <option value="workshop">Workshop</option>
                    </select>
                  </div>
                )}
              </div>

              <div className="col-span-4">
                <div className="admin-form-group">
                  <label className="admin-form-label">Starts (Date &amp; Time)</label>
                  <input
                    type="datetime-local"
                    className="admin-input"
                    value={form.starts_at}
                    onChange={(e) => setForm({ ...form, starts_at: e.target.value })}
                    required
                  />
                </div>
              </div>

              <div className="col-span-4">
                <div className="admin-form-group">
                  <label className="admin-form-label">Ends (Time)</label>
                  <input
                    type="time"
                    className="admin-input"
                    value={form.end_time}
                    onChange={(e) => setForm({ ...form, end_time: e.target.value })}
                    required
                  />
                  {/* Two sessions can share a day, so the end time is what tells a
                      visitor which slot they are actually booking. */}
                  <p className="text-2xs text-muted" style={{ marginTop: '0.35rem' }}>
                    {schedule.time_label
                      ? `Shown as “${schedule.time_label}” · ${schedule.duration_minutes} mins`
                      : 'Guests see the start–end range on the calendar.'}
                  </p>
                </div>
              </div>

              <div className="col-span-3">
                <div className="admin-form-group">
                  <label className="admin-form-label">Total Seats (Capacity)</label>
                  <input
                    type="number"
                    className="admin-input"
                    value={form.seats_total}
                    onChange={(e) =>
                      setForm({
                        /* Empty stays empty rather than becoming NaN, which React
                           renders into the box as the literal text "NaN". The route
                           reads a blank as unlimited seating. */
                        ...form,
                        seats_total: e.target.value === '' ? '' : parseInt(e.target.value, 10),
                      })
                    }
                  />
                </div>
              </div>

              <div className="col-span-3">
                <div className="admin-form-group">
                  <label className="admin-form-label">Badge Label</label>
                  <input
                    type="text"
                    className="admin-input"
                    value={form.badge}
                    onChange={(e) => setForm({ ...form, badge: e.target.value })}
                  />
                </div>
              </div>

              <div className="col-span-3">
                <div className="admin-form-group">
                  <label className="admin-form-label">Price (₹ INR, 0 = Free)</label>
                  <input
                    type="number"
                    min="0"
                    step="1"
                    className="admin-input"
                    value={form.price}
                    onChange={(e) => {
                      const val = Math.max(0, parseFloat(e.target.value) || 0);
                      setForm({
                        ...form,
                        price: val,
                        price_note: val > 0 ? `₹${val}` : 'Free Spot',
                      });
                    }}
                  />
                </div>
              </div>

              <div className="col-span-3">
                <div className="admin-form-group">
                  <label className="admin-form-label">Price Label / Note</label>
                  <input
                    type="text"
                    className="admin-input"
                    value={form.price_note}
                    onChange={(e) => setForm({ ...form, price_note: e.target.value })}
                  />
                </div>
              </div>

              <div className="col-span-12 admin-image-row">
                <ImageField
                  label="Event Image"
                  hint="Used on the event page and the calendar, shown whole whatever its shape. JPG, PNG, WebP or AVIF · up to 5 MB."
                  {...landscape}
                  onFile={(file) => handleImageUpload(file, 'image_url')}
                  onClear={() => clearImage('image_url')}
                  onLoad={() => setPreviewFailed((prev) => ({ ...prev, image_url: false }))}
                  onError={() => setPreviewFailed((prev) => ({ ...prev, image_url: true }))}
                />

                <ImageField
                  label="Recommends Image (upright)"
                  hint="Optional. The Recommends rail is a narrow upright column, so an upright file fills it best. Leave blank to reuse the event image."
                  {...portrait}
                  onFile={(file) => handleImageUpload(file, 'portrait_image_url')}
                  onClear={() => clearImage('portrait_image_url')}
                  onLoad={() => setPreviewFailed((prev) => ({ ...prev, portrait_image_url: false }))}
                  onError={() => setPreviewFailed((prev) => ({ ...prev, portrait_image_url: true }))}
                />
              </div>

              <div className="col-span-12">
                <div className="admin-form-group">
                  <label className="admin-form-label">Summary</label>
                  <input
                    type="text"
                    className="admin-input"
                    value={form.summary}
                    onChange={(e) => setForm({ ...form, summary: e.target.value })}
                    placeholder="Short one-sentence overview"
                  />
                </div>
              </div>

              <div className="col-span-12">
                <div className="admin-form-group">
                  <label className="admin-form-label">Full Description</label>
                  <textarea
                    className="admin-textarea"
                    rows={3}
                    value={form.description}
                    onChange={(e) => setForm({ ...form, description: e.target.value })}
                  />
                </div>
              </div>
            </div>

            <div className="mt-lg" style={{ display: 'flex', gap: 'var(--space-sm)', alignItems: 'center' }}>
              <button
                type="submit"
                className="btn btn-primary"
                disabled={loading || uploading}
              >
                {loading
                  ? 'Saving\u2026'
                  : editingId
                    ? 'Save Changes \u2192'
                    : 'Publish Event \u2192'}
              </button>
              {editingId ? (
                <button type="button" className="btn btn-outline" onClick={closeForm}>
                  Discard
                </button>
              ) : null}
            </div>
          </form>
        </div>
      ) : null}

      <div className="admin-table-wrap">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Title &amp; Slug</th>
              <th>Category</th>
              <th>Date &amp; Time</th>
              <th>Price</th>
              <th>Seats Booked</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {events.length > 0 ? (
              events.map((ev) => (
                <tr key={ev.id}>
                  <td>
                    <strong>{ev.title}</strong>
                    <div className="text-xs text-muted">/events/{ev.slug}</div>
                  </td>
                  <td>
                    <span className="editorial-label">{ev.category_label || ev.category}</span>
                    {FORMAT_CATEGORIES.includes(ev.category) && (
                      <div className="text-xs text-muted">{ev.format === 'workshop' ? 'Workshop' : 'Regular'}</div>
                    )}
                  </td>
                  <td>
                    {formatEventShortDateIST(ev.starts_at, 'Upcoming')}
                    <div className="text-xs text-muted">{ev.time_label}</div>
                  </td>
                  <td>
                    {Number(ev.price) > 0 ? (
                      <strong style={{ color: 'var(--accent-brand)' }}>₹{ev.price}</strong>
                    ) : (
                      <span className="text-xs text-muted">{ev.price_note || 'Free RSVP'}</span>
                    )}
                  </td>
                  <td>
                    <strong>{ev.seats_taken || 0}</strong> / {ev.seats_total || '∞'}
                  </td>
                  <td>
                    <span className="editorial-label" style={{ color: ev.status === 'published' ? 'green' : 'var(--text-muted)' }}>
                      {ev.status}
                    </span>
                    {isEventExpired(ev.starts_at) ? (
                      <div className="text-2xs" style={{ color: 'var(--accent-brand)', marginTop: '2px', fontWeight: 600 }}>
                        Past Event
                      </div>
                    ) : null}
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: 'var(--space-xs)' }}>
                      <button
                        type="button"
                        className="btn btn-outline"
                        style={{ fontSize: '0.65rem', padding: '0.2rem 0.4rem' }}
                        onClick={() => startEdit(ev)}
                      >
                        Edit
                      </button>
                      <a href={`/admin/events/${ev.id}/reservations`} className="btn btn-outline" style={{ fontSize: '0.65rem', padding: '0.2rem 0.4rem' }}>
                        Attendees
                      </a>
                      <button
                        type="button"
                        className="btn btn-outline"
                        style={{ fontSize: '0.65rem', padding: '0.2rem 0.4rem' }}
                        onClick={() => handleToggleStatus(ev)}
                      >
                        {ev.status === 'published' ? 'Unpublish' : 'Publish'}
                      </button>
                      {ev.status !== 'cancelled' ? (
                        <button
                          type="button"
                          className="btn btn-outline"
                          style={{ fontSize: '0.65rem', padding: '0.2rem 0.4rem' }}
                          onClick={() => handleCancelEvent(ev)}
                        >
                          Cancel
                        </button>
                      ) : null}
                      <button
                        type="button"
                        className="btn btn-outline"
                        style={{
                          fontSize: '0.65rem',
                          padding: '0.2rem 0.4rem',
                          color: ev.reservations_paid > 0 ? 'var(--text-muted)' : 'var(--accent-brand)',
                          cursor: ev.reservations_paid > 0 ? 'not-allowed' : 'pointer',
                        }}
                        onClick={() => handleDelete(ev)}
                        title={
                          ev.reservations_paid > 0
                            ? 'This event has paid reservations with receipts issued. Cancel it instead.'
                            : 'Delete this event'
                        }
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="7" className="text-center text-muted" style={{ padding: '2rem' }}>
                  No events found. Click &quot;+ Create New Event&quot; to add one.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
