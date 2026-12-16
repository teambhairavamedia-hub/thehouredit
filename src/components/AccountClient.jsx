'use client';

import { useState } from 'react';
import { useClerk } from '@clerk/nextjs';
import { formatPaymentStatus } from '@/lib/admin-display';
import { formatEventFullDateIST, formatShortDateWithYearIST } from '@/lib/dates';

function titleCase(value) {
  const text = String(value || '');
  return text.charAt(0).toUpperCase() + text.slice(1);
}

export default function AccountClient({ user, userIsAdmin, reservations, spaceRequests }) {
  const { openUserProfile, signOut } = useClerk();
  const [activeTab, setActiveTab] = useState('bookings'); // 'bookings' | 'settings'
  const [bookingFilter, setBookingFilter] = useState('all'); // 'all' | 'experience' | 'space'

  // Combine both event reservations and space requests into a single unified list
  const combinedBookings = [
    ...reservations.map((r) => ({
      id: `event-${r.id}`,
      /* The bare reservation id, kept separate from the list key above: it is
         what /account/invoice/[id] is addressed by. */
      reservationId: r.id,
      type: 'experience',
      title: r.events?.title || 'Experience Reservation',
      category: r.events?.category_label || 'Experience',
      detail: `${r.seats} ${r.seats === 1 ? 'seat' : 'seats'}`,
      dateStr: r.events?.starts_at
        ? formatEventFullDateIST(r.events.starts_at) +
          (r.events?.time_label ? ` at ${r.events.time_label}` : '')
        : 'Scheduled',
      /* An admin who takes an event down cancels it rather than deleting it,
         so the reservation survives — and saying "Confirmed" against an event
         that is no longer happening would be the one thing this page must not
         do. The event's own state wins over the reservation's. */
      status: r.events?.status === 'cancelled' ? 'Event Cancelled' : titleCase(r.status),
      statusClass:
        r.events?.status === 'cancelled' || r.status === 'cancelled' || r.status === 'reserved'
          ? 'pending'
          : 'confirmed',
      paymentStatus: r.payment_status || 'free',
      paymentDetail: formatPaymentStatus(r.payment_status, r.amount_paid).detail,
      amountPaid: r.amount_paid || 0,
      paymentId: r.payment_id,
      rawDate: r.created_at || r.events?.starts_at,
    })),
    ...spaceRequests.map((s) => ({
      id: `space-${s.id}`,
      type: 'space',
      title: s.purpose || 'Space Booking Request',
      category: 'Space Hosting',
      detail: `Timing: ${s.timing || 'TBD'} • Guests: ${s.guests || 'Unspecified'}`,
      dateStr: `Requested on ${formatShortDateWithYearIST(s.created_at)}`,
      status: s.status === 'new' ? 'Pending Review' : titleCase(s.status),
      statusClass: s.status === 'new' ? 'pending' : 'confirmed',
      rawDate: s.created_at,
    })),
  ].sort((a, b) => new Date(b.rawDate) - new Date(a.rawDate));

  const filteredBookings = combinedBookings.filter((b) => {
    if (bookingFilter === 'experience') return b.type === 'experience';
    if (bookingFilter === 'space') return b.type === 'space';
    return true;
  });

  /* Only a payment can be receipted, so a free RSVP never offers one — see the
     note in 0009_invoices.sql. */
  const paidBookings = combinedBookings.filter(
    (b) => b.type === 'experience' && b.paymentStatus === 'paid',
  );

  return (
    <div className="account-dashboard">
      {/* Account Navigation Tabs */}
      <div className="account-tabs">
        <button
          type="button"
          onClick={() => setActiveTab('bookings')}
          className="account-tab"
          aria-pressed={activeTab === 'bookings'}
        >
          My Bookings ({combinedBookings.length})
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('settings')}
          className="account-tab"
          aria-pressed={activeTab === 'settings'}
        >
          Manage Account &amp; Settings
        </button>

        {userIsAdmin ? (
          <a href="/admin" className="account-tab account-tabs__admin">
            Admin Dashboard &rarr;
          </a>
        ) : null}
      </div>

      {/* TAB 1: MY BOOKINGS */}
      {activeTab === 'bookings' ? (
        <div className="account-bookings-view">
          {/* Sub-filter chips */}
          <div className="account-subfilters">
            <button
              type="button"
              onClick={() => setBookingFilter('all')}
              className="account-subfilter"
              aria-pressed={bookingFilter === 'all'}
            >
              All ({combinedBookings.length})
            </button>
            <button
              type="button"
              onClick={() => setBookingFilter('experience')}
              className="account-subfilter"
              aria-pressed={bookingFilter === 'experience'}
            >
              Experiences ({reservations.length})
            </button>
            <button
              type="button"
              onClick={() => setBookingFilter('space')}
              className="account-subfilter"
              aria-pressed={bookingFilter === 'space'}
            >
              Space Hosting ({spaceRequests.length})
            </button>
          </div>

          {filteredBookings.length > 0 ? (
            <div className="account-list">
              {filteredBookings.map((item) => (
                <article className="account-booking" key={item.id}>
                  <div
                    className={`account-booking__type${
                      item.type === 'experience' ? ' account-booking__type--experience' : ''
                    }`}
                  >
                    [{item.type}]
                  </div>

                  <div className="account-booking__body">
                    <h3 className="account-booking__title">{item.title}</h3>
                    <p className="text-sm text-secondary account-booking__meta">
                      {item.category} &bull; {item.detail}
                      {item.type === 'experience' && item.paymentStatus === 'paid' ? (
                        <span style={{ color: 'var(--accent-brand)', marginLeft: '0.5rem', fontWeight: 600 }}>
                          &bull; {item.paymentDetail}
                        </span>
                      ) : item.type === 'experience' ? (
                        <span style={{ color: 'var(--text-muted)', marginLeft: '0.5rem' }}>
                          &bull; {item.paymentDetail}
                        </span>
                      ) : null}
                    </p>
                    <p className="text-xs text-muted account-booking__meta">{item.dateStr}</p>
                  </div>

                  <div className="account-booking__side">
                    {item.paymentStatus === 'paid' ? (
                      <a
                        href={`/account/invoice/${item.reservationId}`}
                        className="account-booking__invoice"
                      >
                        View Receipt &rarr;
                      </a>
                    ) : null}

                    <span
                      className={`account-booking__status${
                        item.statusClass === 'pending' ? ' account-booking__status--pending' : ''
                      }`}
                    >
                      {item.status}
                    </span>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div
              className="plan-frame"
              style={{
                aspectRatio: 'auto',
                padding: 'var(--space-2xl) var(--space-xl)',
                textAlign: 'center',
                display: 'block',
              }}
            >
              <span className="editorial-label">No bookings found</span>
              <h3 className="editorial-heading mt-xs" style={{ fontSize: 'var(--text-xl)' }}>
                Your schedule is clear.
              </h3>
              <p className="text-secondary mt-xs text-sm" style={{ maxWidth: '400px', margin: '0.5rem auto 0' }}>
                You have no upcoming experience reservations or space inquiries. Explore our calendar or plan your space experience.
              </p>
              <div className="mt-lg flex gap-md justify-center" style={{ gap: '1rem', justifyContent: 'center' }}>
                <a href="/whats-happening" className="btn btn-primary">
                  Explore Our Calendar &rarr;
                </a>
                <a href="/host" className="btn btn-secondary">
                  Host With Us &rarr;
                </a>
              </div>
            </div>
          )}
        </div>
      ) : null}

      {/* TAB 2: MANAGE ACCOUNT */}
      {activeTab === 'settings' ? (
        <div className="account-settings-view">
          <div className="grid-12" style={{ gap: 'var(--grid-gap)' }}>
            {/* Left Card: Profile & Member Status */}
            <div className="col-span-6">
              <div
                className="plan-frame"
                style={{
                  aspectRatio: 'auto',
                  padding: 'var(--space-xl)',
                  textAlign: 'left',
                  display: 'block',
                }}
              >
                <span className="editorial-label">Profile Overview</span>
                <h3 className="editorial-heading mt-xs" style={{ fontSize: 'var(--text-xl)' }}>
                  {user.firstName || 'Member'} {user.lastName || ''}
                </h3>
                <p className="text-sm text-secondary mt-xs">
                  {user.emailAddresses[0]?.emailAddress || ''}
                </p>

                <div className="mt-lg" style={{ borderTop: '1px solid var(--border-light)', paddingTop: 'var(--space-md)' }}>
                  <div className="form-group mb-md">
                    <label className="field-label">User ID</label>
                    <p className="text-xs text-muted" style={{ fontFamily: 'monospace' }}>{user.id}</p>
                  </div>

                  <div className="form-group mb-md">
                    <label className="field-label">Account Role</label>
                    <p className="text-sm">
                      {userIsAdmin ? (
                        <span style={{ color: 'var(--accent-brand)', fontWeight: '600' }}>Administrator</span>
                      ) : (
                        'Community Member'
                      )}
                    </p>
                  </div>
                </div>

                <div className="mt-xl flex flex-col gap-sm" style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                  <button
                    type="button"
                    onClick={() => openUserProfile()}
                    className="btn btn-primary"
                    style={{ width: '100%', textAlign: 'center' }}
                  >
                    Edit Profile &amp; Security Settings &rarr;
                  </button>

                  <button
                    type="button"
                    onClick={() => signOut({ redirectUrl: '/' })}
                    className="btn btn-outline"
                    style={{ width: '100%', textAlign: 'center' }}
                  >
                    Sign Out of Account
                  </button>
                </div>
              </div>
            </div>

            {/* Right Card: Quick Actions */}
            <div className="col-span-6">
              <div
                className="plan-frame"
                style={{
                  aspectRatio: 'auto',
                  padding: 'var(--space-xl)',
                  textAlign: 'left',
                  display: 'block',
                }}
              >
                <span className="editorial-label">General Preferences</span>
                <h3 className="editorial-heading mt-xs" style={{ fontSize: 'var(--text-xl)' }}>
                  Preferences &amp; Security
                </h3>

                <p className="text-secondary mt-sm text-sm">
                  Manage your notification settings, email preferences, connected accounts, and password security directly via your Clerk Profile.
                </p>

                <ul className="reassurance-list mt-lg">
                  <li>Password updates &amp; multi-factor authentication</li>
                  <li>Email address management &amp; Google account linking</li>
                  <li>Active session security</li>
                </ul>

                <div className="mt-xl">
                  <button
                    type="button"
                    onClick={() => openUserProfile()}
                    className="btn btn-secondary"
                    style={{ width: '100%', textAlign: 'center' }}
                  >
                    Open Security Portal &rarr;
                  </button>
                </div>
              </div>
            </div>

            {/* Full-width Card: Payments & receipts */}
            <div className="col-span-12">
              <div
                className="plan-frame"
                style={{
                  aspectRatio: 'auto',
                  padding: 'var(--space-xl)',
                  textAlign: 'left',
                  display: 'block',
                }}
              >
                <span className="editorial-label">Payments</span>
                <h3 className="editorial-heading mt-xs" style={{ fontSize: 'var(--text-xl)' }}>
                  Receipts
                </h3>

                {paidBookings.length > 0 ? (
                  <div className="mt-lg">
                    {paidBookings.map((item) => (
                      <div className="account-billing-row" key={`receipt-${item.id}`}>
                        <div>
                          <p className="text-sm" style={{ fontWeight: 600 }}>{item.title}</p>
                          <p className="text-xs text-muted account-booking__meta">
                            {item.dateStr} &bull; {item.detail}
                          </p>
                        </div>

                        <div className="account-booking__side">
                          <span className="account-billing-row__no">₹{item.amountPaid}</span>
                          <a
                            href={`/account/invoice/${item.reservationId}`}
                            className="account-booking__invoice"
                          >
                            View Receipt &rarr;
                          </a>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-secondary mt-sm text-sm">
                    Receipts appear here once you pay for an experience. Free RSVPs are confirmed
                    without a payment, so they have no receipt.
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
