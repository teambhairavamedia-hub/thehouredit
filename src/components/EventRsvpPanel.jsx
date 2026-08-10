'use client';

import { useState } from 'react';

export default function EventRsvpPanel({ event, user }) {
  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [phone, setPhone] = useState('');
  const [seats, setSeats] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [confirmed, setConfirmed] = useState(null);

  const isSoldOut = event.seats_left !== null && event.seats_left <= 0;

  async function handleSubmit(e) {
    e.preventDefault();
    if (isSoldOut) return;

    setLoading(true);
    setError('');

    try {
      const res = await fetch('/api/events/reserve', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          eventId: event.id,
          slug: event.slug,
          name,
          email,
          phone,
          seats,
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.ok) {
        throw new Error(data.error || 'Could not complete reservation.');
      }

      setConfirmed(data);
    } catch (err) {
      setError(err.message || 'An unexpected error occurred.');
    } finally {
      setLoading(false);
    }
  }

  if (confirmed) {
    return (
      <div className="plan-frame" style={{ aspectRatio: 'auto', padding: 'var(--space-xl)', textAlign: 'left', display: 'block' }}>
        <span className="editorial-label" style={{ color: 'var(--accent-brand)' }}>✓ Spot Reserved</span>
        <h3 className="editorial-heading mt-sm" style={{ fontSize: 'var(--text-xl)' }}>You&apos;re attending {event.title}.</h3>
        <p className="text-secondary mt-sm text-sm">
          We&apos;ve reserved {seats} {seats === 1 ? 'spot' : 'spots'} under <strong>{email}</strong> for {event.time_label}.
        </p>

        <div className="mt-xl">
          <a href="/account" className="btn btn-primary" style={{ width: '100%', textAlign: 'center' }}>
            View in Your Account &rarr;
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="plan-frame" style={{ aspectRatio: 'auto', padding: 'var(--space-xl)', textAlign: 'left', display: 'block' }}>
      <span className="editorial-label">Reserve your spot</span>
      <h3 className="editorial-heading mt-sm" style={{ fontSize: 'var(--text-xl)' }}>
        {event.title}
      </h3>

      <p className="text-secondary mt-xs text-sm">
        {event.price_note || 'Free Spot'} &bull; {event.seats_left !== null ? (isSoldOut ? 'Sold out' : `${event.seats_left} seats remaining`) : 'Open capacity'}
      </p>

      {isSoldOut ? (
        <div className="mt-lg">
          <p className="contact-note">
            This experience is fully booked. Join After Hours to receive early invitations for upcoming sessions.
          </p>
          <a href="/#after-hours" className="btn btn-outline mt-md" style={{ width: '100%', textAlign: 'center' }}>
            Join After Hours &rarr;
          </a>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="mt-lg" noValidate>
          <div className="form-group">
            <label className="field-label" htmlFor="rsvpName">Name</label>
            <input
              type="text"
              id="rsvpName"
              className="minimal-input"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your name"
              required
            />
          </div>

          <div className="form-group mt-md">
            <label className="field-label" htmlFor="rsvpEmail">Email</label>
            <input
              type="email"
              id="rsvpEmail"
              className="minimal-input"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="hello@example.com"
              required
            />
          </div>

          <div className="form-group mt-md">
            <label className="field-label" htmlFor="rsvpPhone">Phone <span className="field-optional">optional</span></label>
            <input
              type="tel"
              id="rsvpPhone"
              className="minimal-input"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+91"
            />
          </div>

          <div className="form-group mt-md">
            <label className="field-label" htmlFor="rsvpSeats">Number of seats</label>
            <select
              id="rsvpSeats"
              className="minimal-input"
              value={seats}
              onChange={(e) => setSeats(parseInt(e.target.value, 10))}
              style={{ backgroundColor: 'transparent' }}
            >
              {[1, 2, 3, 4, 5].map((n) => (
                <option key={n} value={n}>
                  {n} {n === 1 ? 'seat' : 'seats'}
                </option>
              ))}
            </select>
          </div>

          {error ? (
            <p className="field-error mt-md" style={{ display: 'block' }} role="alert">
              {error}
            </p>
          ) : null}

          <div className="mt-xl">
            <button type="submit" className="btn btn-primary" style={{ width: '100%' }} disabled={loading}>
              {loading ? 'Reserving...' : 'Confirm Spot \u2192'}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
