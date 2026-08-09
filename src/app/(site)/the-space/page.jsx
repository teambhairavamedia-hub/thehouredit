import SiteHeader from '@/components/SiteHeader';
import PageMasthead from '@/components/PageMasthead';
import SpaceExplorer from '@/components/SpaceExplorer';

export const metadata = {
  title: 'The Space - Book The Hour Edit | Pune',
  description:
    'One room in Erandwane, Pune, arranged nine ways: workshop, podcast studio, wellness session, photoshoot, exhibition, dinner, corporate meeting, performance and pop-up store. Pick a setup and start your booking.',
};

export default function TheSpacePage() {
  return (
    <>
      <SiteHeader active="the-space" />

      <main className="page-main" id="space-detail">

        <PageMasthead
          label="The Space"
          headline={<>One space.<br />Many possibilities.</>}
          intro="A thoughtfully designed multipurpose experience space in Pune - a room that adapts to people’s purpose. Choose the setup you have in mind and start your booking from here."
          aside={
            <>
              <span className="editorial-label">Location</span>
              <span className="contact-detail__value">
                No. 601 &amp; 602, 6th floor,<br />
                The Business Centre, Sanjeevani Hospital Lane,<br />
                Erandwane, Pune 411004
              </span>
            </>
          }
        />

        {/* Explorer + booking starter */}
        <section className="page-section" data-animate>
          <div className="container">
            <SpaceExplorer />
          </div>
        </section>

        {/* ================================================================
             Plan & capacity
             ================================================================ */}
        <section className="page-section" data-animate>
          <div className="container">
            <div className="page-section__head">
              <span className="editorial-label">Plan &amp; Capacity</span>
              <h2 className="page-section__title">The room itself</h2>
            </div>

            <div className="grid-12">
              <div className="col-span-6">
                <div className="plan-frame">
                  <div className="plan-frame__note">
                    <span className="editorial-label">[ Space plan ]</span>
                    <p className="contact-note">
                      Floor plans are being drawn up. Ask us for the current layout
                      and we will send it across.
                    </p>
                  </div>
                </div>
              </div>

              <div className="col-span-5">
                <div className="spec-grid">
                  <div className="spec-item">
                    <span className="editorial-label">Configurations</span>
                    <div className="spec-item__value">Nine</div>
                  </div>
                  <div className="spec-item">
                    <span className="editorial-label">Capacity</span>
                    <div className="spec-item__value spec-item__value--pending">
                      To be confirmed
                    </div>
                  </div>
                  <div className="spec-item">
                    <span className="editorial-label">Floor</span>
                    <div className="spec-item__value">6th</div>
                  </div>
                  <div className="spec-item">
                    <span className="editorial-label">Location</span>
                    <div className="spec-item__value">Erandwane</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

      </main>
    </>
  );
}
