import SiteHeader from '@/components/SiteHeader';
import PageMasthead from '@/components/PageMasthead';

export const metadata = {
  title: 'Terms & Conditions - The Hour Edit | Pune',
  description: 'Terms and conditions for booking and using The Hour Edit multipurpose space.',
};

export default function TermsPage() {
  return (
    <>
      <SiteHeader />

      <main className="page-main" id="terms-detail">
        <PageMasthead
          label="Legal"
          headline={<>Terms &amp; Conditions</>}
          intro="Guidelines and conditions for experience reservations and space hosting."
        />

        <section className="page-section" data-animate style={{ paddingBottom: 'var(--space-2xl)' }}>
          <div className="container max-w-xl">
            <div className="index-list">
              <article className="index-row">
                <div className="index-row__num">01</div>
                <div className="index-row__body">
                  <h3 className="index-row__title">Booking Inquiries</h3>
                  <p className="mt-sm text-secondary">
                    Submitting a space inquiry via &quot;Host With Us&quot; does not constitute a confirmed booking. Bookings are confirmed only after space availability and details are agreed upon directly with our team.
                  </p>
                </div>
              </article>

              <article className="index-row">
                <div className="index-row__num">02</div>
                <div className="index-row__body">
                  <h3 className="index-row__title">Experience Reservations</h3>
                  <p className="mt-sm text-secondary">
                    Experience RSVPs on &quot;What&apos;s Happening&quot; reserve your seat for the scheduled time slot. If you can no longer attend, please cancel or notify us so your seat can be released.
                  </p>
                </div>
              </article>

              <article className="index-row">
                <div className="index-row__num">03</div>
                <div className="index-row__body">
                  <h3 className="index-row__title">Venue Guidelines</h3>
                  <p className="mt-sm text-secondary">
                    Guests and hosts are expected to respect the space, equipment, and fellow community members during their hours at The Hour Edit.
                  </p>
                </div>
              </article>
            </div>
          </div>
        </section>
      </main>
    </>
  );
}
