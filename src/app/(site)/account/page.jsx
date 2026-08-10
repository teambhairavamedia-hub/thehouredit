import { requireUser, isAdmin } from '@/lib/auth';
import { getSupabaseServerClient } from '@/lib/supabase/server';
import SiteHeader from '@/components/SiteHeader';
import PageMasthead from '@/components/PageMasthead';
import AccountClient from '@/components/AccountClient';

export const metadata = {
  title: 'Your Account - The Hour Edit | Pune',
  description: 'Manage your bookings, experience RSVPs, profile settings, and preferences.',
};

export const dynamic = 'force-dynamic';

async function getUserData(userId, email) {
  const supabase = getSupabaseServerClient();
  if (!supabase) {
    return { reservations: [], spaceRequests: [] };
  }

  const lowerEmail = (email || '').toLowerCase();

  /* PostgREST's `or` takes a comma-separated expression list, so a value
     containing a comma, parenthesis or quote silently changes the filter's
     meaning — an email is user-supplied, so it cannot be pasted in raw. Quoting
     and escaping the value keeps it a single literal.
     https://postgrest.org/en/stable/references/api/tables_views.html */
  const asLiteral = (value) => `"${String(value).replace(/["\\]/g, '\\$&')}"`;

  const ownedBy = lowerEmail
    ? `user_id.eq.${asLiteral(userId)},email.eq.${asLiteral(lowerEmail)}`
    : `user_id.eq.${asLiteral(userId)}`;

  // Fetch event reservations
  const { data: reservations } = await supabase
    .from('event_reservations')
    .select('*, events(title, category_label, starts_at, time_label, image_url)')
    .or(ownedBy)
    .order('created_at', { ascending: false });

  // Fetch space booking requests
  const { data: spaceRequests } = await supabase
    .from('booking_requests')
    .select('*')
    .or(ownedBy)
    .order('created_at', { ascending: false });

  /* No profiles read here: nothing in the app writes that table, and the row was
     fetched on every load then never passed to AccountClient. The table is left
     in place for the profile-settings work it was created for. */
  return {
    reservations: reservations || [],
    spaceRequests: spaceRequests || [],
  };
}

export default async function AccountPage() {
  const user = await requireUser();
  const userIsAdmin = await isAdmin();
  const primaryEmail = user.emailAddresses[0]?.emailAddress || '';
  const { reservations, spaceRequests } = await getUserData(user.id, primaryEmail);

  return (
    <>
      <SiteHeader />

      <main className="page-main" id="account-page">
        <PageMasthead
          label="Your Account"
          headline={<>Hello, {user.firstName || user.username || 'Friend'}.</>}
          intro="Manage your experience reservations, host space inquiries, profile details, and account settings."
          aside={
            <div>
              <span className="editorial-label">Account details</span>
              <p className="contact-detail__value" style={{ marginTop: '0.25rem' }}>
                {primaryEmail}
              </p>
              {userIsAdmin ? (
                <div style={{ marginTop: 'var(--space-md)' }}>
                  <span className="editorial-label" style={{ color: 'var(--accent-brand)' }}>Admin Access</span>
                  <a
                    href="/admin"
                    className="btn btn-secondary mt-xs"
                    style={{ padding: '0.4rem 0.8rem', fontSize: '0.7rem', display: 'inline-block' }}
                  >
                    Go to Admin Dashboard &rarr;
                  </a>
                </div>
              ) : null}
            </div>
          }
        />

        <section className="page-section" data-animate style={{ paddingBottom: 'var(--space-2xl)' }}>
          <div className="container">
            <AccountClient
              user={{
                id: user.id,
                firstName: user.firstName,
                lastName: user.lastName,
                username: user.username,
                emailAddresses: user.emailAddresses.map((e) => ({ emailAddress: e.emailAddress })),
              }}
              userIsAdmin={userIsAdmin}
              reservations={reservations}
              spaceRequests={spaceRequests}
            />
          </div>
        </section>
      </main>
    </>
  );
}
