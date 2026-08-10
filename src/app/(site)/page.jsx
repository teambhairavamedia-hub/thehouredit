import SiteHeader from '@/components/SiteHeader';
import ScrollClock from '@/components/ScrollClock';

export default function HomePage() {
  return (
    <>
      {/* ====================================================================
           INTRO SPLASH SCREEN
           ==================================================================== */}
      <div id="intro-overlay" className="intro-overlay">
        <video
          id="intro-video"
          className="intro-video"
          src="/assets/video/intro-logo%20(online-video-cutter.com).mp4"
          autoPlay
          muted
          playsInline
          disablePictureInPicture
        ></video>
      </div>

      <ScrollClock />

      <SiteHeader />

      <main>

        {/* ====================================================================
             HERO SECTION
             ==================================================================== */}
        <section className="section hero-section" id="hero" data-section-label="01">
          <div className="container hero-container">

            <div className="grid-12 hero-grid">

              {/* Left: Editorial Content */}
              <div className="col-span-6 hero-content">

                <div className="hero-label-wrapper" data-hero-anim="label">
                  <span className="editorial-label">The Hour Edit <br />Pune / India</span>
                </div>

                <h1 className="hero-headline editorial-heading">
                  <div className="line-mask"><span data-hero-anim="title">Make Every <span className="text-accent">Hour</span></span></div>
                  <div className="line-mask"><span data-hero-anim="title">Count</span></div>
                </h1>

                <p className="hero-subhead" data-hero-anim="copy">
                  A versatile space for workshops, wellness, podcasts, photoshoots, private celebrations, brand launches, performances, community gatherings, and more.
                </p>

                <div className="hero-actions" data-hero-anim="copy">
                  <a href="/the-space" className="btn btn-primary">Explore The Space</a>
                  <a href="/booking" className="btn btn-secondary">Plan Your Experience</a>
                </div>

              </div>

              {/* Right: Architectural Visual */}
              <div className="col-span-6 hero-visual">

                <div className="hero-image-wrapper" data-hero-anim="image-mask">
                  <video 
                    src="/assets/video/hero_section_video.mp4" 
                    autoPlay 
                    loop 
                    muted 
                    playsInline 
                    className="hero-image" 
                    data-hero-anim="image-scale"
                  ></video>
                </div>

                {/* The Chosen Hour Grid Signature */}
                <div className="hero-grid-signature" data-hero-anim="grid">
                  <div className="the-grid the-grid--sm">
                    <div className="cell"></div><div className="cell"></div><div className="cell"></div>
                    <div className="cell"></div><div className="cell"></div><div className="cell"></div>
                    <div className="cell"></div><div className="cell"></div><div className="cell"></div>
                    <div className="cell active" data-hero-anim="grid-active"></div><div className="cell"></div><div className="cell"></div>
                  </div>
                  <span className="editorial-label hero-hour-label">The hour</span>
                </div>

              </div>

            </div>

            {/* Bottom Teaser Area */}
            <div className="hero-footer">
              <div className="hero-scroll-indicator">
                <span className="editorial-label">01 <br />Scroll to Explore</span>
                <div className="scroll-line">
                  <div className="scroll-line-inner"></div>
                </div>
              </div>

            </div>

          </div>
        </section>

        {/* ====================================================================
             THE SPACE — gateway to /the-space
             ==================================================================== */}
        <section className="section space-section" id="the-space" data-section-label="02">
          <div className="container">

            <div className="grid-12 space-grid">

              {/* Left: Visual Stage & Metadata */}
              <div className="col-span-7 space-visual-col">

                {/* Metadata top */}
                <div className="space-metadata-top" data-space-anim="fade">
                  <span className="editorial-label">Pune / India</span>
                  <span className="editorial-label">Multipurpose Experience Space</span>
                </div>

                {/* The Stage (Image + Grid Mask) */}
                <div className="space-stage" data-space-anim="image-mask">

                  {/* Configuration Images */}
                  <img src="https://images.unsplash.com/photo-1576267423048-15c0040fec78?auto=format&fit=crop&w=1200&q=80" alt="Workshop Setup" className="config-image active" data-img="workshop" />
                  <img src="https://images.unsplash.com/photo-1598488035139-bdbb2231ce04?auto=format&fit=crop&w=1200&q=80" alt="Podcast Studio Setup" className="config-image" data-img="podcast" />
                  <img src="https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?auto=format&fit=crop&w=1200&q=80" alt="Wellness Session" className="config-image" data-img="wellness" />
                  <img src="https://images.unsplash.com/photo-1588682283995-1f95db504ee8?auto=format&fit=crop&w=1200&q=80" alt="Photoshoot Setup" className="config-image" data-img="photoshoot" />
                  <img src="https://images.unsplash.com/photo-1531058020387-3be344556be6?auto=format&fit=crop&w=1200&q=80" alt="Exhibition Space" className="config-image" data-img="exhibition" />
                  <img src="https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1200&q=80" alt="Dinner Setup" className="config-image" data-img="dinner" />
                  <img src="https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=1200&q=80" alt="Corporate Meeting" className="config-image" data-img="corporate" />
                  <img src="https://images.unsplash.com/photo-1508700115892-45ecd05ae2ad?auto=format&fit=crop&w=1200&q=80" alt="Performance Space" className="config-image" data-img="performance" />
                  <img src="https://images.unsplash.com/photo-1581023773539-7815fa25d309?auto=format&fit=crop&w=1200&q=80" alt="Pop-up Store" className="config-image" data-img="popup" />

                  {/* Grid Mask Overlay for Transitions */}
                  <div className="space-grid-mask">
                    <div className="mask-cell"></div><div className="mask-cell"></div><div className="mask-cell"></div>
                    <div className="mask-cell"></div><div className="mask-cell"></div><div className="mask-cell"></div>
                    <div className="mask-cell"></div><div className="mask-cell"></div><div className="mask-cell"></div>
                    <div className="mask-cell"></div><div className="mask-cell"></div><div className="mask-cell"></div>
                  </div>

                </div>

              </div>

              {/* Right: Editorial Typography & Selector */}
              <div className="col-span-5 space-content">

                <div className="space-header" data-space-anim="reveal">
                  <span className="editorial-label">02 / The Space</span>
                  {/* Grid Signature inline */}
                  <div className="the-grid the-grid--sm" style={{ display: 'inline-flex', marginLeft: 'var(--space-md)', verticalAlign: 'middle' }}>
                    <div className="cell"></div><div className="cell"></div><div className="cell"></div>
                    <div className="cell"></div><div className="cell"></div><div className="cell"></div>
                    <div className="cell active"></div><div className="cell"></div><div className="cell"></div>
                    <div className="cell"></div><div className="cell"></div><div className="cell"></div>
                  </div>
                </div>

                <h2 className="editorial-heading space-headline">
                  <div className="line-mask"><span data-space-anim="title">One Space.</span></div>
                  <div className="line-mask"><span data-space-anim="title">Many</span></div>
                  <div className="line-mask"><span data-space-anim="title">Possibilities.</span></div>
                </h2>

                <p className="space-subhead mt-lg" data-space-anim="fade">
                  The Hour Edit is a thoughtfully designed multipurpose experience space in Pune - a space that adapts to people’s purpose.
                </p>

                {/* Configuration Selector */}
                <div className="config-selector mt-2xl" data-space-anim="fade">
                  <button className="config-item active" data-config="workshop">
                    <span className="config-indicator"></span> 01 Workshop
                  </button>
                  <button className="config-item" data-config="podcast">
                    <span className="config-indicator"></span> 02 Podcast Studio
                  </button>
                  <button className="config-item" data-config="wellness">
                    <span className="config-indicator"></span> 03 Wellness Session
                  </button>
                  <button className="config-item" data-config="photoshoot">
                    <span className="config-indicator"></span> 04 Photoshoot
                  </button>
                  <button className="config-item" data-config="exhibition">
                    <span className="config-indicator"></span> 05 Exhibition
                  </button>
                  <button className="config-item" data-config="dinner">
                    <span className="config-indicator"></span> 06 Dinner
                  </button>
                  <button className="config-item" data-config="corporate">
                    <span className="config-indicator"></span> 07 Corporate Meeting
                  </button>
                  <button className="config-item" data-config="performance">
                    <span className="config-indicator"></span> 08 Performance
                  </button>
                  <button className="config-item" data-config="popup">
                    <span className="config-indicator"></span> 09 Pop-up Store
                  </button>
                </div>

                <div className="mt-xl" data-space-anim="fade">
                  <a href="/the-space" className="btn btn-primary">Explore The Space</a>
                </div>

              </div>

            </div>

          </div>
        </section>

        {/* ====================================================================
             WHAT'S HAPPENING — gateway to /whats-happening
             ==================================================================== */}
        <section className="section event-section" id="experiences" data-section-label="03">
          <div className="container">

            {/* Header */}
            <div className="event-header" data-event-anim="reveal">
              <span className="editorial-label">03 / What&apos;s Happening</span>
              <h2 className="editorial-heading event-headline mt-md">
                What will you <br />make time for?
              </h2>
              <p className="event-subhead mt-md">
                Explore experiences, gatherings and moments happening at The Hour Edit.
              </p>
            </div>

            <div className="grid-12 event-layout mt-2xl">

              {/* Left: The Index */}
              <div className="col-span-8 event-list-col">

                {/* Selectors */}
                <div className="event-filters" data-event-anim="fade">
                  <div className="category-selector">
                    <button className="cat-btn active" data-cat="wellness">
                      <span className="grid-marker"></span> Wellness
                    </button>
                    <button className="cat-btn" data-cat="dance">
                      <span className="grid-marker"></span> Dance
                    </button>
                    <button className="cat-btn" data-cat="experiences">
                      <span className="grid-marker"></span> Experiences
                    </button>
                    <button className="cat-btn" data-cat="events">
                      <span className="grid-marker"></span> Events
                    </button>
                  </div>

                  <div className="timeframe-selector mt-lg">
                    <button className="time-btn active">Today</button>
                    <button className="time-btn">This Week</button>
                    <button className="time-btn">Coming Soon</button>
                  </div>
                </div>

                {/* The List */}
                <div className="event-list mt-2xl">

                  {/* Row 1 */}
                  <div className="event-row" data-event-anim="row" data-cat="wellness">
                    <div className="event-number">
                      <span>01</span>
                      <div className="event-clock" data-cell="0" aria-hidden="true"></div>
                    </div>
                    <div className="event-details">
                      <h3 className="event-title">Morning Movement</h3>
                      <div className="event-meta">
                        <span className="editorial-label">Wellness</span>
                        <span className="editorial-label">Sat / 10 Aug</span>
                        <span className="editorial-label">08:00</span>
                      </div>
                      <div className="event-expanded-content">
                        <p className="text-sm mt-sm">A quiet start to the day. Gentle flow followed by guided meditation.</p>
                        <a href="/booking" className="btn btn-secondary mt-md" style={{ padding: '0.5rem 1rem', fontSize: '0.7rem' }}>Book Experience</a>
                      </div>
                    </div>
                    <div className="event-badges">
                      <span className="editorial-label">Limited Seats</span>
                    </div>
                    <div className="event-image-container">
                      <img src="https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?auto=format&fit=crop&w=800&q=80" alt="Morning Movement" className="event-image" />
                    </div>
                  </div>

                  {/* Row 2 */}
                  <div className="event-row" data-event-anim="row" data-cat="experiences">
                    <div className="event-number">
                      <span>02</span>
                      <div className="event-clock" data-cell="1" aria-hidden="true"></div>
                    </div>
                    <div className="event-details">
                      <h3 className="event-title">Open Studio</h3>
                      <div className="event-meta">
                        <span className="editorial-label">Experience</span>
                        <span className="editorial-label">Sat / 10 Aug</span>
                        <span className="editorial-label">11:00</span>
                      </div>
                      <div className="event-expanded-content">
                        <p className="text-sm mt-sm">The space is open for independent work, quiet reading, and coffee.</p>
                        <a href="/booking" className="btn btn-secondary mt-md" style={{ padding: '0.5rem 1rem', fontSize: '0.7rem' }}>Reserve Spot</a>
                      </div>
                    </div>
                    <div className="event-badges"></div>
                    <div className="event-image-container">
                      <img src="https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=800&q=80" alt="Open Studio" className="event-image" />
                    </div>
                  </div>

                  {/* Row 3 */}
                  <div className="event-row" data-event-anim="row" data-cat="dance">
                    <div className="event-number">
                      <span>03</span>
                      <div className="event-clock" data-cell="2" aria-hidden="true"></div>
                    </div>
                    <div className="event-details">
                      <h3 className="event-title">Dance / The Hour</h3>
                      <div className="event-meta">
                        <span className="editorial-label">Dance</span>
                        <span className="editorial-label">Sun / 11 Aug</span>
                        <span className="editorial-label">17:00</span>
                      </div>
                      <div className="event-expanded-content">
                        <p className="text-sm mt-sm">Contemporary movement workshop exploring space and time.</p>
                        <a href="/booking" className="btn btn-secondary mt-md" style={{ padding: '0.5rem 1rem', fontSize: '0.7rem' }}>Book Experience</a>
                      </div>
                    </div>
                    <div className="event-badges"></div>
                    <div className="event-image-container">
                      <img src="https://images.unsplash.com/photo-1518834107812-67b0b7c58434?auto=format&fit=crop&w=800&q=80" alt="Dance" className="event-image" />
                    </div>
                  </div>

                </div>

                <div className="event-footer mt-2xl" data-event-anim="fade">
                  <a href="/whats-happening" className="btn btn-primary">View All Experiences</a>
                </div>

              </div>

              {/* Right: The Recommends */}
              <div className="col-span-3 col-start-10 recommends-col" data-event-anim="fade">

                <div className="recommends-block">
                  <div className="recommends-header">
                    <div className="the-grid the-grid--sm" style={{ display: 'inline-flex', verticalAlign: 'middle' }}>
                      <div className="cell active"></div><div className="cell"></div><div className="cell"></div>
                      <div className="cell"></div><div className="cell"></div><div className="cell"></div>
                      <div className="cell"></div><div className="cell"></div><div className="cell"></div>
                      <div className="cell"></div><div className="cell"></div><div className="cell"></div>
                    </div>
                    <span className="editorial-label ml-sm">The Recommends</span>
                  </div>

                  <div className="recommends-image-wrapper mt-md">
                    <img src="https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?auto=format&fit=crop&w=800&q=80" alt="Recommended Experience" className="recommends-image" />
                  </div>

                  <h3 className="recommends-title mt-md">Morning Movement</h3>
                  <p className="text-sm mt-sm text-secondary">A quiet start to the day. Gentle flow followed by guided meditation.</p>

                  <a href="/whats-happening" className="editorial-label mt-md" style={{ display: 'inline-block', borderBottom: '1px solid var(--text-primary)', color: 'var(--text-primary)' }}>Discover</a>
                </div>

              </div>

            </div>

          </div>
        </section>

        {/* ====================================================================
             HOST WITH US — gateway to /host
             ==================================================================== */}
        <section className="section host-section" id="host" data-section-label="04">
          <div className="container">

            <div className="grid-12 host-layout">

              {/* Left: Venue Stage */}
              <div className="col-span-7 host-visual-col" data-host-anim="fade">
                <div className="host-stage">
                  <img src="https://images.unsplash.com/photo-1576267423048-15c0040fec78?auto=format&fit=crop&w=1200&q=80" alt="Space for Creators" className="host-image active" data-img="creators" />
                  <img src="https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1200&q=80" alt="Space for Brands" className="host-image" data-img="brands" />
                  <img src="https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?auto=format&fit=crop&w=1200&q=80" alt="Space for Communities" className="host-image" data-img="communities" />
                  <img src="https://images.unsplash.com/photo-1531058020387-3be344556be6?auto=format&fit=crop&w=1200&q=80" alt="Space for Individuals" className="host-image" data-img="individuals" />

                  <div className="host-stage-overlay"></div>
                </div>
              </div>

              {/* Right: Audience Index & Header */}
              <div className="col-span-5 host-content-col">

                <div className="host-header" data-host-anim="reveal">
                  <span className="editorial-label">04 / Host With Us</span>
                  <h2 className="editorial-heading host-headline mt-md">
                    Your Idea.<br />Our Space.
                  </h2>
                </div>

                {/* Audience Accordion */}
                <div className="host-audience-index mt-2xl" data-host-anim="fade">

                  <button className="audience-item active" data-audience="creators">
                    <div className="audience-title-row">
                      <span className="audience-number">01</span>
                      <h3 className="audience-title">For Creators</h3>
                      <div className="host-grid-marker">
                        <div className="cell active"></div><div className="cell"></div><div className="cell"></div>
                        <div className="cell"></div><div className="cell"></div><div className="cell"></div>
                      </div>
                    </div>
                    <div className="audience-description">
                      <p className="text-sm mt-sm">Teach, perform or curate.</p>
                    </div>
                  </button>

                  <button className="audience-item" data-audience="brands">
                    <div className="audience-title-row">
                      <span className="audience-number">02</span>
                      <h3 className="audience-title">For Brands</h3>
                      <div className="host-grid-marker">
                        <div className="cell"></div><div className="cell active"></div><div className="cell"></div>
                        <div className="cell"></div><div className="cell"></div><div className="cell"></div>
                      </div>
                    </div>
                    <div className="audience-description">
                      <p className="text-sm mt-sm">Launches, activations, PR events and networking.</p>
                    </div>
                  </button>

                  <button className="audience-item" data-audience="communities">
                    <div className="audience-title-row">
                      <span className="audience-number">03</span>
                      <h3 className="audience-title">For Communities</h3>
                      <div className="host-grid-marker">
                        <div className="cell"></div><div className="cell"></div><div className="cell"></div>
                        <div className="cell active"></div><div className="cell"></div><div className="cell"></div>
                      </div>
                    </div>
                    <div className="audience-description">
                      <p className="text-sm mt-sm">Bring your people together.</p>
                    </div>
                  </button>

                  <button className="audience-item" data-audience="individuals">
                    <div className="audience-title-row">
                      <span className="audience-number">04</span>
                      <h3 className="audience-title">For Individuals</h3>
                      <div className="host-grid-marker">
                        <div className="cell"></div><div className="cell"></div><div className="cell"></div>
                        <div className="cell"></div><div className="cell"></div><div className="cell active"></div>
                      </div>
                    </div>
                    <div className="audience-description">
                      <p className="text-sm mt-sm">Celebrate life&apos;s moments.</p>
                    </div>
                  </button>

                </div>

              </div>

            </div>

            {/* Closing CTA */}
            <div className="host-cta-block mt-2xl text-center" data-host-anim="fade">
              <span className="editorial-label">Have something in mind?</span>
              <div className="mt-lg">
                <a href="/host" className="btn btn-primary">Host Now &rarr;</a>
              </div>
            </div>

          </div>
        </section>

        {/* ====================================================================
             STORIES FROM THE HOUR
             ==================================================================== */}
        <section className="section stories-section" id="stories" data-section-label="05">
          <div className="container">

            {/* Header */}
            <div className="stories-header" data-story-anim="reveal">
              <span className="editorial-label">05 / Stories From The Hour</span>
              <h2 className="editorial-heading stories-headline mt-md">
                Made time<br />meaningful.
              </h2>
              <p className="text-secondary mt-md max-w-sm">A few moments from the people who chose to spend their time here.</p>
            </div>

            {/* Featured Story Engine */}
            <div className="grid-12 mt-2xl stories-layout">

              {/* Left: Quote & Nav */}
              <div className="col-span-5 flex flex-col justify-between stories-content-col" data-story-anim="fade">

                <div className="story-content-wrapper">
                  <span className="editorial-label story-marker"><span className="text-accent">■</span> Stories</span>

                  <blockquote className="story-quote mt-xl">
                    &quot;The space made the evening feel entirely effortless.&quot;
                  </blockquote>

                  <div className="story-author mt-2xl">
                    <h4 className="font-display text-xl story-name">Sarah &amp; Michael</h4>
                    <span className="text-sm text-secondary story-role">Private Dinner Celebration</span>
                  </div>
                </div>

                {/* Minimal Slider Nav */}
                <div className="story-nav mt-2xl">
                  <div className="story-counter">
                    <span className="current">01</span> / <span className="total">03</span>
                  </div>
                  <div className="story-controls">
                    <button className="nav-btn prev" aria-label="Previous Story">&larr;</button>
                    <button className="nav-btn next" aria-label="Next Story">&rarr;</button>
                  </div>
                </div>

              </div>

              {/* Right: Visual Media */}
              <div className="col-span-6 col-start-7 stories-visual-col" data-story-anim="fade">
                <div className="story-media-container">
                  <img src="https://images.unsplash.com/photo-1519225421980-715cb0215aed?auto=format&fit=crop&w=1000&q=80" alt="Story 1" className="story-media active" data-index="1" />
                  <img src="https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?auto=format&fit=crop&w=1000&q=80" alt="Story 2" className="story-media" data-index="2" />
                  <img src="https://images.unsplash.com/photo-1544928147-79a2dbc1f389?auto=format&fit=crop&w=1000&q=80" alt="Story 3" className="story-media" data-index="3" />
                </div>
              </div>

            </div>

          </div>
        </section>

        {/* ====================================================================
             AFTER HOURS
             ==================================================================== */}
        <section className="section after-hours-section" id="after-hours" data-section-label="06">
          <div className="container">
            <div className="grid-12 after-hours-layout">

              {/* Left: Visual */}
              <div className="col-span-6 after-hours-visual" data-after-hours-anim="fade">
                <div className="after-hours-image-wrapper">
                  <img src="https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=1200&q=80" alt="The Hour Edit Community Gathering" className="after-hours-img" />

                  {/* Subtle Grid Signature */}
                  <div className="after-hours-grid-marker">
                    <div className="cell"></div><div className="cell"></div><div className="cell"></div><div className="cell"></div>
                    <div className="cell"></div><div className="cell"></div><div className="cell active"></div><div className="cell"></div>
                    <div className="cell"></div><div className="cell"></div><div className="cell"></div><div className="cell"></div>
                  </div>
                </div>
              </div>

              {/* Right: Text & CTA */}
              <div className="col-span-5 col-start-8 flex flex-col justify-center after-hours-content" data-after-hours-anim="fade">
                <span className="editorial-label">06 / After Hours</span>

                <h2 className="editorial-heading after-hours-headline mt-lg">
                  Don&apos;t just follow us.<br />
                  Be part of it.
                </h2>

                <p className="text-secondary mt-lg after-hours-copy">
                  Join After Hours, The Hour Edit&apos;s WhatsApp community, for first access to new experiences, exclusive invitations, behind-the-scenes updates, and opportunities to help shape what&apos;s coming next.
                  {' '}Be among the first to discover, connect, and make every hour count.
                </p>

                <div className="mt-2xl">
                  <a href="#" className="btn btn-primary" aria-label="Join The Hour Edit After Hours WhatsApp community">
                    Join After Hours &rarr;
                  </a>
                </div>
              </div>

            </div>
          </div>
        </section>

      </main>
    </>
  );
}
