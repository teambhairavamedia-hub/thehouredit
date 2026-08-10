'use client';

import { useState } from 'react';

const STATUSES = ['new', 'replied', 'closed'];

export default function AdminMessagesClient({ initialMessages }) {
  const [messages, setMessages] = useState(initialMessages);
  const [filter, setFilter] = useState('all');
  const [error, setError] = useState('');

  const visible = messages.filter((m) => filter === 'all' || m.status === filter);

  async function handleStatusChange(id, status) {
    const previous = messages;
    /* Optimistic, with the previous list kept so a failure can put it back —
       the bookings queue silently swallowed failed updates and left the select
       showing a value the database had never accepted. */
    setMessages(messages.map((m) => (m.id === id ? { ...m, status } : m)));
    setError('');

    try {
      const res = await fetch('/api/admin/messages', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, status }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) throw new Error(data.error || 'Update failed.');
    } catch (err) {
      setMessages(previous);
      setError(err.message || 'Could not update the message status.');
    }
  }

  return (
    <div>
      <div style={{ display: 'flex', gap: 'var(--space-sm)', marginBottom: 'var(--space-lg)' }}>
        {['all', ...STATUSES].map((st) => (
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
            {st === 'all' ? 'All Messages' : st.toUpperCase()}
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
              <th>Message</th>
              <th>Contact Info</th>
              <th>Received</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {visible.length > 0 ? (
              visible.map((msg) => (
                <tr key={msg.id}>
                  <td style={{ maxWidth: '380px' }}>
                    <p className="text-xs text-secondary" style={{ whiteSpace: 'pre-wrap' }}>
                      {msg.message}
                    </p>
                  </td>
                  <td>
                    <strong>{msg.name}</strong>
                    <div>
                      <a
                        href={`mailto:${msg.email}?subject=${encodeURIComponent('Re: your note to The Hour Edit')}`}
                        className="text-xs text-secondary"
                        style={{ textDecoration: 'underline' }}
                      >
                        {msg.email}
                      </a>
                    </div>
                    {msg.phone ? <div className="text-xs text-muted">{msg.phone}</div> : null}
                  </td>
                  <td>
                    <span className="text-xs text-muted">
                      {new Date(msg.created_at).toLocaleDateString('en-GB', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric',
                      })}
                    </span>
                  </td>
                  <td>
                    <select
                      className="admin-select"
                      value={msg.status}
                      onChange={(e) => handleStatusChange(msg.id, e.target.value)}
                      style={{ fontSize: '0.75rem', padding: '0.2rem 0.4rem' }}
                    >
                      {STATUSES.map((st) => (
                        <option key={st} value={st}>
                          {st.toUpperCase()}
                        </option>
                      ))}
                    </select>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="4" className="text-center text-muted" style={{ padding: '2rem' }}>
                  No messages found matching filter &quot;{filter}&quot;.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
