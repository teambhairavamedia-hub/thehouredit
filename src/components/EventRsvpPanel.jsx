'use client';

import { useState } from 'react';
import { openWhatsApp } from '@/lib/whatsapp';
import { getMaxSelectableSeats } from '@/lib/reservation-validation';

/* Same rule the payment routes apply, so the two cannot disagree about what a
   valid address is. */
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export default function EventRsvpPanel({ event, user }) {
  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [phone, setPhone] = useState('');
  const [seats, setSeats] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [confirmed, setConfirmed] = useState(null);

  const maxSeats = getMaxSelectableSeats(event.seats_left, 10);
  const effectiveSeats = maxSeats > 0 ? Math.min(seats, maxSeats) : 1;
  const seatOptions = Array.from({ length: maxSeats }, (_, i) => i + 1);
  const isSoldOut = event.seats_left !== null && maxSeats <= 0;
  const isExpired = Boolean(event.is_expired);
  const unitPrice = Number(event.price) || 0;
  const isPaidEvent = unitPrice > 0;
  const totalAmount = unitPrice * effectiveSeats;

  const seatSelect = (
    <select
      id="rsvpSeats"
      className="minimal-input"
      value={effectiveSeats}
      onChange={(e) => setSeats(parseInt(e.target.value, 10))}
      style={{ backgroundColor: 'transparent' }}
    >
      {seatOptions.map((n) => (
        <option key={n} value={n}>
          {n} {n === 1 ? 'seat' : 'seats'}
        </option>
      ))}
    </select>
  );

  async function handleFreeReservation() {
    const res = await fetch('/api/events/reserve', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        eventId: event.id,
        slug: event.slug,
        name,
        email,
        phone,
        seats: effectiveSeats,
      }),
    });

    const data = await res.json();
    if (!res.ok || !data.ok) {
      throw new Error(data.error || 'Could not complete reservation.');
    }

    setConfirmed({
      ...data,
      isPaid: false,
      amountPaid: 0,
    });
  }

  /* Online payment is on hold: a paid experience is booked over WhatsApp and
     settled with the team directly, so nothing is charged on the site. The
     message carries the event and seat count; WhatsApp identifies the guest. */
  function handleWhatsAppBooking() {
    const lines = [
      `Hi The Hour Edit, I would like to book ${event.title}`
        + (event.time_label ? ` (${event.time_label}).` : '.'),
    ];
    lines.push('', `Seats: ${effectiveSeats}`, `Total: ₹${totalAmount} (₹${unitPrice} per seat)`);
    if (name.trim()) lines.push(`Name: ${name.trim()}`);
    openWhatsApp(lines.join('\n'));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (isSoldOut || isExpired) return;

    /* Paid: hand off to WhatsApp. Opened synchronously, inside the submit, so
       popup blockers let it through. Name is optional here. */
    if (isPaidEvent) {
      setError('');
      handleWhatsAppBooking();
      return;
    }

    /* The form carries noValidate so the browser's own bubbles stay out of the
       way, which means nothing stops an empty or malformed email from being
       sent. Checking the same two rules the server checks keeps that answer
       instant and local, rather than a round trip that comes back as a red
       banner over a button mid-submit. */
    if (!name.trim() || !EMAIL_REGEX.test(email.trim())) {
      setError('Please enter your name and a valid email address.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      await handleFreeReservation();
    } catch (err) {
      setError(err.message || 'An unexpected error occurred.');
    } finally {
      setLoading(false);
    }
  }

  if (confirmed) {
    return (
      <div className="plan-frame" style={{ aspectRatio: 'auto', padding: 'var(--space-xl)', textAlign: 'left', display: 'block' }}>
        <span className="editorial-label" style={{ color: 'var(--accent-brand)' }}>
          Spot Reserved
        </span>
        <h3 className="editorial-heading mt-sm" style={{ fontSize: 'var(--text-xl)' }}>
          You&apos;re attending {event.title}.
        </h3>
        <p className="text-secondary mt-sm text-sm">
          We&apos;ve reserved {effectiveSeats} {effectiveSeats === 1 ? 'spot' : 'spots'} under <strong>{email}</strong> for {event.time_label}.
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
      <span className="editorial-label">
        {isExpired ? 'Experience Concluded' : isPaidEvent ? 'Book Tickets' : 'Reserve your spot'}
      </span>
      <h3 className="editorial-heading mt-sm" style={{ fontSize: 'var(--text-xl)' }}>
        {event.title}
      </h3>

      <p className="text-secondary mt-xs text-sm">
        {isExpired ? (
          <span style={{ color: 'var(--accent-brand)' }}>Concluded</span>
        ) : isPaidEvent ? (
          <strong>₹{unitPrice} per seat</strong>
        ) : (
          (event.price_note || 'Free Spot')
        )}{' '}
        &bull; {isExpired ? 'Not open for bookings' : event.seats_left !== null ? (isSoldOut ? 'Sold out' : `${event.seats_left} seats remaining`) : 'Open capacity'}
      </p>

      {isExpired ? (
        <div className="mt-lg">
          <p className="contact-note">
            This experience has concluded and is no longer accepting reservations. Browse our calendar to find upcoming sessions.
          </p>
          <a href="/whats-happening" className="btn btn-outline mt-md" style={{ width: '100%', textAlign: 'center' }}>
            Browse Upcoming Experiences &rarr;
          </a>
        </div>
      ) : isSoldOut ? (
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
          {isPaidEvent ? (
            /* A paid booking continues on WhatsApp, which already tells us who
               is writing, so only name and seats are asked - side by side. */
            <div className="form-row">
              <div className="form-group flex-1">
                <label className="field-label" htmlFor="rsvpName">
                  Name <span className="field-optional">optional</span>
                </label>
                <input
                  type="text"
                  id="rsvpName"
                  className="minimal-input"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your name"
                  autoComplete="name"
                />
              </div>
              <div className="form-group flex-1">
                <label className="field-label" htmlFor="rsvpSeats">Seats</label>
                {seatSelect}
              </div>
            </div>
          ) : (
            <>
              <div className="form-group">
                <label className="field-label" htmlFor="rsvpName">Name</label>
                <input
                  type="text"
                  id="rsvpName"
                  className="minimal-input"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your name"
                  autoComplete="name"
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
                  autoComplete="email"
                  required
                />
              </div>

              <div className="form-group mt-md">
                <label className="field-label" htmlFor="rsvpPhone">
                  Phone <span className="field-optional">optional</span>
                </label>
                <input
                  type="tel"
                  id="rsvpPhone"
                  className="minimal-input"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+91"
                  autoComplete="tel"
                />
              </div>

              <div className="form-group mt-md">
                <label className="field-label" htmlFor="rsvpSeats">Number of seats</label>
                {seatSelect}
              </div>
            </>
          )}

          {isPaidEvent ? (
            <div
              className="mt-md"
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                padding: '0.75rem 1rem',
                background: 'rgba(255, 255, 255, 0.02)',
                border: '1px solid var(--border-light)',
                borderRadius: '4px',
                fontSize: '0.9rem',
              }}
            >
              <span className="text-secondary">Total ({effectiveSeats} {effectiveSeats === 1 ? 'seat' : 'seats'}):</span>
              <strong style={{ fontSize: '1.1rem', color: 'var(--accent-brand)' }}>₹{totalAmount}</strong>
            </div>
          ) : null}

          {error ? (
            <p className="field-error mt-md" style={{ display: 'block' }} role="alert">
              {error}
            </p>
          ) : null}

          <div className="mt-xl">
            <button
              type="submit"
              className="btn btn-primary"
              style={{ width: '100%', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '0.5rem' }}
              disabled={loading}
            >
              {loading ? (
                <span>Processing...</span>
              ) : isPaidEvent ? (
                <>
                  <span>Book on WhatsApp</span>
                  <span>&rarr;</span>
                </>
              ) : (
                <>
                  <span>Confirm Spot</span>
                  <span>&rarr;</span>
                </>
              )}
            </button>
          </div>

          {isPaidEvent ? (
            <p className="text-muted text-2xs text-center mt-sm">
              Opens WhatsApp with your booking typed out. No online payment - we confirm and settle with you directly.
            </p>
          ) : null}
        </form>
      )}
    </div>
  );
}
