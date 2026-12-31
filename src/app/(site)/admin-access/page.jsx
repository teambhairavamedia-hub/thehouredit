import { redirect } from 'next/navigation';
import { SignOutButton } from '@clerk/nextjs';
import SiteHeader from '@/components/SiteHeader';
import PageMasthead from '@/components/PageMasthead';
import { resolveAdminAccess } from '@/lib/auth';
import { buildSignInRedirectUrl, getVerifiedUserEmails } from '@/lib/auth-helpers';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Admin access - The Hour Edit',
  robots: { index: false, follow: false },
};

/**
 * Where a signed-in account that is not on the admin allowlist is sent from
 * /admin (see requireAdmin in lib/auth.js).
 *
 * This replaces a bare 404, which told the visitor nothing: it looked like the
 * dashboard was missing, when the actual problem was which account they had
 * signed in with. Hiding the dashboard behind a 404 protected nothing either —
 * a signed-out visit to /admin already redirects to sign-in.
 *
 * Shows the visitor only their own verified address(es), never the allowlist.
 */
export default async function AdminAccessPage() {
  const access = await resolveAdminAccess();

  if (access.status === 'authorized') redirect('/admin');
  if (access.status === 'unauthenticated' || access.status === 'pending') {
    redirect(buildSignInRedirectUrl('/admin', { pending: access.status === 'pending' }));
  }
  if (access.status === 'error') {
    throw new Error('Authentication service unavailable while checking admin access.');
  }

  const emails = getVerifiedUserEmails(access.user);

  return (
    <>
      <SiteHeader />

      <main className="page-main" id="admin-access">
        <PageMasthead
          label="Admin"
          headline={<>This account isn&apos;t an <span className="text-accent">admin</span>.</>}
          intro="You're signed in, but this account isn't on The Hour Edit's admin list, so the dashboard stays closed."
        />

        <section className="page-section">
          <div className="container max-w-xl">
            <span className="editorial-label">Signed in as</span>
            {emails.length > 0 ? (
              <ul className="mt-sm" style={{ listStyle: 'none', padding: 0 }}>
                {emails.map((email) => (
                  <li key={email} className="contact-detail__value">{email}</li>
                ))}
              </ul>
            ) : (
              <p className="mt-sm text-secondary">
                No verified email address on this account. Admin access is matched
                against a verified email, so verify one in your account settings first.
              </p>
            )}

            <p className="mt-lg text-secondary">
              If this should be an admin account, ask the site owner to add the
              address above to the admin list. Otherwise, sign in with the account
              that has admin access.
            </p>

            <div className="mt-xl" style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-sm)' }}>
              <SignOutButton redirectUrl={buildSignInRedirectUrl('/admin')}>
                <button type="button" className="btn btn-primary">
                  Sign in with another account
                </button>
              </SignOutButton>
              <a href="/" className="btn btn-outline">Back to the website</a>
            </div>
          </div>
        </section>
      </main>
    </>
  );
}
