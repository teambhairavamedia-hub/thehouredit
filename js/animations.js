/* ==========================================================================
   THE HOUR EDIT — GSAP + LENIS SMOOTH SCROLL + SPLITTYPE MOTION ENGINE
   Buttery-Smooth Inertia Physics & Editorial Motion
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

  const Motion = {
    init: function () {
      this.initLenisSmoothScroll();
      this.initSplitTypography();
      this.initPalletRossIntegratedStory();
      this.initAutoReveals();
      this.initParallaxImages();
      this.initImageMasks();
      this.initCardScatter();
      this.initHorizontalScroll();
      this.initMouseParallax();

      ScrollTrigger.refresh();
      console.log('✨ Lenis Smooth Scroll + GSAP + SplitType Engine Active');
    },

    /* ------------------------------------------------------------------------
       1. LENIS SMOOTH SCROLL INTEGRATION WITH GSAP TICKER
       ------------------------------------------------------------------------ */
    initLenisSmoothScroll: function () {
      if (typeof Lenis === 'undefined') return;

      lenisInstance = new Lenis({
        duration: 1.2,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        smoothWheel: true,
        touchMultiplier: 1.5,
      });

      lenisInstance.on('scroll', ScrollTrigger.update);

      gsap.ticker.add((time) => {
        lenisInstance.raf(time * 1000);
      });

      gsap.ticker.lagSmoothing(0);
      global.lenis = lenisInstance;
    },

    /* ------------------------------------------------------------------------
       2. SPLITTYPE EDITORIAL TYPOGRAPHY SPLITTING
       ------------------------------------------------------------------------ */
    initSplitTypography: function () {
      if (typeof SplitType === 'undefined') return;

      const splitHeadings = document.querySelectorAll('.hero-pallet-title, .pallet-left-title, .section-title');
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
          end: '+=280%',
          pin: true,
          scrub: 1.2,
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

      // Step 1: Initial Arc Fanning at Top Center
      const fanTopTargets = [
        { x: -360, y: 25, rot: -18, scale: 0.94 },
        { x: -210, y: 8,  rot: -10, scale: 0.97 },
        { x: -70,  y: -5, rot: -3,  scale: 1.00 },
        { x: 70,   y: -5, rot: 3,   scale: 1.00 },
        { x: 210,  y: 8,  rot: 10,  scale: 0.97 },
        { x: 360,  y: 25, rot: 18,  scale: 0.94 }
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
            duration: 0.6,
            ease: 'power2.out'
          },
          0.1 + index * 0.03
        );
      });

      tl.to(heroBottomText, { opacity: 1, y: 0, duration: 0.4 }, 0.5);

      // Step 2: Fade out top hero title & bottom subtitle
      tl.to([heroCenterText, heroBottomText], { opacity: 0, y: -40, duration: 0.5 }, 0.8);

      // Step 3: Fade in & slide up Left Philosophy Content
      if (leftContentStage) {
        tl.fromTo(
          leftContentStage,
          { opacity: 0, y: 40, pointerEvents: 'none' },
          { opacity: 1, y: 0, pointerEvents: 'auto', duration: 0.6, ease: 'power2.out' },
          0.85
        );
      }

      // Step 4: Morph cards into bottom-right staggered arrangement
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
            duration: 0.8,
            ease: 'power2.inOut'
          },
          0.9 + index * 0.04
        );
      });

      // Step 5: Dynamic Image Swap on further scroll down inside split layout
      tl.to(
        cards,
        {
          opacity: 0.98,
          duration: 0.4,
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
        1.7
      );

      // Step 6: Smooth exit transition into Section 02
      tl.to(
        [cards, leftContentStage],
        {
          y: '-=120',
          opacity: 0,
          duration: 0.6,
          ease: 'power2.in'
        },
        2.3
      );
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
        scrollTrigger: { trigger: target, start: 'top 88%', toggleActions: 'play none none reverse' }
      });
    },

    blurFocus: function (target, options = {}) {
      const opts = Object.assign({}, MotionConfig.defaults, options);
      gsap.fromTo(target, { opacity: 0, filter: 'blur(12px)', scale: 0.98 }, {
        opacity: 1, filter: 'blur(0px)', scale: 1, duration: opts.duration * 1.2, delay: opts.delay, ease: 'power2.out',
        scrollTrigger: { trigger: target, start: 'top 85%', toggleActions: 'play none none reverse' }
      });
    },

    staggerChildren: function (container, options = {}) {
      const opts = Object.assign({}, MotionConfig.defaults, options);
      const children = container.children;
      if (!children.length) return;
      gsap.fromTo(children, { opacity: 0, y: 35 }, {
        opacity: 1, y: 0, duration: opts.duration, stagger: opts.stagger, ease: opts.ease,
        scrollTrigger: { trigger: container, start: 'top 85%', toggleActions: 'play none none reverse' }
      });
    },

    initImageMasks: function () {
      const masks = document.querySelectorAll('[data-mask-reveal]');
      masks.forEach((mask) => {
        const img = mask.querySelector('img');
        const tl = gsap.timeline({ scrollTrigger: { trigger: mask, start: 'top 82%', toggleActions: 'play none none reverse' } });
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
          scrollTrigger: { trigger: container, start: 'top 82%', toggleActions: 'play none none reverse' }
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
      const mouseTargets = document.querySelectorAll('.deck-card, [data-mouse-parallax]');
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
