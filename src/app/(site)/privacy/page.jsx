import SiteHeader from '@/components/SiteHeader';
import PageMasthead from '@/components/PageMasthead';

export const metadata = {
  title: 'Privacy Policy - The Hour Edit | Pune',
  description: 'Privacy Policy and data protection guidelines at The Hour Edit.',
};

export default function PrivacyPage() {
  return (
    <>
      <SiteHeader />

      <main className="page-main" id="privacy-detail">
        <PageMasthead
          label="Legal"
          headline={<>Privacy Policy</>}
          intro="How we collect, use, and protect your information at The Hour Edit."
        />

        <section className="page-section" data-animate style={{ paddingBottom: 'var(--space-2xl)' }}>
          <div className="container max-w-xl">
            <div className="index-list">
              <article className="index-row">
                <div className="index-row__num">01</div>
                <div className="index-row__body">
                  <h3 className="index-row__title">Data Collection</h3>
                  <p className="mt-sm text-secondary">
                    We collect personal details (name, email, phone number) only when you voluntarily submit a space booking inquiry or reserve a spot for an experience.
                  </p>
                </div>
              </article>

              <article className="index-row">
                <div className="index-row__num">02</div>
                <div className="index-row__body">
                  <h3 className="index-row__title">Use of Information</h3>
                  <p className="mt-sm text-secondary">
                    Your details are used exclusively to coordinate your event reservations, reply to your host requests, and send updates regarding The Hour Edit experiences if opted in. We never sell your personal data.
                  </p>
                </div>
              </article>

              <article className="index-row">
                <div className="index-row__num">03</div>
                <div className="index-row__body">
                  <h3 className="index-row__title">Contact &amp; Data Control</h3>
                  <p className="mt-sm text-secondary">
                    If you wish to update or delete your information, contact us at{' '}
                    <a href="mailto:thehouredit.office@gmail.com" style={{ borderBottom: '1px solid currentColor' }}>
                      thehouredit.office@gmail.com
                    </a>.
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
