import SiteHeader from '@/components/SiteHeader';
import PageMasthead from '@/components/PageMasthead';
import PageCta from '@/components/PageCta';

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
    img: 'https://images.unsplash.com/photo-1576267423048-15c0040fec78?auto=format&fit=crop&w=1200&q=80',
  },
  {
    num: '02',
    name: 'For Brands',
    tagline: 'Launch it somewhere people remember.',
    uses: ['Product Launches', 'Activations', 'PR Events', 'Networking'],
    img: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1200&q=80',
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
    img: 'https://images.unsplash.com/photo-1531058020387-3be344556be6?auto=format&fit=crop&w=1200&q=80',
  },
];

export default function HostPage() {
  return (
    <>
      <SiteHeader active="host" />

      <main className="page-main" id="host-detail">

        <PageMasthead
          label="Host With Us"
          headline={<>Your idea.<br />Our space.</>}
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
                    <img src={audience.img} alt={`${audience.name} at The Hour Edit`} decoding="async" loading="lazy" />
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
             How it works
             ================================================================ */}
        <section className="page-section" data-animate>
          <div className="container">
            <div className="page-section__head">
              <span className="editorial-label">02 / How it works</span>
              <h2 className="page-section__title">Four steps, no paperwork</h2>
            </div>

            <div className="index-list">
              <article className="index-row">
                <div className="index-row__num">01</div>
                <div className="index-row__body">
                  <h3 className="index-row__title">Tell us the idea</h3>
                  <p>Five short questions - what, when, how many, and where to reach you.</p>
                </div>
                <div></div>
              </article>
              <article className="index-row">
                <div className="index-row__num">02</div>
                <div className="index-row__body">
                  <h3 className="index-row__title">We get in touch</h3>
                  <p>A person reads every request. We reply with what the room can do for it.</p>
                </div>
                <div></div>
              </article>
              <article className="index-row">
                <div className="index-row__num">03</div>
                <div className="index-row__body">
                  <h3 className="index-row__title">Shape the details together</h3>
                  <p>Layout, timing and anything the space needs to bring in.</p>
                </div>
                <div></div>
              </article>
              <article className="index-row">
                <div className="index-row__num">04</div>
                <div className="index-row__body">
                  <h3 className="index-row__title">Your experience</h3>
                  <p>The room is arranged and yours for the hours you booked.</p>
                </div>
                <div></div>
              </article>
            </div>
          </div>
        </section>

        <PageCta
          label="Have something in mind?"
          headline={<>Let&apos;s make<br />your hour.</>}
          href="/booking"
          action="Plan Your Experience &rarr;"
        />

      </main>
    </>
  );
}
