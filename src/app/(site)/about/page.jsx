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
             Our Philosophy
             ================================================================ */}
        <section className="page-section" data-animate>
          <div className="container">
            <div className="page-section__head">
              <span className="editorial-label">01 / Philosophy</span>
              <h2 className="page-section__title">Our Philosophy</h2>
            </div>

            <div className="grid-12">
              <div className="philosophy-pullquote">
                <p className="philosophy-statement editorial-heading">
                  <span className="text-accent">Time</span> is the one thing we all have.<br />
                  <span className="text-muted">
                    What we choose to do with it is what makes it <span style={{ color: 'var(--accent-brand)' }}>meaningful.</span>
                  </span>
                </p>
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
              <span className="editorial-label">02 / Why</span>
              <h2 className="page-section__title">Mission &amp; vision</h2>
            </div>

            <div className="mission-grid">
              <div className="mission-card">
                <div className="mission-card__accent"></div>
                <div className="mission-card__num" aria-hidden="true">01</div>
                <div className="mission-card__content">
                  <h3 className="mission-card__title">Mission</h3>
                  <p className="mission-card__desc">
                    To inspire people to make one hour of every day more meaningful
                    through creativity, connection, learning, celebration and
                    self-expression.
                  </p>
                </div>
                <div className="mission-card__grid-motif" aria-hidden="true">
                  <div className="cell"></div><div className="cell"></div><div className="cell active"></div>
                  <div className="cell"></div><div className="cell"></div><div className="cell"></div>
                  <div className="cell active"></div><div className="cell"></div><div className="cell"></div>
                </div>
              </div>

              <div className="mission-card">
                <div className="mission-card__accent"></div>
                <div className="mission-card__num" aria-hidden="true">02</div>
                <div className="mission-card__content">
                  <h3 className="mission-card__title">Vision</h3>
                  <p className="mission-card__desc">
                    To become a space where time is valued through memorable
                    experiences, meaningful connections and inspiring spaces.
                  </p>
                </div>
                <div className="mission-card__grid-motif" aria-hidden="true">
                  <div className="cell active"></div><div className="cell"></div><div className="cell"></div>
                  <div className="cell"></div><div className="cell active"></div><div className="cell"></div>
                  <div className="cell"></div><div className="cell"></div><div className="cell active"></div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ================================================================
             Founders
             ================================================================ */}
        <section className="page-section" data-animate>
          <div className="container">
            <div className="page-section__head">
              <span className="editorial-label">03 / The Team</span>
              <h2 className="page-section__title">Founders</h2>
            </div>

            <div className="founder-grid">
              <div className="founder-card">
                <div className="founder-photo">
                  <img src="https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=600&q=80" alt="Founder" loading="lazy" />
                  <span className="founder-photo__overlay"></span>
                </div>
                <div className="founder-info">
                  <span className="founder-name">Founder Name</span>
                  <span className="founder-role">Co-Founder</span>
                </div>
              </div>
              
              <div className="founder-card">
                <div className="founder-photo">
                  <img src="https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=600&q=80" alt="Founder" loading="lazy" />
                  <span className="founder-photo__overlay"></span>
                </div>
                <div className="founder-info">
                  <span className="founder-name">Founder Name</span>
                  <span className="founder-role">Co-Founder</span>
                </div>
              </div>

              <div className="founder-card">
                <div className="founder-photo">
                  <img src="https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=600&q=80" alt="Founder" loading="lazy" />
                  <span className="founder-photo__overlay"></span>
                </div>
                <div className="founder-info">
                  <span className="founder-name">Founder Name</span>
                  <span className="founder-role">Head of Operations</span>
                </div>
              </div>

              <div className="founder-card">
                <div className="founder-photo">
                  <img src="https://images.unsplash.com/photo-1573497019940-1c28c88b4f3e?auto=format&fit=crop&w=600&q=80" alt="Founder" loading="lazy" />
                  <span className="founder-photo__overlay"></span>
                </div>
                <div className="founder-info">
                  <span className="founder-name">Founder Name</span>
                  <span className="founder-role">Creative Director</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ================================================================
             Where to find us (Dark Section)
             ================================================================ */}
        <section className="page-section contact-dark-section" data-animate>
          <div className="container">
            <div className="grid-12">
              <div className="contact-dark-lead col-span-5">
                <span className="editorial-label">04 / Find us</span>
                <h2 className="contact-dark-title">Where we are</h2>
              </div>
              <div className="contact-dark-details col-span-6 col-start-7">
                <div className="dark-spec-row">
                  <span className="dark-spec-label">Address</span>
                  <span className="dark-spec-value">
                    No. 601 &amp; 602, 6th floor,<br />
                    The Business Centre, Sanjeevani Hospital Lane,<br />
                    Erandwane, Pune 411004
                  </span>
                </div>
                <div className="dark-spec-row">
                  <span className="dark-spec-label">Email</span>
                  <a href="mailto:thehouredit.office@gmail.com" className="dark-spec-value link-hover">
                    thehouredit.office@gmail.com
                  </a>
                </div>
                <div className="dark-spec-row">
                  <span className="dark-spec-label">Instagram</span>
                  <a
                    href="https://www.instagram.com/the.hour.edit/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="dark-spec-value link-hover"
                  >
                    @the.hour.edit
                  </a>
                </div>
              </div>
            </div>
          </div>
        </section>

        <PageCta
          label="Make time for something"
          headline="MAKE TIME FOR WHAT MATTERS,"
          href="/host"
          action="Host Your Idea"
          href2="/whats-happening"
          action2="Discover Experiences"
        />

      </main>
    </>
  );
}
