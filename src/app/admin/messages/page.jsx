import { requireAdmin } from '@/lib/auth';
import { getSupabaseServerClient, queryTimeout } from '@/lib/supabase/server';
import AdminMessagesClient from './AdminMessagesClient';

export const dynamic = 'force-dynamic';

/**
 * The staff surface for /contact submissions.
 *
 * contact_messages had been write-only since it was created: the route handler
 * filled it and nothing ever read it, so every message a visitor sent was only
 * reachable through SQL.
 */
async function getMessages() {
  const supabase = getSupabaseServerClient();
  if (!supabase) {
    return {
      messages: [],
      dbError: 'Booking database is not configured (Supabase environment variables are missing).',
    };
  }

  const { data, error } = await supabase
    .from('contact_messages')
    .select('*')
    .order('created_at', { ascending: false })
    .abortSignal(queryTimeout());

  if (error) {
    console.error('[admin/messages] read failed:', error.message);
    return {
      messages: [],
      dbError: 'Could not load contact messages from Supabase.',
    };
  }

  return { messages: data || [], dbError: null };
}

export default async function AdminMessagesPage() {
  await requireAdmin('/admin/messages');
  const { messages, dbError } = await getMessages();

  return (
    <div>
      <div style={{ marginBottom: 'var(--space-xl)' }}>
        <span className="editorial-label">Contact Form</span>
        <h1 className="editorial-heading" style={{ fontSize: 'var(--text-3xl)', marginTop: '0.25rem' }}>
          Messages
        </h1>
      </div>

      {dbError ? (
        <div className="admin-notice" role="status">
          <span className="admin-notice__title">Database Notice</span>
          {dbError}
        </div>
      ) : null}

      <AdminMessagesClient initialMessages={messages} />
    </div>
  );
}
