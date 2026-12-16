import { requireAdmin } from '@/lib/auth';
import { UserButton } from '@clerk/nextjs';
import AdminNav from '@/components/AdminNav';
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

          <AdminNav />

          <div>
            <UserButton
              userProfileMode="navigation"
              userProfileUrl="/account"
            />
          </div>
        </div>
      </header>

      <main className="admin-container">{children}</main>
    </div>
  );
}
