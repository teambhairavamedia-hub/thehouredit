import SiteHeader from '@/components/SiteHeader';
import PageMasthead from '@/components/PageMasthead';
import PageCta from '@/components/PageCta';

export const metadata = {
  title: 'Our Philosophy - The Hour Edit | Pune',
  description:
    'The Hour Edit is a thoughtfully designed multipurpose experience space in Pune where people gather to spend their time intentionally.',
};

export default function AboutPage() {
  return (
    <>
      <SiteHeader active="about" />

      <main className="page-main" id="about-detail">

        <PageMasthead
          label="Our Philosophy"
          headline={<>Time is the one thing<br />we all have.</>}
          intro="What we choose to do with it is what makes it meaningful."
          aside={
            <>
              <span className="editorial-label">Pune / India</span>
              <p className="contact-detail__value">
                Multipurpose experience space
              </p>
            </>
          }
        />

        {/* ================================================================
             What this is
             ================================================================ */}
        <section className="page-section" data-animate>
          <div className="container">
            <div className="page-section__head">
              <span className="editorial-label">01 / The Space</span>
              <h2 className="page-section__title">What this is</h2>
            </div>

            <div className="grid-12">
              <div className="col-span-7">
                <p>
                  The Hour Edit is a thoughtfully designed multipurpose experience
                  space in Pune where people gather to spend their time
                  intentionally. It is a destination for creativity, wellness,
                  learning, culture, community and celebration through curated
                  experiences, workshops, performances, private events and
                  collaborations. A space that adapts to people’s purpose.
                </p>
                <div className="mt-xl">
                  <a href="/#the-space" className="btn btn-secondary">See the nine configurations &rarr;</a>
                </div>
              </div>
              <div className="col-span-4">
                <div className="gallery-item" style={{ aspectRatio: '3 / 4' }}>
                  <img
                    src="https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80"
                    alt="The Hour Edit space in Erandwane, Pune"
                    decoding="async"
                    loading="lazy"
                  />
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ================================================================
             Our Philosophy
             ================================================================ */}
        <section className="page-section" data-animate>
          <div className="container">
            <div className="page-section__head">
              <span className="editorial-label">02 / Philosophy</span>
              <h2 className="page-section__title">Our Philosophy</h2>
            </div>

            <div className="grid-12">
              <p className="philosophy-statement editorial-heading">
                Time is the one thing we all have.<br />
                <span className="text-muted">What we choose to do with it is what makes it meaningful.</span>
              </p>
            </div>

            <div className="founder-grid">
              <div className="founder-card">
                <div className="founder-photo"><span className="founder-photo__mark">01</span></div>
                <span className="founder-name">Founder Name</span>
                <span className="founder-role">Title / Role</span>
              </div>
              <div className="founder-card">
                <div className="founder-photo"><span className="founder-photo__mark">02</span></div>
                <span className="founder-name">Founder Name</span>
                <span className="founder-role">Title / Role</span>
              </div>
              <div className="founder-card">
                <div className="founder-photo"><span className="founder-photo__mark">03</span></div>
                <span className="founder-name">Founder Name</span>
                <span className="founder-role">Title / Role</span>
              </div>
              <div className="founder-card">
                <div className="founder-photo"><span className="founder-photo__mark">04</span></div>
                <span className="founder-name">Founder Name</span>
                <span className="founder-role">Title / Role</span>
              </div>
            </div>
          </div>
        </section>

        {/* ================================================================
             Mission & Vision
             ================================================================ */}
        <section className="page-section" data-animate>
          <div className="container">
            <div className="page-section__head">
              <span className="editorial-label">03 / Why</span>
              <h2 className="page-section__title">Mission &amp; vision</h2>
            </div>

            <div className="index-list">
              <article className="index-row">
                <div className="index-row__num">01</div>
                <div className="index-row__body">
                  <h3 className="index-row__title">Mission</h3>
                  <p>
                    To inspire people to make one hour of every day more meaningful
                    through creativity, connection, learning, celebration and
                    self-expression.
                  </p>
                </div>
                <div></div>
              </article>

              <article className="index-row">
                <div className="index-row__num">02</div>
                <div className="index-row__body">
                  <h3 className="index-row__title">Vision</h3>
                  <p>
                    To become a space where time is valued through memorable
                    experiences, meaningful connections and inspiring spaces.
                  </p>
                </div>
                <div></div>
              </article>
            </div>
          </div>
        </section>

        {/* ================================================================
             Where to find us
             ================================================================ */}
        <section className="page-section" data-animate>
          <div className="container">
            <div className="page-section__head">
              <span className="editorial-label">04 / Find us</span>
              <h2 className="page-section__title">Where we are</h2>
            </div>

            <div className="spec-grid">
              <div className="spec-item">
                <span className="editorial-label">Address</span>
                <span className="contact-detail__value">
                  No. 601 &amp; 602, 6th floor,<br />
                  The Business Centre, Sanjeevani Hospital Lane,<br />
                  Erandwane, Pune 411004
                </span>
              </div>
              <div className="spec-item">
                <span className="editorial-label">Email</span>
                <a href="mailto:thehouredit.office@gmail.com" className="contact-detail__value">
                  thehouredit.office@gmail.com
                </a>
              </div>
              <div className="spec-item">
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
            </div>
          </div>
        </section>

        <PageCta
          label="Make time for something"
          headline={<>Your hour<br />matters.</>}
          href="/booking"
          action="Plan Your Experience &rarr;"
        />

      </main>
    </>
  );
}
