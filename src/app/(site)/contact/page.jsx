import SiteHeader from '@/components/SiteHeader';
import PageMasthead from '@/components/PageMasthead';
import ContactForm from '@/components/ContactForm';
import { whatsappLink, WHATSAPP_DISPLAY } from '@/lib/whatsapp';
import { ROUTES } from '@/lib/routes';

export const metadata = {
  title: 'Contact - The Hour Edit | Pune',
  description:
    'Get in touch with The Hour Edit, a multipurpose experience space in Erandwane, Pune.',
};

export default function ContactPage() {
  return (
    <>
      <SiteHeader active="contact" />

      <main className="page-main" id="contact-detail">

        <PageMasthead
          label="Contact"
          headline={<>Say <span className="text-accent">hello</span>.</>}
          intro="A question, an idea, or something you're planning - we read everything that comes through here."
        />

        <section className="page-section" data-animate>
          <div className="container">
            <div className="contact-layout">

              <div className="contact-form-col">
                <ContactForm />
              </div>

              <aside className="contact-details-col">
                <div className="contact-detail">
                  <span className="editorial-label">Address</span>
                  <span className="contact-detail__value">
                    No. 601 &amp; 602, 6th floor,<br />
                    The Business Centre, Sanjeevani Hospital Lane,<br />
                    Erandwane, Pune 411004
                  </span>
                </div>

                <div className="contact-detail">
                  <span className="editorial-label">Email</span>
                  <a href="mailto:thehouredit.office@gmail.com" className="contact-detail__value">
                    thehouredit.office@gmail.com
                  </a>
                </div>

                <div className="contact-detail">
                  <span className="editorial-label">Phone</span>
                  <a href={whatsappLink()} target="_blank" rel="noopener noreferrer" className="contact-detail__value">
                    {WHATSAPP_DISPLAY}
                  </a>
                </div>

                <div className="contact-detail">
                  <span className="editorial-label">Instagram</span>
                  <a
                    href="https://www.instagram.com/the.hour.edit/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="contact-detail__value"
                  >
                    @the.hour.edit
                  </a>
                </div>

                <div className="contact-detail">
                  <span className="editorial-label">Planning something?</span>
                  <span className="contact-detail__value">
                    The booking flow is the faster route for an event -
                    five questions, about a minute.
                  </span>
                  <div className="mt-md">
                    <a href={ROUTES.spaceBooking} className="btn btn-outline">Plan Your Experience &rarr;</a>
                  </div>
                </div>
              </aside>

            </div>
          </div>
        </section>

      </main>
    </>
  );
}
