import SiteHeader from '@/components/SiteHeader';
import PageMasthead from '@/components/PageMasthead';
import { whatsappLink, WHATSAPP_DISPLAY } from '@/lib/whatsapp';

export const metadata = {
  title: 'Refund & Cancellation Policy - The Hour Edit | Pune',
  description: 'Refund and cancellation policy for experience reservations and space bookings at The Hour Edit.',
};

export default function RefundPolicyPage() {
  return (
    <>
      <SiteHeader />

      <main className="page-main" id="refund-policy">
        <PageMasthead
          label="Legal"
          headline={<>Refund &amp; Cancellation Policy</>}
          intro="Our guidelines for cancellations, rescheduling, and refunds."
        />

        <section className="page-section" data-animate>
          <div className="container max-w-xl">
            <div className="index-list">
              <article className="index-row">
                <div className="index-row__num">01</div>
                <div className="index-row__body">
                  <h3 className="index-row__title">Experience Reservations</h3>
                  <p className="mt-sm text-secondary">
                    If you can no longer attend a reserved experience, please cancel your RSVP at least 24 hours before the scheduled time so your seat can be released to others. No-shows without prior notice may affect future reservation priority.
                  </p>
                </div>
              </article>

              <article className="index-row">
                <div className="index-row__num">02</div>
                <div className="index-row__body">
                  <h3 className="index-row__title">Paid Experiences</h3>
                  <p className="mt-sm text-secondary">
                    For paid experiences, cancellations made more than 48 hours before the event are eligible for a full refund. Cancellations within 24–48 hours may receive a 50% refund or credit toward a future experience. Cancellations less than 24 hours before the event are non-refundable.
                  </p>
                </div>
              </article>

              <article className="index-row">
                <div className="index-row__num">03</div>
                <div className="index-row__body">
                  <h3 className="index-row__title">Space Bookings</h3>
                  <p className="mt-sm text-secondary">
                    For confirmed space bookings, cancellations made more than 7 days prior to the booking date are eligible for a full refund minus any processing fees. Cancellations within 3–7 days may receive a 50% refund. Cancellations less than 3 days before the booking date are non-refundable.
                  </p>
                </div>
              </article>

              <article className="index-row">
                <div className="index-row__num">04</div>
                <div className="index-row__body">
                  <h3 className="index-row__title">Rescheduling</h3>
                  <p className="mt-sm text-secondary">
                    We understand plans change. If you need to reschedule, reach out at least 48 hours in advance and we will do our best to accommodate an alternate date, subject to availability.
                  </p>
                </div>
              </article>

              <article className="index-row">
                <div className="index-row__num">05</div>
                <div className="index-row__body">
                  <h3 className="index-row__title">Cancellations by The Hour Edit</h3>
                  <p className="mt-sm text-secondary">
                    In the rare event that The Hour Edit cancels an experience or booking due to unforeseen circumstances, attendees will receive a full refund or the option to transfer to an upcoming session.
                  </p>
                </div>
              </article>

              <article className="index-row">
                <div className="index-row__num">06</div>
                <div className="index-row__body">
                  <h3 className="index-row__title">How to Request a Refund</h3>
                  <p className="mt-sm text-secondary">
                    To request a cancellation or refund, contact us via WhatsApp at{' '}
                    <a href={whatsappLink()} target="_blank" rel="noopener noreferrer" style={{ borderBottom: '1px solid currentColor' }}>
                      {WHATSAPP_DISPLAY}
                    </a>{' '}
                    or email{' '}
                    <a href="mailto:thehouredit.office@gmail.com" style={{ borderBottom: '1px solid currentColor' }}>
                      thehouredit.office@gmail.com
                    </a>.
                    Refunds are processed within 5–7 business days to the original payment method.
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
