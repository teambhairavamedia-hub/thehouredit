import { requireAdmin } from '@/lib/auth';
import { UserButton } from '@clerk/nextjs';
import '@/styles/admin.css';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Admin Dashboard - The Hour Edit',
  description: 'Manage events, reservations, and space requests.',
};

export default async function AdminLayout({ children }) {
  // Enforce admin permission server-side (redirects unauthenticated/pending
  // sessions to sign-in, throws 404 for authenticated non-admins)
  await requireAdmin('/admin');

  return (
    <div className="admin-body">
      <header className="admin-header">
        <div className="admin-nav">
          <a href="/admin" className="admin-brand">
            The Hour Edit <span className="admin-badge">Admin</span>
          </a>

          <ul className="admin-menu">
            <li>
              <a href="/admin" className="admin-menu-link">Overview</a>
            </li>
            <li>
              <a href="/admin/events" className="admin-menu-link">Events</a>
            </li>
            <li>
              <a href="/admin/bookings" className="admin-menu-link">Space Queue</a>
            </li>
            <li>
              <a href="/admin/messages" className="admin-menu-link">Messages</a>
            </li>
            <li>
              <a href="/" className="admin-menu-link" style={{ textTransform: 'none', color: 'var(--text-muted)' }}>&larr; Site</a>
            </li>
          </ul>

          <div>
            <UserButton />
          </div>
        </div>
      </header>

      <main className="admin-container">{children}</main>
    </div>
  );
}
