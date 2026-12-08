import SiteHeader from '@/components/SiteHeader';
import PageMasthead from '@/components/PageMasthead';
import PageCta from '@/components/PageCta';

export const metadata = {
  title: 'FAQs - The Hour Edit | Pune',
  description:
    'Common questions about booking, using and finding The Hour Edit, a multipurpose experience space in Pune.',
};

/* Every answer below is drawn from something that is already true of the space
   or the booking flow. Questions we cannot answer yet — pricing, opening hours,
   catering, AV, parking, cancellation — are deliberately absent rather than
   guessed at. */
const FAQS = [
  {
    q: 'Where is The Hour Edit?',
    a: (
      <p>
        No. 601 &amp; 602, 6th floor, The Business Centre, Sanjeevani Hospital
        Lane, Erandwane, Pune 411004.
      </p>
    ),
  },
  {
    q: 'What can I use the space for?',
    a: (
      <p>
        The room is arranged nine ways: workshop, podcast studio, wellness
        session, photoshoot, exhibition, dinner, corporate meeting, performance
        and pop-up store. If your idea is not on that list, tell us anyway - the
        room has taken stranger shapes.
      </p>
    ),
  },
  {
    q: 'How do I book?',
    a: (
      <p>
        Through <a href="/booking" style={{ borderBottom: '1px solid currentColor' }}>Plan Your Experience</a> -
        five short questions covering what you are planning, roughly when, how
        many people and where to reach you. It takes about a minute, and your
        answers open in WhatsApp ready to send to us.
      </p>
    ),
  },
  {
    q: 'Do I pay anything when I send a request?',
    a: (
      <p>
        No. Sending a request does not book or charge anything - it starts a
        conversation. A person reads every one and replies to shape the details
        with you.
      </p>
    ),
  },
  {
    q: 'How many people does the space hold?',
    a: (
      <p>
        Capacity depends on the configuration and is being confirmed. Tell us your
        group size in your request and we will tell you exactly what works.
      </p>
    ),
  },
  {
    q: 'What is After Hours?',
    a: (
      <p>
        The Hour Edit&apos;s WhatsApp community. Members get first access to new
        experiences, exclusive invitations, behind-the-scenes updates and a say in
        what comes next.
      </p>
    ),
  },
  {
    q: 'How else can I reach you?',
    a: (
      <p>
        Email <a href="mailto:thehouredit.office@gmail.com" style={{ borderBottom: '1px solid currentColor' }}>thehouredit.office@gmail.com</a>,
        message us on <a href="https://www.instagram.com/the.hour.edit/" target="_blank" rel="noopener noreferrer" style={{ borderBottom: '1px solid currentColor' }}>Instagram</a>,
        or use the <a href="/contact" style={{ borderBottom: '1px solid currentColor' }}>contact form</a>.
      </p>
    ),
  },
];

export default function FaqsPage() {
  return (
    <>
      <SiteHeader active="faqs" />

      <main className="page-main" id="faqs-detail">

        <PageMasthead
          label="FAQs"
          headline={<>Questions,<br />answered.</>}
          intro="If yours isn't here, ask us directly - we would rather answer it properly than guess."
        />

        <section className="page-section" data-animate>
          <div className="container">
            <div className="faq-list">
              {FAQS.map((faq) => (
                <details className="faq-item" key={faq.q}>
                  <summary className="faq-item__q">
                    <span className="faq-item__mark" aria-hidden="true"></span>
                    {faq.q}
                  </summary>
                  <div className="faq-item__a">{faq.a}</div>
                </details>
              ))}
            </div>

            <p className="contact-note mt-2xl">
              More answers are on the way as details are confirmed - pricing,
              opening hours, catering and equipment among them.
            </p>
          </div>
        </section>

        <PageCta
          label="Still wondering?"
          headline={<>Ask us<br />directly.</>}
          href="/contact"
          action="Contact Us &rarr;"
        />

      </main>
    </>
  );
}
