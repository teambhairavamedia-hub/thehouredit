/* ==========================================================================
   THE HOUR EDIT — GSAP + LENIS SMOOTH SCROLL + SPLITTYPE MOTION ENGINE
   Phase 10 "Premium Editorial Footer" & Full Experience Engine
   ========================================================================== */

(function (global) {
  'use strict';

  if (typeof gsap === 'undefined') {
    console.warn('GSAP is required for The Hour Edit animation framework.');
    return;
  }

  if (typeof ScrollTrigger !== 'undefined') {
    gsap.registerPlugin(ScrollTrigger);
  }

  let lenisInstance = null;

  const DynamicExperienceImages = [
    { tag: '@pottery', img: 'https://images.unsplash.com/photo-1513364776144-60967b0f800f?auto=format&fit=crop&w=600&q=80' },
    { tag: '@breathwork', img: 'https://images.unsplash.com/photo-1545205597-3d9d02c29597?auto=format&fit=crop&w=600&q=80' },
    { tag: '@recording', img: 'https://images.unsplash.com/photo-1478737270239-2f02b77fc618?auto=format&fit=crop&w=600&q=80' },
    { tag: '@portrait', img: 'https://images.unsplash.com/photo-1537633552985-df8429e8048b?auto=format&fit=crop&w=600&q=80' },
    { tag: '@supperclub', img: 'https://images.unsplash.com/photo-1530103862676-de8c9debad1d?auto=format&fit=crop&w=600&q=80' },
    { tag: '@offsites', img: 'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&w=600&q=80' }
  ];

  const TransformationsData = [
    {
      id: 'workshop',
      label: 'Workshop',
      badge: 'SETUP 01 • WORKSHOP ATELIER',
      title: 'Tactile Workshop & Clay Studio',
      desc: 'Modular oak tables, daylight studio rigs, and hands-on masterclass equipment for ceramic, art, and maker sessions.',
      capacity: '40 Guests'
    },
    {
      id: 'podcast',
      label: 'Podcast',
      badge: 'SETUP 02 • AUDIO SUITE',
      title: 'Broadcast Podcast & Sound Suite',
      desc: 'Acoustically damped timber lounge with multi-mic arrays, warm ambient accent lighting, and direct voice recording rigs.',
      capacity: '6 Guests'
    },
    {
      id: 'wellness',
      label: 'Wellness',
      badge: 'SETUP 03 • SOUND SANCTUARY',
      title: 'Morning Yoga & Sound Bath',
      desc: 'A serene open floor plan cleared for mat work, acoustic gongs, meditation pillows, and soft morning sunlight.',
      capacity: '35 Guests'
    },
    {
      id: 'photoshoot',
      label: 'Photoshoot',
      badge: 'SETUP 04 • DAYLIGHT ATELIER',
      title: 'Editorial Fashion & Portrait Studio',
      desc: 'Seamless backdrop stands, natural light diffusers, and privacy suites tailored for brand lookbooks and portrait photography.',
      capacity: '15 Guests'
    },
    {
      id: 'exhibition',
      label: 'Exhibition',
      badge: 'SETUP 05 • ART GALLERY',
      title: 'Minimalist Art & Sculptural Showcase',
      desc: 'Gallery-track spotlighting, pristine white partition walls, and floating pedestals curated for artist exhibitions.',
      capacity: '50 Guests'
    },
    {
      id: 'supperclub',
      label: 'Supper Club',
      badge: 'SETUP 06 • INTIMATE DINING',
      title: 'Candlelight Supper Club & Dining',
      desc: 'Grand long communal table setting, intimate mood lighting, and chef plating station for private culinary evenings.',
      capacity: '24 Guests'
    },
    {
      id: 'corporate',
      label: 'Corporate',
      badge: 'SETUP 07 • EXECUTIVE RETREAT',
      title: 'Strategy Salon & Leadership Offsite',
      desc: 'Integrated projection displays, breakout seating modules, and private espresso service for high-alignment executive sessions.',
      capacity: '25 Guests'
    },
    {
      id: 'performance',
      label: 'Performance',
      badge: 'SETUP 08 • ACOUSTIC STAGE',
      title: 'Acoustic Music & Spoken Word Stage',
      desc: 'Tiered intimacy seating around a warm wooden spotlight stage designed for unplugged music sessions and poetry.',
      capacity: '60 Guests'
    },
    {
      id: 'popup',
      label: 'Pop-up Store',
      badge: 'SETUP 09 • BRAND SHOWCASE',
      title: 'Modular Retail & Fashion Pop-up',
      desc: 'Freestanding clothing racks, boutique display shelving, and welcoming entrance desk for limited brand pop-ups.',
      capacity: '40 Guests'
    },
    {
      id: 'community',
      label: 'Community',
      badge: 'SETUP 10 • COMMUNITY MIXER',
      title: 'Open Lounge & Founders Gathering',
      desc: 'Fluid coffee bar arrangement, ambient lounge seating, and open networking floor where creators meet and connect.',
      capacity: '70 Guests'
    }
  ];

  const Motion = {
    init: function () {
      this.initLenisSmoothScroll();
      this.initSplitTypography();
      this.initPalletRossIntegratedStory();
      this.initOneSpaceTransformStory();
      this.initSpendYourTimeGallery();
      this.initHostWithUsAccordion();
      this.initCommunityFloatingWall();
      this.initStoriesFromTheHour();
      this.initAfterHoursCommunity();
      this.initEditorialFooter();
      this.initAutoReveals();
      this.initParallaxImages();
      this.initImageMasks();
      this.initCardScatter();
      this.initHorizontalScroll();
      this.initMouseParallax();

      window.addEventListener('load', () => {
        ScrollTrigger.refresh();
      });

      console.log('✨ Lenis + GSAP Phase 10 Editorial Engine Active');
    },

    /* ------------------------------------------------------------------------
       1. LENIS SMOOTH SCROLL INTEGRATION
       ------------------------------------------------------------------------ */
    /* ------------------------------------------------------------------------
       1. LENIS SMOOTH SCROLL INTEGRATION
       ------------------------------------------------------------------------ */
    initLenisSmoothScroll: function () {
      if (typeof Lenis === 'undefined') return;

      lenisInstance = new Lenis({
        duration: 1.0,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        smoothWheel: true,
        wheelMultiplier: 0.95,
        touchMultiplier: 1.5,
      });

      lenisInstance.on('scroll', ScrollTrigger.update);

      gsap.ticker.add((time) => {
        lenisInstance.raf(time * 1000);
      });

      gsap.ticker.lagSmoothing(1000, 16);
      global.lenis = lenisInstance;
    },

    /* ------------------------------------------------------------------------
       2. SPLITTYPE EDITORIAL TYPOGRAPHY SPLITTING
       ------------------------------------------------------------------------ */
    initSplitTypography: function () {
      if (typeof SplitType === 'undefined') return;

      const splitHeadings = document.querySelectorAll('.hero-pallet-title, .pallet-left-title, .section-title, .host-cta-title, .quote-editorial-text, .after-hours-title, .footer-main-title');
      splitHeadings.forEach((el) => {
        new SplitType(el, { types: 'lines, words' });
      });
    },

    /* ------------------------------------------------------------------------
       3. PALLET ROSS INTEGRATED PINNED STORY ENGINE
       ------------------------------------------------------------------------ */
    initPalletRossIntegratedStory: function () {
      const pinWrapper = document.getElementById('palletHeroPin');
      const cards = document.querySelectorAll('.deck-card');
      const heroCenterText = document.querySelector('.pallet-top-center-hero');
      const heroTitle = document.querySelector('.hero-pallet-title');
      const heroBottomText = document.querySelector('.hero-pallet-content-bottom');
      const leftContentStage = document.querySelector('.pallet-left-content-stage');

      if (!pinWrapper || !cards.length) return;

      gsap.set(cards, {
        x: 0,
        y: 0,
        rotation: (i) => (i === 0 ? -4 : 0),
        scale: 0.95,
        zIndex: (i) => i + 1,
        transformOrigin: '50% 150%'
      });

      const getSplitLayoutTargets = () => {
        const vw = Math.min(window.innerWidth, 1440);
        const isMobile = window.innerWidth < 860;
        const baseX = isMobile ? 0 : Math.min(vw * 0.12, 160);

        return [
          { x: baseX - 120, y: 90,  rot: -12, scale: 0.90 },
          { x: baseX - 30,  y: 65,  rot: -6,  scale: 0.93 },
          { x: baseX + 60,  y: 40,  rot: -1,  scale: 0.96 },
          { x: baseX + 150, y: 20,  rot: 4,   scale: 0.98 },
          { x: baseX + 240, y: 5,   rot: 9,   scale: 1.00 },
          { x: baseX + 330, y: -10, rot: 14,  scale: 0.96 }
        ];
      };

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: pinWrapper,
          start: 'top top',
          end: '+=150%',
          pin: true,
          anticipatePin: 1,
          scrub: 0.6,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            if (self.progress > 0.15) {
              heroTitle.classList.add('completed');
              cards.forEach((c) => c.classList.add('fanned'));
            } else {
              heroTitle.classList.remove('completed');
              cards.forEach((c) => c.classList.remove('fanned'));
            }
          }
        }
      });

      const fanTopTargets = [
        { x: -380, y: 18, rot: -18, scale: 0.94 },
        { x: -225, y: 2,  rot: -10, scale: 0.97 },
        { x: -75,  y: -8, rot: -3,  scale: 1.00 },
        { x: 75,   y: -8, rot: 3,   scale: 1.00 },
        { x: 225,  y: 2,  rot: 10,  scale: 0.97 },
        { x: 380,  y: 18, rot: 18,  scale: 0.94 }
      ];

      cards.forEach((card, index) => {
        const target = fanTopTargets[index % fanTopTargets.length];
        tl.to(
          card,
          {
            x: target.x,
            y: target.y,
            rotation: target.rot,
            scale: target.scale,
            duration: 0.5,
            ease: 'power2.out'
          },
          0.1 + index * 0.02
        );
      });

      gsap.set(heroBottomText, { opacity: 1, y: 0, pointerEvents: 'auto' });

      tl.to([heroCenterText, heroBottomText], { opacity: 0, y: -30, pointerEvents: 'none', duration: 0.35 }, 0.65);

      if (leftContentStage) {
        tl.fromTo(
          leftContentStage,
          { opacity: 0, y: 40, pointerEvents: 'none' },
          { opacity: 1, y: 0, pointerEvents: 'auto', duration: 0.5, ease: 'power2.out' },
          0.65
        );
      }

      const splitTargets = getSplitLayoutTargets();
      cards.forEach((card, index) => {
        const target = splitTargets[index % splitTargets.length];
        tl.to(
          card,
          {
            x: target.x,
            y: target.y,
            rotation: target.rot,
            scale: target.scale,
            duration: 0.6,
            ease: 'power2.inOut'
          },
          0.7 + index * 0.03
        );
      });

      tl.to(
        cards,
        {
          opacity: 0.98,
          duration: 0.3,
          onStart: () => {
            cards.forEach((c, i) => {
              const item = DynamicExperienceImages[i % DynamicExperienceImages.length];
              const img = c.querySelector('img');
              const pill = c.querySelector('.deck-card-pill');
              if (img && item) img.src = item.img;
              if (pill && item) pill.textContent = item.tag;
            });
          }
        },
        1.2
      );
    },

    /* ------------------------------------------------------------------------
       4. PHASE 4: TRANSFORMATION CANVAS
       ------------------------------------------------------------------------ */
    initOneSpaceTransformStory: function () {
      const container = document.getElementById('oneSpaceTransformPin');
      if (!container) return;

      const slideLayers = container.querySelectorAll('.transform-slide-layer');
      const navItems = container.querySelectorAll('.transform-nav-item');
      const infoKicker = container.querySelector('#transformBadge');
      const infoTitle = container.querySelector('#transformTitle');
      const infoDesc = container.querySelector('#transformDesc');
      const infoCapacity = container.querySelector('#transformCapacity');

      if (!slideLayers.length || !navItems.length) return;

      let currentIndex = 0;
      let autoPlayInterval = null;

      const updateTransformation = (index) => {
        if (index === currentIndex && slideLayers[index].classList.contains('active')) return;
        currentIndex = index;

        slideLayers.forEach((layer, idx) => {
          layer.classList.toggle('active', idx === index);
        });

        navItems.forEach((nav, idx) => {
          nav.classList.toggle('active', idx === index);
        });

        const activeData = TransformationsData[index];
        if (activeData) {
          gsap.to([infoKicker, infoTitle, infoDesc, infoCapacity], {
            opacity: 0,
            y: -6,
            duration: 0.2,
            onComplete: () => {
              if (infoKicker) infoKicker.textContent = activeData.badge;
              if (infoTitle) infoTitle.textContent = activeData.title;
              if (infoDesc) infoDesc.textContent = activeData.desc;
              if (infoCapacity) infoCapacity.textContent = `Capacity: ${activeData.capacity}`;

              gsap.to([infoKicker, infoTitle, infoDesc, infoCapacity], {
                opacity: 1,
                y: 0,
                duration: 0.3,
                stagger: 0.04,
                ease: 'power2.out'
              });
            }
          });
        }
      };

      navItems.forEach((item, index) => {
        item.addEventListener('mouseenter', () => {
          updateTransformation(index);
          pauseAutoPlay();
        });

        item.addEventListener('click', () => {
          updateTransformation(index);
          pauseAutoPlay();
        });
      });

      const startAutoPlay = () => {
        if (autoPlayInterval) clearInterval(autoPlayInterval);
        autoPlayInterval = setInterval(() => {
          const nextIndex = (currentIndex + 1) % TransformationsData.length;
          updateTransformation(nextIndex);
        }, 3500);
      };

      const pauseAutoPlay = () => {
        if (autoPlayInterval) clearInterval(autoPlayInterval);
      };

      container.addEventListener('mouseenter', pauseAutoPlay);
      container.addEventListener('mouseleave', startAutoPlay);

      updateTransformation(0);
      startAutoPlay();
    },

    /* ------------------------------------------------------------------------
       5. PHASE 5: DISCOVERY GALLERY
       ------------------------------------------------------------------------ */
    initSpendYourTimeGallery: function () {
      const section = document.getElementById('experiences');
      if (!section) return;

      const featuredHero = section.querySelector('.featured-experience-hero');
      const filterChips = section.querySelectorAll('.filter-chip');
      const cards = section.querySelectorAll('.editorial-experience-card');
      const emptyState = section.querySelector('#experiencesEmptyState');

      if (featuredHero) {
        gsap.to(featuredHero, {
          y: -8,
          duration: 3.2,
          repeat: -1,
          yoyo: true,
          ease: 'sine.inOut'
        });
      }

      if (filterChips.length && cards.length) {
        filterChips.forEach((chip) => {
          chip.addEventListener('click', () => {
            const selectedCategory = chip.dataset.filter || 'all';

            filterChips.forEach((c) => c.classList.remove('active'));
            chip.classList.add('active');

            let visibleCount = 0;
            const visibleCards = [];

            cards.forEach((card) => {
              const cardCat = card.dataset.category || 'all';
              const isMatch = selectedCategory === 'all' || cardCat === selectedCategory;

              if (isMatch) {
                visibleCount++;
                visibleCards.push(card);
                card.style.display = 'flex';
              } else {
                card.style.display = 'none';
              }
            });

            if (visibleCards.length) {
              if (emptyState) emptyState.classList.remove('active');
              gsap.fromTo(
                visibleCards,
                { opacity: 0, y: 24, scale: 0.96 },
                { opacity: 1, y: 0, scale: 1, duration: 0.5, stagger: 0.06, ease: 'power2.out' }
              );
            } else {
              if (emptyState) emptyState.classList.add('active');
            }
          });
        });
      }
    },

    /* ------------------------------------------------------------------------
       6. PHASE 6: HOST WITH US ACCORDION
       ------------------------------------------------------------------------ */
    initHostWithUsAccordion: function () {
      const accordionSection = document.getElementById('host-with-us');
      if (!accordionSection) return;

      const panels = accordionSection.querySelectorAll('.host-panel-card');
      if (!panels.length) return;

      panels.forEach((panel) => {
        panel.addEventListener('mouseenter', () => {
          panels.forEach((p) => p.classList.remove('active'));
          panel.classList.add('active');
        });

        panel.addEventListener('click', () => {
          panels.forEach((p) => p.classList.remove('active'));
          panel.classList.add('active');
        });
      });

      gsap.fromTo(
        panels,
        { opacity: 0, y: 40, scale: 0.96 },
        {
          opacity: 1,
          y: 0,
          scale: 1,
          duration: 0.7,
          stagger: 0.12,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: '.host-accordion-container',
            start: 'top 85%',
            toggleActions: 'play none none none'
          }
        }
      );
    },

    /* ------------------------------------------------------------------------
       7. PHASE 7: COMMUNITY FLOATING PORTRAIT WALL
       ------------------------------------------------------------------------ */
    initCommunityFloatingWall: function () {
      const section = document.getElementById('community-wall');
      if (!section) return;

      const portraitCards = section.querySelectorAll('.community-portrait-card');
      const filterChips = section.querySelectorAll('.community-filter-chip');

      if (!portraitCards.length) return;

      portraitCards.forEach((card, i) => {
        const floatDistance = 8 + (i % 4) * 3;
        const floatDuration = 3 + (i % 3) * 0.8;

        gsap.to(card, {
          y: `-=${floatDistance}`,
          duration: floatDuration,
          repeat: -1,
          yoyo: true,
          ease: 'sine.inOut',
          delay: i * 0.15
        });
      });

      if (filterChips.length) {
        filterChips.forEach((chip) => {
          chip.addEventListener('click', () => {
            const filterCat = chip.dataset.communityFilter || 'all';

            filterChips.forEach((c) => c.classList.remove('active'));
            chip.classList.add('active');

            const visibleCards = [];

            portraitCards.forEach((card) => {
              const cardCat = card.dataset.communityCategory || 'all';
              const isMatch = filterCat === 'all' || cardCat === filterCat;

              if (isMatch) {
                visibleCards.push(card);
                card.style.display = 'block';
              } else {
                card.style.display = 'none';
              }
            });

            if (visibleCards.length) {
              gsap.fromTo(
                visibleCards,
                { opacity: 0, scale: 0.92, y: 20 },
                { opacity: 1, scale: 1, y: 0, duration: 0.5, stagger: 0.05, ease: 'power2.out' }
              );
            }
          });
        });
      }

      gsap.fromTo(
        portraitCards,
        { opacity: 0, y: 35, scale: 0.95 },
        {
          opacity: 1,
          y: 0,
          scale: 1,
          duration: 0.6,
          stagger: 0.08,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: '.community-portrait-wall',
            start: 'top 85%',
            toggleActions: 'play none none none'
          }
        }
      );
    },

    /* ------------------------------------------------------------------------
       8. PHASE 8: "STORIES FROM THE HOUR" CINEMATIC MASONRY & QUOTE
       ------------------------------------------------------------------------ */
    initStoriesFromTheHour: function () {
      const section = document.getElementById('stories');
      if (!section) return;

      const featuredHero = section.querySelector('.featured-story-hero-card');
      const storyCards = section.querySelectorAll('.story-visual-card');

      if (featuredHero) {
        gsap.fromTo(
          featuredHero,
          { opacity: 0, y: 40, scale: 0.97 },
          {
            opacity: 1,
            y: 0,
            scale: 1,
            duration: 0.8,
            ease: 'power2.out',
            scrollTrigger: {
              trigger: featuredHero,
              start: 'top 85%',
              toggleActions: 'play none none none'
            }
          }
        );
      }

      if (storyCards.length) {
        gsap.fromTo(
          storyCards,
          { opacity: 0, y: 35, scale: 0.96 },
          {
            opacity: 1,
            y: 0,
            scale: 1,
            duration: 0.6,
            stagger: 0.1,
            ease: 'power2.out',
            scrollTrigger: {
              trigger: '#storiesGrid',
              start: 'top 85%',
              toggleActions: 'play none none none'
            }
          }
        );
      }
    },

    /* ------------------------------------------------------------------------
       9. PHASE 9: "AFTER HOURS" PRIVATE COMMUNITY ENGINE
       ------------------------------------------------------------------------ */
    initAfterHoursCommunity: function () {
      const section = document.getElementById('after-hours');
      if (!section) return;

      const whatsappCard = section.querySelector('.whatsapp-community-card');
      const benefitPills = section.querySelectorAll('.benefit-pill');

      if (whatsappCard) {
        gsap.to(whatsappCard, {
          y: -12,
          duration: 3.5,
          repeat: -1,
          yoyo: true,
          ease: 'sine.inOut'
        });
      }

      if (benefitPills.length) {
        gsap.fromTo(
          benefitPills,
          { opacity: 0, y: 20, scale: 0.94 },
          {
            opacity: 1,
            y: 0,
            scale: 1,
            duration: 0.5,
            stagger: 0.06,
            ease: 'power2.out',
            scrollTrigger: {
              trigger: '.community-benefits-grid',
              start: 'top 90%',
              toggleActions: 'play none none none'
            }
          }
        );
      }
    },

    /* ------------------------------------------------------------------------
       10. PHASE 10: PREMIUM EDITORIAL FOOTER ENGINE
       ------------------------------------------------------------------------ */
    initEditorialFooter: function () {
      const footer = document.querySelector('.editorial-footer');
      if (!footer) return;

      const navCols = footer.querySelectorAll('.footer-nav-col');
      const socialBtns = footer.querySelectorAll('.social-icon-btn');

      if (navCols.length) {
        gsap.fromTo(
          navCols,
          { opacity: 0, y: 25 },
          {
            opacity: 1,
            y: 0,
            duration: 0.6,
            stagger: 0.08,
            ease: 'power2.out',
            scrollTrigger: {
              trigger: footer,
              start: 'top 85%',
              toggleActions: 'play none none none'
            }
          }
        );
      }

      if (socialBtns.length) {
        gsap.fromTo(
          socialBtns,
          { opacity: 0, scale: 0.8 },
          {
            opacity: 1,
            scale: 1,
            duration: 0.4,
            stagger: 0.05,
            ease: 'back.out(1.7)',
            scrollTrigger: {
              trigger: footer,
              start: 'top 85%',
              toggleActions: 'play none none none'
            }
          }
        );
      }
    },

    /* Auto Reveals & Utilities */
    initAutoReveals: function () {
      const elements = document.querySelectorAll('[data-animate]');
      elements.forEach((el) => {
        const type = el.dataset.animate || 'fade-up';
        const delay = parseFloat(el.dataset.delay) || 0;
        const duration = parseFloat(el.dataset.duration) || MotionConfig.defaults.duration;

        switch (type) {
          case 'fade-up': this.fadeUp(el, { delay, duration }); break;
          case 'blur-focus': this.blurFocus(el, { delay, duration }); break;
          case 'stagger-children': this.staggerChildren(el, { delay, duration }); break;
        }
      });
    },

    fadeUp: function (target, options = {}) {
      const opts = Object.assign({}, MotionConfig.defaults, options);
      gsap.fromTo(target, { opacity: 0, y: 40 }, {
        opacity: 1, y: 0, duration: opts.duration, delay: opts.delay, ease: opts.ease,
        scrollTrigger: { trigger: target, start: 'top 92%', toggleActions: 'play none none none' }
      });
    },

    blurFocus: function (target, options = {}) {
      const opts = Object.assign({}, MotionConfig.defaults, options);
      gsap.fromTo(target, { opacity: 0, filter: 'blur(12px)', scale: 0.98 }, {
        opacity: 1, filter: 'blur(0px)', scale: 1, duration: opts.duration * 1.2, delay: opts.delay, ease: 'power2.out',
        scrollTrigger: { trigger: target, start: 'top 90%', toggleActions: 'play none none none' }
      });
    },

    staggerChildren: function (container, options = {}) {
      const opts = Object.assign({}, MotionConfig.defaults, options);
      const children = container.children;
      if (!children.length) return;
      gsap.fromTo(children, { opacity: 0, y: 35 }, {
        opacity: 1, y: 0, duration: opts.duration, stagger: opts.stagger, ease: opts.ease,
        scrollTrigger: { trigger: container, start: 'top 90%', toggleActions: 'play none none none' }
      });
    },

    initImageMasks: function () {
      const masks = document.querySelectorAll('[data-mask-reveal]');
      masks.forEach((mask) => {
        const img = mask.querySelector('img');
        const tl = gsap.timeline({ scrollTrigger: { trigger: mask, start: 'top 90%', toggleActions: 'play none none none' } });
        tl.fromTo(mask, { clipPath: 'polygon(0% 100%, 100% 100%, 100% 100%, 0% 100%)' }, { clipPath: 'polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)', duration: 1.3, ease: 'power4.inOut' });
        if (img) tl.fromTo(img, { scale: 1.25 }, { scale: 1, duration: 1.4, ease: 'power3.out' }, '-=1.2');
      });
    },

    initParallaxImages: function () {
      const parallaxImgs = document.querySelectorAll('[data-parallax-img]');
      parallaxImgs.forEach((wrapper) => {
        const img = wrapper.querySelector('img') || wrapper;
        const speed = parseFloat(wrapper.dataset.parallaxSpeed) || 0.15;
        gsap.to(img, { yPercent: speed * 100, ease: 'none', scrollTrigger: { trigger: wrapper, start: 'top bottom', end: 'bottom top', scrub: true } });
      });
    },

    initCardScatter: function () {
      const scatterContainers = document.querySelectorAll('[data-card-scatter]');
      scatterContainers.forEach((container) => {
        gsap.fromTo(container.children, { opacity: 0, y: 50, scale: 0.94 }, {
          opacity: 1, y: 0, scale: 1, duration: 1.2, stagger: 0.15, ease: 'power3.out',
          scrollTrigger: { trigger: container, start: 'top 90%', toggleActions: 'play none none none' }
        });
      });
    },

    initHorizontalScroll: function () {
      const horizontalSections = document.querySelectorAll('[data-horizontal-scroll]');
      horizontalSections.forEach((section) => {
        const track = section.querySelector('.horizontal-track');
        if (!track) return;
        const totalWidth = track.scrollWidth - section.clientWidth;
        gsap.to(track, { x: -totalWidth, ease: 'none', scrollTrigger: { trigger: section, pin: true, scrub: 1, end: () => `+=${totalWidth}`, invalidateOnRefresh: true } });
      });
    },

    initMouseParallax: function () {
      const mouseTargets = document.querySelectorAll('.deck-card, .whatsapp-community-card, [data-mouse-parallax]');
      if (!mouseTargets.length || window.innerWidth < 768) return;
      window.addEventListener('mousemove', (e) => {
        const mouseX = (e.clientX / window.innerWidth - 0.5) * 2;
        const mouseY = (e.clientY / window.innerHeight - 0.5) * 2;
        mouseTargets.forEach((target, i) => {
          const depth = 10 + (i % 6) * 3;
          gsap.to(target, { x: `+=${mouseX * depth * 0.08}`, y: `+=${mouseY * depth * 0.08}`, duration: 0.8, ease: 'power2.out', overwrite: 'auto' });
        });
      });
    }
  };

  global.TheHourEditMotion = Motion;
  document.addEventListener('DOMContentLoaded', () => Motion.init());
})(window);
