import SiteHeader from '@/components/SiteHeader';
import ScrollClock from '@/components/ScrollClock';

export default function HomePage() {
  return (
    <>
      {/* ====================================================================
           INTRO SPLASH SCREEN
           ==================================================================== */}
      <div id="intro-overlay" className="intro-overlay">
        {/* preload="auto": this clip gates the reveal of the whole page, so it
            is the one video that genuinely belongs on the critical path. */}
        <video
          id="intro-video"
          className="intro-video"
          src="/assets/video/intro-logo%20(online-video-cutter.com).mp4"
          preload="auto"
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
                  <a href="#the-space" className="btn btn-primary">Explore The Space</a>
                  <a href="/booking" className="btn btn-secondary">Plan Your Experience</a>
                </div>

              </div>

              {/* Right: Architectural Visual */}
              <div className="col-span-6 hero-visual">

                <div className="hero-image-wrapper" data-hero-anim="image-mask">
                  {/* 51 MB, and it used to carry autoPlay with no preload or
                      poster — so every homepage load began pulling the whole
                      file immediately, starving the 317 KB intro clip of
                      bandwidth and leaving the page blank until the intro's
                      6.5s fallback fired.

                      preload="none" means nothing is fetched until we ask.
                      initHeroVideo() starts it once the page is up, so the
                      poster carries the hero and the video streams in behind
                      it. */}
                  <video
                    src="/assets/video/hero_section_video.mp4"
                    poster="/assets/photos/workshop.jpg"
                    preload="none"
                    loop
                    muted
                    playsInline
                    className="hero-image"
                    data-hero-anim="image-scale"
                    data-hero-video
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
             THE SPACE — configurations showcase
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
                  <img src="/assets/photos/workshop.jpg" alt="Workshop Setup" className="config-image active" data-img="workshop" decoding="async" fetchPriority="high" />
                  <img src="/assets/photos/podcast.jpg" alt="Podcast Studio Setup" className="config-image" data-img="podcast" decoding="async" loading="lazy" />
                  <img src="/assets/photos/wellness.jpg" alt="Wellness Session" className="config-image" data-img="wellness" decoding="async" loading="lazy" />
                  <img src="/assets/photos/photoshoot.jpg" alt="Photoshoot Setup" className="config-image" data-img="photoshoot" decoding="async" loading="lazy" />
                  <img src="/assets/photos/exhibition.jpg" alt="Exhibition Space" className="config-image" data-img="exhibition" decoding="async" loading="lazy" />
                  <img src="/assets/photos/dinner.jpg" alt="Dinner Setup" className="config-image" data-img="dinner" decoding="async" loading="lazy" />
                  <img src="/assets/photos/corporate_meeting.jpg" alt="Corporate Meeting" className="config-image" data-img="corporate" decoding="async" loading="lazy" />
                  <img src="/assets/photos/performance.jpg" alt="Performance Space" className="config-image" data-img="performance" decoding="async" loading="lazy" />
                  <img src="/assets/photos/pop-up.jpg" alt="Pop-up Store" className="config-image" data-img="popup" decoding="async" loading="lazy" />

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
                  <a href="#plan-capacity" className="btn btn-primary">Plan &amp; Capacity</a>
                </div>

              </div>

            </div>

          </div>
        </section>

        {/* ====================================================================
             PLAN & CAPACITY
             ==================================================================== */}
        <section className="section plan-capacity-section" id="plan-capacity" data-section-label="02b">
          <div className="container">

            <div className="page-section__head">
              <span className="editorial-label">Plan &amp; Capacity</span>
              <h2 className="page-section__title">The room itself</h2>
            </div>

            <div className="grid-12 room-layout">
              {/* Left: SVG Floor Plan */}
              <div className="col-span-7 room-plan-col">
                <div className="room-plan">
                  <svg className="room-plan__svg" viewBox="0 0 600 420" fill="none" xmlns="http://www.w3.org/2000/svg">
                    {/* Grid background lines */}
                    <defs>
                      <pattern id="roomGrid" width="30" height="30" patternUnits="userSpaceOnUse">
                        <path d="M 30 0 L 0 0 0 30" fill="none" stroke="var(--border-light, #e0ddd8)" strokeWidth="0.5" opacity="0.5" />
                      </pattern>
                    </defs>
                    <rect width="600" height="420" fill="url(#roomGrid)" />

                    {/* Main hall outline */}
                    <rect className="room-plan__wall room-plan__wall--main" x="60" y="40" width="340" height="260" rx="2" />
                    {/* Main hall fill — deep red accent area */}
                    <rect className="room-plan__fill" x="61" y="41" width="338" height="258" rx="2" />

                    {/* Stage area */}
                    <rect className="room-plan__wall" x="80" y="60" width="120" height="80" rx="1" />
                    <text className="room-plan__label" x="140" y="105">STAGE</text>

                    {/* Seating zone */}
                    <rect className="room-plan__wall room-plan__wall--dashed" x="80" y="160" width="200" height="120" rx="1" />
                    <text className="room-plan__label" x="180" y="225">MAIN HALL</text>

                    {/* Lounge nook */}
                    <rect className="room-plan__wall" x="300" y="60" width="80" height="100" rx="1" />
                    <text className="room-plan__label" x="340" y="115">LOUNGE</text>

                    {/* Kitchen / bar */}
                    <rect className="room-plan__wall" x="420" y="40" width="140" height="140" rx="2" />
                    <text className="room-plan__label" x="490" y="115">KITCHEN</text>
                    {/* Counter line */}
                    <line className="room-plan__wall" x1="420" y1="130" x2="560" y2="130" />

                    {/* Corridor */}
                    <rect className="room-plan__wall room-plan__wall--dashed" x="420" y="190" width="140" height="40" rx="1" />
                    <text className="room-plan__label room-plan__label--sm" x="490" y="214">CORRIDOR</text>

                    {/* Restrooms */}
                    <rect className="room-plan__wall" x="420" y="240" width="65" height="60" rx="1" />
                    <text className="room-plan__label room-plan__label--sm" x="452" y="275">WC</text>
                    <rect className="room-plan__wall" x="495" y="240" width="65" height="60" rx="1" />
                    <text className="room-plan__label room-plan__label--sm" x="527" y="275">WC</text>

                    {/* Terrace */}
                    <rect className="room-plan__wall room-plan__wall--terrace" x="60" y="320" width="500" height="70" rx="2" />
                    <text className="room-plan__label" x="310" y="360">TERRACE</text>

                    {/* Entry marker */}
                    <line className="room-plan__entry" x1="395" y1="300" x2="425" y2="300" />
                    <text className="room-plan__label room-plan__label--sm room-plan__label--accent" x="410" y="315">ENTRY</text>

                    {/* Dimension lines */}
                    <line className="room-plan__dim" x1="60" y1="405" x2="400" y2="405" />
                    <text className="room-plan__label room-plan__label--dim" x="230" y="418">~ 18 m</text>
                    <line className="room-plan__dim" x1="575" y1="40" x2="575" y2="390" />
                    <text className="room-plan__label room-plan__label--dim" x="585" y="215" transform="rotate(90,585,215)">~ 22 m</text>
                  </svg>

                  {/* Corner grid markers */}
                  <div className="room-plan__grid-marker room-plan__grid-marker--tl">
                    <div className="cell"></div><div className="cell active"></div><div className="cell"></div>
                  </div>
                  <div className="room-plan__grid-marker room-plan__grid-marker--br">
                    <div className="cell"></div><div className="cell"></div><div className="cell active"></div>
                  </div>
                </div>
              </div>

              {/* Right: Vertical Stats */}
              <div className="col-span-4 col-start-9 room-stats-col">
                <div className="room-stats">
                  <div className="room-stats__item">
                    <span className="room-stats__label">Total Area</span>
                    <span className="room-stats__value">2,400 sq ft</span>
                  </div>
                  <div className="room-stats__item">
                    <span className="room-stats__label">Configurations</span>
                    <span className="room-stats__value">Nine</span>
                  </div>
                  <div className="room-stats__item">
                    <span className="room-stats__label">Capacity</span>
                    <span className="room-stats__value room-stats__value--muted">To be confirmed</span>
                  </div>
                  <div className="room-stats__item">
                    <span className="room-stats__label">Floor</span>
                    <span className="room-stats__value">6th</span>
                  </div>
                  <div className="room-stats__item">
                    <span className="room-stats__label">Location</span>
                    <span className="room-stats__value">Erandwane</span>
                  </div>
                  <div className="room-stats__item room-stats__item--last">
                    <span className="room-stats__label">Ceiling Height</span>
                    <span className="room-stats__value">12 ft</span>
                  </div>
                </div>
              </div>
            </div>

          </div>
        </section>

        {/* ====================================================================
             HOST WITH US — gateway to /host
             ==================================================================== */}
        <section className="section host-section" id="host" data-section-label="03">
          <div className="container">

            <div className="grid-12 host-layout">

              {/* Left: Audience Index & Header */}
              <div className="col-span-5 host-content-col">

                <div className="host-header" data-host-anim="reveal">
                  <span className="editorial-label">03 / Host With Us</span>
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

              {/* Right: Venue Stage */}
              <div className="col-span-6 col-start-7 host-visual-col" data-host-anim="fade">
                <div className="host-stage">
                  <img src="https://images.unsplash.com/photo-1576267423048-15c0040fec78?auto=format&fit=crop&w=1200&q=80" alt="Space for Creators" className="host-image active" data-img="creators" decoding="async" />
                  <img src="https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1200&q=80" alt="Space for Brands" className="host-image" data-img="brands" decoding="async" loading="lazy" />
                  <img src="https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?auto=format&fit=crop&w=1200&q=80" alt="Space for Communities" className="host-image" data-img="communities" decoding="async" loading="lazy" />
                  <img src="https://images.unsplash.com/photo-1531058020387-3be344556be6?auto=format&fit=crop&w=1200&q=80" alt="Space for Individuals" className="host-image" data-img="individuals" decoding="async" loading="lazy" />

                  <div className="host-stage-overlay"></div>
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
             MEET OUR COMMUNITY
             ==================================================================== */}
        <section className="section community-section" id="community" data-section-label="04">
          <div className="container">

            <div className="community-header" data-community-anim="reveal">
              <span className="editorial-label">04 / Meet Our Community</span>
              <div className="the-grid the-grid--sm" style={{ display: 'inline-flex', marginLeft: 'var(--space-md)', verticalAlign: 'middle' }}>
                <div className="cell"></div><div className="cell"></div><div className="cell"></div>
                <div className="cell active"></div><div className="cell"></div><div className="cell"></div>
                <div className="cell"></div><div className="cell"></div><div className="cell"></div>
                <div className="cell"></div><div className="cell"></div><div className="cell"></div>
              </div>
            </div>

            <h2 className="editorial-heading community-headline mt-md" data-community-anim="reveal">
              The People Who Bring<br />The Space To Life.
            </h2>

          </div>

          {/* Full-width image reel — overflows the container intentionally */}
          <div className="community-reel-wrapper mt-2xl" data-community-anim="fade">
            <div className="community-reel" data-community-scroll>

              <div className="community-reel__img community-reel__img--tall">
                <img src="https://images.unsplash.com/photo-1531123897727-8f129e1688ce?auto=format&fit=crop&w=600&q=80" alt="Community" loading="lazy" decoding="async" />
              </div>
              <div className="community-reel__img community-reel__img--wide">
                <img src="https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=900&q=80" alt="Community" loading="lazy" decoding="async" />
              </div>
              <div className="community-reel__img community-reel__img--square">
                <img src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=600&q=80" alt="Community" loading="lazy" decoding="async" />
              </div>
              <div className="community-reel__img community-reel__img--tall">
                <img src="https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=600&q=80" alt="Community" loading="lazy" decoding="async" />
              </div>
              <div className="community-reel__img community-reel__img--wide">
                <img src="https://images.unsplash.com/photo-1556761175-5973dc0f32e7?auto=format&fit=crop&w=900&q=80" alt="Community" loading="lazy" decoding="async" />
              </div>
              <div className="community-reel__img community-reel__img--square">
                <img src="https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&w=600&q=80" alt="Community" loading="lazy" decoding="async" />
              </div>
              <div className="community-reel__img community-reel__img--tall">
                <img src="https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=600&q=80" alt="Community" loading="lazy" decoding="async" />
              </div>
              <div className="community-reel__img community-reel__img--wide">
                <img src="https://images.unsplash.com/photo-1529156069898-49953e39b3ac?auto=format&fit=crop&w=900&q=80" alt="Community" loading="lazy" decoding="async" />
              </div>
              <div className="community-reel__img community-reel__img--square">
                <img src="https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=600&q=80" alt="Community" loading="lazy" decoding="async" />
              </div>
              <div className="community-reel__img community-reel__img--tall">
                <img src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=600&q=80" alt="Community" loading="lazy" decoding="async" />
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
                  <img src="https://images.unsplash.com/photo-1519225421980-715cb0215aed?auto=format&fit=crop&w=1000&q=80" alt="Story 1" className="story-media active" data-index="1" decoding="async" />
                  <img src="https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?auto=format&fit=crop&w=1000&q=80" alt="Story 2" className="story-media" data-index="2" decoding="async" loading="lazy" />
                  <img src="https://images.unsplash.com/photo-1544928147-79a2dbc1f389?auto=format&fit=crop&w=1000&q=80" alt="Story 3" className="story-media" data-index="3" decoding="async" loading="lazy" />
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
                  <img src="https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=1200&q=80" alt="The Hour Edit Community Gathering" className="after-hours-img" decoding="async" loading="lazy" />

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
                  <a href="https://chat.whatsapp.com/" target="_blank" rel="noopener noreferrer" className="btn btn-primary" aria-label="Join The Hour Edit After Hours WhatsApp community">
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
