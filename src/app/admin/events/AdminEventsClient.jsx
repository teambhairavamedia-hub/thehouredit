'use client';

import { useState } from 'react';

import { isEventExpired } from '@/lib/dates';

export default function AdminEventsClient({ initialEvents }) {
  const [events, setEvents] = useState(initialEvents);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const [form, setForm] = useState({
    title: '',
    slug: '',
    category: 'wellness',
    category_label: 'Wellness',
    starts_at: '',
    time_label: '08:00',
    duration_minutes: 60,
    summary: '',
    description: '',
    image_url: 'https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?auto=format&fit=crop&w=800&q=80',
    badge: 'Limited Seats',
    seats_total: 15,
    price: 0,
    price_note: 'Free Spot',
    status: 'published',
  });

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
    }));
  }

  function handleTitleChange(title) {
    const slug = title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)+/g, '');

    setForm((prev) => ({ ...prev, title, slug }));
  }

  async function handleCreateEvent(e) {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const res = await fetch('/api/admin/events', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });

      const data = await res.json();
      if (!res.ok || !data.ok) {
        throw new Error(data.error || 'Failed to create event.');
      }

      setEvents([data.event, ...events]);
      setShowForm(false);
      setForm({
        title: '',
        slug: '',
        category: 'wellness',
        category_label: 'Wellness',
        starts_at: '',
        time_label: '08:00',
        duration_minutes: 60,
        summary: '',
        description: '',
        image_url: 'https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?auto=format&fit=crop&w=800&q=80',
        badge: 'Limited Seats',
        seats_total: 15,
        price: 0,
        price_note: 'Free RSVP',
        status: 'published',
      });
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
      const data = await res.json();
      if (!res.ok || !data.ok) throw new Error(data.error || 'Could not update status.');
      setEvents(events.map((e) => (e.id === eventItem.id ? { ...e, status: nextStatus } : e)));
    } catch (err) {
      setError(err.message || 'Could not update status.');
    }
  }

  async function handleDelete(eventId) {
    if (!confirm('Are you sure you want to delete this event?')) return;
    setError('');
    try {
      const res = await fetch(`/api/admin/events?id=${eventId}`, { method: 'DELETE' });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.ok) throw new Error(data.error || 'Could not delete the event.');
      setEvents(events.filter((e) => e.id !== eventId));
    } catch (err) {
      setError(err.message || 'Could not delete the event.');
    }
  }

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-lg)' }}>
        <span className="editorial-label">{events.length} Events Total</span>
        <button
          type="button"
          className="btn btn-primary"
          onClick={() => setShowForm(!showForm)}
        >
          {showForm ? 'Cancel' : '+ Create New Event'}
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
            Create New Event
          </h3>

          <form onSubmit={handleCreateEvent}>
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
              </div>

              <div className="col-span-4">
                <div className="admin-form-group">
                  <label className="admin-form-label">Date &amp; Time</label>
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
                  <label className="admin-form-label">Display Time (e.g. 08:00)</label>
                  <input
                    type="text"
                    className="admin-input"
                    value={form.time_label}
                    onChange={(e) => setForm({ ...form, time_label: e.target.value })}
                    required
                  />
                </div>
              </div>

              <div className="col-span-4">
                <div className="admin-form-group">
                  <label className="admin-form-label">Total Seats (Capacity)</label>
                  <input
                    type="number"
                    className="admin-input"
                    value={form.seats_total}
                    onChange={(e) => setForm({ ...form, seats_total: parseInt(e.target.value, 10) })}
                  />
                </div>
              </div>

              <div className="col-span-4">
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

              <div className="col-span-4">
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

              <div className="col-span-4">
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

            <div className="mt-lg">
              <button type="submit" className="btn btn-primary" disabled={loading}>
                {loading ? 'Publishing...' : 'Publish Event \u2192'}
              </button>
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
                  </td>
                  <td>
                    {ev.starts_at ? new Date(ev.starts_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }) : 'Upcoming'}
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
                      <button
                        type="button"
                        className="btn btn-outline"
                        style={{ fontSize: '0.65rem', padding: '0.2rem 0.4rem', color: 'red' }}
                        onClick={() => handleDelete(ev.id)}
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="6" className="text-center text-muted" style={{ padding: '2rem' }}>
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
