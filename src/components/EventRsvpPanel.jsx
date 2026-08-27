'use client';

import { useState } from 'react';
import { loadRazorpayScript } from '@/lib/load-razorpay';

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

  const isSoldOut = event.seats_left !== null && event.seats_left <= 0;
  const isExpired = Boolean(event.is_expired);
  const unitPrice = Number(event.price) || 0;
  const isPaidEvent = unitPrice > 0;
  const totalAmount = unitPrice * seats;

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
        seats,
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

  async function handlePaidReservation() {
    // 1. Create Razorpay order on server
    const orderRes = await fetch('/api/payments/create-order', {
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

    const orderData = await orderRes.json();
    if (!orderRes.ok || !orderData.ok) {
      throw new Error(orderData.error || 'Could not initiate payment order.');
    }

    // If server evaluated the event as free
    if (orderData.isFree) {
      return await handleFreeReservation();
    }

    // 2. Load Razorpay Checkout SDK
    const Razorpay = await loadRazorpayScript();
    if (!Razorpay) {
      throw new Error('Razorpay SDK could not be loaded. Please check your connection.');
    }

    // 3. Open Razorpay Checkout modal
    return new Promise((resolve, reject) => {
      const options = {
        key: orderData.keyId,
        amount: orderData.amount,
        currency: orderData.currency || 'INR',
        name: 'The Hour Edit',
        description: `${event.title} (${seats} ${seats === 1 ? 'ticket' : 'tickets'})`,
        image: '/icon.svg',
        order_id: orderData.orderId,
        prefill: {
          name: name,
          email: email,
          contact: phone || '',
        },
        theme: {
          /* Stretch Limo and its backdrop, so the gateway modal reads as part
             of this site rather than a third-party window over it. */
          color: '#191817',
          backdrop_color: 'rgba(25, 24, 23, 0.85)',
        },
        modal: {
          ondismiss: () => {
            /* Closing the modal is a decision, not a failure: settle the promise
               so the submit handler stops awaiting it, and say nothing. Left
               unresolved, this promise stayed pending for the life of the page. */
            setLoading(false);
            resolve();
          },
          escape: true,
        },
        handler: async (response) => {
          try {
            setLoading(true);
            const verifyRes = await fetch('/api/payments/verify-payment', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
                eventId: event.id,
                slug: event.slug,
                name,
                email,
                phone,
                seats,
              }),
            });

            const verifyData = await verifyRes.json();
            if (!verifyRes.ok || !verifyData.ok) {
              throw new Error(verifyData.error || 'Payment verification failed.');
            }

            setConfirmed({
              ...verifyData,
              isPaid: true,
              amountPaid: orderData.amountINR,
              paymentId: response.razorpay_payment_id,
            });
            resolve();
          } catch (err) {
            setError(err.message || 'Payment completed, but verification failed.');
            reject(err);
          } finally {
            setLoading(false);
          }
        },
      };

      const razorpayInstance = new Razorpay(options);

      /* A declined card is reported here with a reason worth showing. Rejecting
         as well would hand the outer catch an Error whose message is often
         empty, and it would overwrite this line with "an unexpected error
         occurred" — so the failure is displayed, and the promise settles. */
      razorpayInstance.on('payment.failed', function (response) {
        const reason = response?.error?.description || 'the transaction was declined';
        setError(`Payment failed: ${reason}. No money has been taken — you can try again.`);
        setLoading(false);
        resolve();
      });

      razorpayInstance.open();
    });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (isSoldOut || isExpired) return;

    /* The form carries noValidate so the browser's own bubbles stay out of the
       way, which means nothing stops an empty or malformed email from being
       sent. Checking the same two rules the server checks keeps that answer
       instant and local, rather than a round trip that comes back as a red
       banner over a button mid-submit. */
    if (!name.trim() || !EMAIL_REGEX.test(email.trim())) {
      setError('Please enter your name and a valid email address.');
      return;
    }

    if (isPaidEvent && !phone.trim()) {
      setError('Please add a phone number so we can reach you about this booking.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      if (isPaidEvent) {
        await handlePaidReservation();
      } else {
        await handleFreeReservation();
      }
    } catch (err) {
      setError(err.message || 'An unexpected error occurred.');
    } finally {
      /* Always. This used to skip paid events, on the reasoning that the
         Razorpay modal owned the busy state from here on — but that only holds
         once the modal is actually open. Anything that failed before it opened
         (a rejected order, an SDK that would not load) left the button reading
         "Processing…" for the life of the page, with the error sitting above
         it. handlePaidReservation now settles only after the modal has closed,
         so by the time this runs there is nothing left to wait on. */
      setLoading(false);
    }
  }

  if (confirmed) {
    return (
      <div className="plan-frame" style={{ aspectRatio: 'auto', padding: 'var(--space-xl)', textAlign: 'left', display: 'block' }}>
        <span className="editorial-label" style={{ color: 'var(--accent-brand)' }}>
          {confirmed.isPaid ? 'Ticket Confirmed' : 'Spot Reserved'}
        </span>
        <h3 className="editorial-heading mt-sm" style={{ fontSize: 'var(--text-xl)' }}>
          You&apos;re attending {event.title}.
        </h3>
        <p className="text-secondary mt-sm text-sm">
          We&apos;ve reserved {seats} {seats === 1 ? 'spot' : 'spots'} under <strong>{email}</strong> for {event.time_label}.
        </p>

        {confirmed.isPaid && confirmed.paymentId ? (
          <div
            className="mt-md p-sm"
            style={{
              background: 'rgba(255, 255, 255, 0.03)',
              border: '1px solid var(--border-light)',
              borderRadius: '4px',
              fontSize: '0.8rem',
              padding: '0.75rem 1rem',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.25rem' }}>
              <span className="text-muted">Amount Paid:</span>
              <strong>₹{confirmed.amountPaid}</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span className="text-muted">Payment ID:</span>
              <span style={{ fontFamily: 'monospace', fontSize: '0.75rem' }}>{confirmed.paymentId}</span>
            </div>
          </div>
        ) : null}

        <div className="mt-xl">
          <a href="/account" className="btn btn-primary" style={{ width: '100%', textAlign: 'center' }}>
            View in Your Account &rarr;
          </a>

          {/* Straight to the receipt while the payment is still front of mind.
              Only for a reservation that reached the database — verify-payment
              hands back a temp_… id when Supabase is unreachable, and there is
              no row behind that to receipt. */}
          {confirmed.isPaid && confirmed.reservationId && !String(confirmed.reservationId).startsWith('temp_') ? (
            <a
              href={`/account/invoice/${confirmed.reservationId}`}
              className="btn btn-secondary mt-sm"
              style={{ width: '100%', textAlign: 'center' }}
            >
              View Receipt &rarr;
            </a>
          ) : null}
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
            <label className="field-label" htmlFor="rsvpPhone">
              Phone {isPaidEvent ? <span style={{ color: 'var(--accent-brand)' }}>*</span> : <span className="field-optional">optional</span>}
            </label>
            <input
              type="tel"
              id="rsvpPhone"
              className="minimal-input"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+91"
              required={isPaidEvent}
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
              {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => (
                <option key={n} value={n}>
                  {n} {n === 1 ? 'seat' : 'seats'}
                </option>
              ))}
            </select>
          </div>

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
              <span className="text-secondary">Total ({seats} {seats === 1 ? 'seat' : 'seats'}):</span>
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
                  <span>Pay ₹{totalAmount} &amp; Confirm</span>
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
              Secured by Razorpay • UPI, Cards, NetBanking supported
            </p>
          ) : null}
        </form>
      )}
    </div>
  );
}
