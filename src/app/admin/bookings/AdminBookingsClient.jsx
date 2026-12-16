'use client';

import { useState } from 'react';
import { formatSpaceGuests } from '@/lib/admin-display';
import { formatShortDateWithYearIST } from '@/lib/dates';

export default function AdminBookingsClient({ initialRequests }) {
  const [requests, setRequests] = useState(initialRequests);
  const [filter, setFilter] = useState('all');
  const [error, setError] = useState('');

  const visibleRequests = requests.filter((r) => filter === 'all' || r.status === filter);

  async function handleStatusChange(requestId, newStatus) {
    /* A rejected update used to be swallowed entirely: the request only moved in
       the list on success, so a 403 or 500 left the select showing a value the
       database had never accepted, with nothing said. Move first, put it back
       and say so if the write fails. */
    const previous = requests;
    setRequests(requests.map((r) => (r.id === requestId ? { ...r, status: newStatus } : r)));
    setError('');

    try {
      const res = await fetch('/api/admin/bookings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: requestId, status: newStatus }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.ok) throw new Error(data.error || `Update failed (${res.status}).`);
    } catch (err) {
      setRequests(previous);
      setError(err.message || 'Could not update the request status.');
    }
  }

  return (
    <div>
      <div style={{ display: 'flex', gap: 'var(--space-sm)', marginBottom: 'var(--space-lg)' }}>
        {['all', 'new', 'contacted', 'confirmed', 'closed'].map((st) => (
          <button
            type="button"
            key={st}
            className="btn btn-outline"
            style={{
              fontSize: '0.7rem',
              padding: '0.3rem 0.7rem',
              backgroundColor: filter === st ? 'var(--text-primary)' : 'transparent',
              color: filter === st ? 'var(--bg-primary)' : 'inherit',
            }}
            onClick={() => setFilter(st)}
          >
            {st === 'all' ? 'All Requests' : st.toUpperCase()}
          </button>
        ))}
      </div>

      {error ? (
        <p className="field-error" style={{ display: 'block', marginBottom: 'var(--space-md)' }} role="alert">
          {error}
        </p>
      ) : null}

      <div className="admin-table-wrap">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Purpose &amp; Details</th>
              <th>Timing &amp; Guests</th>
              <th>Contact Info</th>
              <th>Submitted</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {visibleRequests.length > 0 ? (
              visibleRequests.map((req) => (
                <tr key={req.id}>
                  <td style={{ maxWidth: '280px' }}>
                    <strong>{req.purpose}</strong>
                    {req.details ? (
                      <p className="text-xs text-secondary mt-2xs" style={{ whiteSpace: 'pre-wrap' }}>
                        {req.details}
                      </p>
                    ) : null}
                  </td>
                  <td>
                    <div>{req.timing || 'TBD'}</div>
                    <div className="text-xs text-muted">{req.time_of_day || ''}</div>
                    <div className="text-xs text-secondary mt-2xs">{formatSpaceGuests(req.guests)}</div>
                  </td>
                  <td>
                    <strong>{req.name}</strong>
                    <div>
                      <a href={`mailto:${req.email}`} className="text-xs text-secondary" style={{ textDecoration: 'underline' }}>
                        {req.email}
                      </a>
                    </div>
                    {req.phone ? <div className="text-xs text-muted">{req.phone}</div> : null}
                  </td>
                  <td>
                    <span className="text-xs text-muted">
                      {formatShortDateWithYearIST(req.created_at)}
                    </span>
                  </td>
                  <td>
                    <select
                      className="admin-select"
                      value={req.status}
                      onChange={(e) => handleStatusChange(req.id, e.target.value)}
                      style={{ fontSize: '0.75rem', padding: '0.2rem 0.4rem' }}
                    >
                      <option value="new">NEW</option>
                      <option value="contacted">CONTACTED</option>
                      <option value="confirmed">CONFIRMED</option>
                      <option value="closed">CLOSED</option>
                    </select>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="5" className="text-center text-muted" style={{ padding: '2rem' }}>
                  No space requests found matching filter &quot;{filter}&quot;.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
