import SiteHeader from '@/components/SiteHeader';
import PageMasthead from '@/components/PageMasthead';
import PageCta from '@/components/PageCta';
import { ROUTES } from '@/lib/routes';

export const metadata = {
  title: 'Host With Us - The Hour Edit | Pune',
  description:
    'Host workshops, launches, offsites and celebrations at The Hour Edit, Pune. A space for creators, brands, communities and individuals.',
};

/* Audiences and their use cases come straight from the requirements doc. */
const AUDIENCES = [
  {
    num: '01',
    name: 'For Creators',
    tagline: 'Teach, perform or curate.',
    uses: ['Workshops', 'Podcasts', 'Photoshoots', 'Content Creation', 'Exhibitions'],
    img: '/assets/photos/host-creators.jpg',
    /* Upright shot in a landscape frame: keep the two faces in view. */
    imgPosition: 'center 38%',
  },
  {
    num: '02',
    name: 'For Brands',
    tagline: 'Launch it somewhere people remember.',
    uses: ['Product Launches', 'Activations', 'PR Events', 'Networking'],
    img: '/assets/photos/host-brands.jpg',
    /* Centre on the lit display shelves. */
    imgPosition: 'center 48%',
  },
  {
    num: '03',
    name: 'For Communities',
    tagline: 'Bring your people together.',
    uses: ['Corporate Meetings', 'Offsites', 'Training Sessions', 'Team Building'],
    img: 'https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?auto=format&fit=crop&w=1200&q=80',
  },
  {
    num: '04',
    name: 'For Individuals',
    tagline: "Celebrate life's moments.",
    uses: ['Birthdays', 'Private Celebrations', 'Baby Showers', 'Anniversaries'],
    img: '/assets/photos/host-individuals.jpg',
  },
];

export default function HostPage() {
  return (
    <>
      <SiteHeader active="host" />

      <main className="page-main" id="host-detail">

        <PageMasthead
          label="Host With Us"
          headline={<>Your <span className="text-accent">idea</span>.<br />Our space.</>}
          intro="Tell us what you are planning and we will arrange the room around it. Nothing is booked or charged when you get in touch - it starts a conversation."
          aside={
            <>
              <span className="editorial-label">Where</span>
              <p className="contact-detail__value">
                Erandwane, Pune<br />
                6th floor, The Business Centre
              </p>
            </>
          }
        />

        {/* ================================================================
             Who hosts here
             ================================================================ */}
        <section className="page-section" data-animate>
          <div className="container">
            <div className="page-section__head">
              <span className="editorial-label">01 / Who hosts here</span>
              <h2 className="page-section__title">Four kinds of gathering</h2>
            </div>

            {/* Four cards, as the requirements doc asks for. Each is
                self-contained and picture-led so a visitor recognises
                themselves in one and reads only that. */}
            <div className="audience-grid">
              {AUDIENCES.map((audience) => (
                <article className="audience-card" key={audience.num}>
                  <div className="audience-card__media">
                    <img src={audience.img} alt={`${audience.name} at The Hour Edit`} style={audience.imgPosition ? { objectPosition: audience.imgPosition } : undefined} decoding="async" loading="lazy" />
                  </div>

                  <div className="audience-card__head">
                    <span className="audience-card__num">{audience.num}</span>
                    <h3 className="audience-card__title">{audience.name}</h3>
                  </div>

                  <p className="audience-card__tagline">{audience.tagline}</p>

                  <ul className="audience-card__uses">
                    {audience.uses.map((use) => (
                      <li key={use}>{use}</li>
                    ))}
                  </ul>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* ================================================================
             How it works — the five booking steps
             ================================================================ */}
        <section className="page-section" data-animate>
          <div className="container">
            <div className="page-section__head">
              <span className="editorial-label">02 / How it works</span>
              <h2 className="page-section__title">Five steps, one conversation</h2>
            </div>

            <div className="host-process-grid">

              <article className="process-step" style={{ animationDelay: '0s' }}>
                <div className="process-step__accent" aria-hidden="true"></div>
                <div className="process-step__content">
                  <div className="process-step__head">
                    <span className="process-step__num">01</span>
                  </div>
                  <h3 className="process-step__title">Purpose</h3>
                  <p className="process-step__desc">What are you planning? Workshop, photoshoot, celebration, wellness — pick one.</p>
                </div>
              </article>

              <article className="process-step" style={{ animationDelay: '0.1s' }}>
                <div className="process-step__accent" aria-hidden="true"></div>
                <div className="process-step__content">
                  <div className="process-step__head">
                    <span className="process-step__num">02</span>
                  </div>
                  <h3 className="process-step__title">Date &amp; Timing</h3>
                  <p className="process-step__desc">When are you thinking? A rough window is enough — nothing is locked in.</p>
                </div>
              </article>

              <article className="process-step" style={{ animationDelay: '0.2s' }}>
                <div className="process-step__accent" aria-hidden="true"></div>
                <div className="process-step__content">
                  <div className="process-step__head">
                    <span className="process-step__num">03</span>
                  </div>
                  <h3 className="process-step__title">Guests</h3>
                  <p className="process-step__desc">How many people? Approximate is completely fine.</p>
                </div>
              </article>

              <article className="process-step" style={{ animationDelay: '0.3s' }}>
                <div className="process-step__accent" aria-hidden="true"></div>
                <div className="process-step__content">
                  <div className="process-step__head">
                    <span className="process-step__num">04</span>
                  </div>
                  <h3 className="process-step__title">Contact Details</h3>
                  <p className="process-step__desc">Where can we reach you? Name, email, and optionally your phone.</p>
                </div>
              </article>

              <article className="process-step" style={{ animationDelay: '0.4s' }}>
                <div className="process-step__accent" aria-hidden="true"></div>
                <div className="process-step__content">
                  <div className="process-step__head">
                    <span className="process-step__num">05</span>
                  </div>
                  <h3 className="process-step__title">Review &amp; Send</h3>
                  <p className="process-step__desc">Check everything looks right and send. We read every request personally.</p>
                </div>
              </article>

            </div>
          </div>
        </section>

        <PageCta
          label="Have something in mind?"
          headline={<>Let&apos;s Plan<br />Your Hour.</>}
          href={ROUTES.spaceBooking}
          action="Plan Your Experience &rarr;"
        />

      </main>
    </>
  );
}
