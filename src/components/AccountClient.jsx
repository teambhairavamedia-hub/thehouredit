'use client';

import { useState } from 'react';
import { useClerk } from '@clerk/nextjs';

export default function AccountClient({ user, userIsAdmin, reservations, spaceRequests }) {
  const { openUserProfile, signOut } = useClerk();
  const [activeTab, setActiveTab] = useState('bookings'); // 'bookings' | 'settings'
  const [bookingFilter, setBookingFilter] = useState('all'); // 'all' | 'experience' | 'space'

  // Combine both event reservations and space requests into a single unified list
  const combinedBookings = [
    ...reservations.map((r) => ({
      id: `event-${r.id}`,
      type: 'experience',
      title: r.events?.title || 'Experience Reservation',
      category: r.events?.category_label || 'Experience',
      detail: `${r.seats} ${r.seats === 1 ? 'seat' : 'seats'}`,
      dateStr: r.events?.starts_at
        ? new Date(r.events.starts_at).toLocaleDateString('en-GB', {
            weekday: 'short',
            day: 'numeric',
            month: 'short',
            year: 'numeric',
          }) + (r.events?.time_label ? ` at ${r.events.time_label}` : '')
        : 'Scheduled',
      status: r.status === 'confirmed' ? '✓ Confirmed' : r.status,
      statusClass: 'confirmed',
      paymentStatus: r.payment_status || 'free',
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
      dateStr: `Requested on ${new Date(s.created_at).toLocaleDateString('en-GB', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      })}`,
      status: s.status === 'new' ? 'Pending Review' : s.status,
      statusClass: s.status === 'new' ? 'pending' : 'confirmed',
      rawDate: s.created_at,
    })),
  ].sort((a, b) => new Date(b.rawDate) - new Date(a.rawDate));

  const filteredBookings = combinedBookings.filter((b) => {
    if (bookingFilter === 'experience') return b.type === 'experience';
    if (bookingFilter === 'space') return b.type === 'space';
    return true;
  });

  return (
    <div className="account-dashboard">
      {/* Account Navigation Tabs */}
      <div
        className="filter-bar mb-xl"
        style={{
          display: 'flex',
          gap: 'var(--space-md)',
          borderBottom: '1px solid var(--border-light)',
          paddingBottom: 'var(--space-sm)',
        }}
      >
        <button
          type="button"
          onClick={() => setActiveTab('bookings')}
          className={`filter-chip ${activeTab === 'bookings' ? 'active' : ''}`}
          style={{
            fontSize: '0.9rem',
            padding: '0.5rem 1rem',
            cursor: 'pointer',
            background: activeTab === 'bookings' ? 'var(--text-primary)' : 'transparent',
            color: activeTab === 'bookings' ? '#F0EFEB' : 'var(--text-primary)',
            border: '1px solid var(--border-light)',
          }}
        >
          My Bookings ({combinedBookings.length})
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('settings')}
          className={`filter-chip ${activeTab === 'settings' ? 'active' : ''}`}
          style={{
            fontSize: '0.9rem',
            padding: '0.5rem 1rem',
            cursor: 'pointer',
            background: activeTab === 'settings' ? 'var(--text-primary)' : 'transparent',
            color: activeTab === 'settings' ? '#F0EFEB' : 'var(--text-primary)',
            border: '1px solid var(--border-light)',
          }}
        >
          Manage Account &amp; Settings
        </button>

        {userIsAdmin ? (
          <a
            href="/admin"
            className="filter-chip"
            style={{
              fontSize: '0.9rem',
              padding: '0.5rem 1rem',
              color: 'var(--accent-brand)',
              border: '1px solid var(--accent-brand)',
              marginLeft: 'auto',
              textDecoration: 'none',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.4rem',
            }}
          >
            👑 Admin Dashboard &rarr;
          </a>
        ) : null}
      </div>

      {/* TAB 1: MY BOOKINGS */}
      {activeTab === 'bookings' ? (
        <div className="account-bookings-view">
          {/* Sub-filter chips */}
          <div className="flex gap-xs mb-lg" style={{ gap: '0.5rem', marginBottom: 'var(--space-lg)' }}>
            <button
              type="button"
              onClick={() => setBookingFilter('all')}
              style={{
                fontSize: '0.75rem',
                padding: '0.25rem 0.6rem',
                cursor: 'pointer',
                background: bookingFilter === 'all' ? 'var(--text-primary)' : 'none',
                color: bookingFilter === 'all' ? '#F0EFEB' : 'var(--text-secondary)',
                border: '1px solid var(--border-light)',
              }}
            >
              All ({combinedBookings.length})
            </button>
            <button
              type="button"
              onClick={() => setBookingFilter('experience')}
              style={{
                fontSize: '0.75rem',
                padding: '0.25rem 0.6rem',
                cursor: 'pointer',
                background: bookingFilter === 'experience' ? 'var(--text-primary)' : 'none',
                color: bookingFilter === 'experience' ? '#F0EFEB' : 'var(--text-secondary)',
                border: '1px solid var(--border-light)',
              }}
            >
              Experiences ({reservations.length})
            </button>
            <button
              type="button"
              onClick={() => setBookingFilter('space')}
              style={{
                fontSize: '0.75rem',
                padding: '0.25rem 0.6rem',
                cursor: 'pointer',
                background: bookingFilter === 'space' ? 'var(--text-primary)' : 'none',
                color: bookingFilter === 'space' ? '#F0EFEB' : 'var(--text-secondary)',
                border: '1px solid var(--border-light)',
              }}
            >
              Space Hosting ({spaceRequests.length})
            </button>
          </div>

          {filteredBookings.length > 0 ? (
            <div className="index-list">
              {filteredBookings.map((item) => (
                <article className="index-row" key={item.id} style={{ alignItems: 'center' }}>
                  <div className="index-row__num" style={{ minWidth: '120px' }}>
                    <span
                      className="editorial-label"
                      style={{
                        color: item.type === 'experience' ? 'var(--accent-brand)' : 'var(--text-primary)',
                        fontSize: '0.65rem',
                      }}
                    >
                      [{item.type.toUpperCase()}]
                    </span>
                  </div>

                  <div className="index-row__body">
                    <h3 className="index-row__title">{item.title}</h3>
                    <p className="text-sm mt-2xs text-secondary">
                      {item.category} &bull; {item.detail}
                      {item.type === 'experience' && item.paymentStatus === 'paid' ? (
                        <span style={{ color: 'var(--accent-brand)', marginLeft: '0.5rem', fontWeight: 600 }}>
                          • Paid ₹{item.amountPaid}
                        </span>
                      ) : item.type === 'experience' ? (
                        <span style={{ color: 'var(--text-muted)', marginLeft: '0.5rem' }}>
                          • Free RSVP
                        </span>
                      ) : null}
                    </p>
                    <p className="text-xs text-muted mt-2xs">
                      {item.dateStr}
                      {item.paymentId ? (
                        <span style={{ marginLeft: '0.5rem', fontFamily: 'monospace' }}>
                          (ID: {item.paymentId})
                        </span>
                      ) : null}
                    </p>
                  </div>

                  <div>
                    <span
                      className="btn btn-outline"
                      style={{
                        fontSize: '0.65rem',
                        padding: '0.3rem 0.65rem',
                        pointerEvents: 'none',
                        borderColor: item.statusClass === 'pending' ? 'var(--accent-brand)' : undefined,
                      }}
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
                        <span style={{ color: 'var(--accent-brand)', fontWeight: '600' }}>👑 Administrator</span>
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
          </div>
        </div>
      ) : null}
    </div>
  );
}
