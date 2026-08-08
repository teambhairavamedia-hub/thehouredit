/* ==========================================================================
   THE HOUR EDIT — ANIMATION FOUNDATION (PHASE 1)
   Reusable GSAP + Lenis utilities. Intentional, slow, precise motion.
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

  /* ponytail: respect reduced-motion before doing anything */
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  let lenisInstance = null;

  /* --------------------------------------------------------------------------
     1. LENIS SMOOTH SCROLL
     -------------------------------------------------------------------------- */
  function initLenis() {
    if (typeof Lenis === 'undefined') return;
    lenisInstance = new Lenis({ duration: 1.2, easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)) });

    lenisInstance.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((time) => lenisInstance.raf(time * 1000));
    gsap.ticker.lagSmoothing(0);
  }

  /* --------------------------------------------------------------------------
     2. REUSABLE ANIMATION UTILITIES
     Uses only: transform, opacity, clip-path
     -------------------------------------------------------------------------- */
  const Animations = {

    /* Fade + Reveal — elements with [data-animate] */
    revealElements: function () {
      if (prefersReduced) return;
      const els = document.querySelectorAll('[data-animate]');
      els.forEach((el) => {
        gsap.set(el, { opacity: 0, y: 24 });
        ScrollTrigger.create({
          trigger: el,
          start: 'top 88%',
          once: true,
          onEnter: () => {
            gsap.to(el, {
              opacity: 1,
              y: 0,
              duration: 0.8,
              ease: 'power2.out'
            });
          }
        });
      });
    },

    /* Stagger — reveal a group of children with staggered delay */
    staggerGroup: function (selector, childSelector, staggerDelay) {
      if (prefersReduced) return;
      const groups = document.querySelectorAll(selector);
      groups.forEach((group) => {
        const children = group.querySelectorAll(childSelector || ':scope > *');
        gsap.set(children, { opacity: 0, y: 20 });
        ScrollTrigger.create({
          trigger: group,
          start: 'top 85%',
          once: true,
          onEnter: () => {
            gsap.to(children, {
              opacity: 1,
              y: 0,
              duration: 0.7,
              stagger: staggerDelay || 0.1,
              ease: 'power2.out'
            });
          }
        });
      });
    },

    /* Mask Reveal — clip-path wipe */
    maskReveal: function (selector) {
      if (prefersReduced) return;
      const els = document.querySelectorAll(selector);
      els.forEach((el) => {
        gsap.set(el, { clipPath: 'inset(0 100% 0 0)' });
        ScrollTrigger.create({
          trigger: el,
          start: 'top 85%',
          once: true,
          onEnter: () => {
            gsap.to(el, {
              clipPath: 'inset(0 0% 0 0)',
              duration: 1.2,
              ease: 'power3.inOut'
            });
          }
        });
      });
    },

    /* Image Reveal — scale + fade */
    imageReveal: function (selector) {
      if (prefersReduced) return;
      const imgs = document.querySelectorAll(selector || '.img-editorial');
      imgs.forEach((img) => {
        const inner = img.querySelector('img') || img;
        gsap.set(inner, { scale: 1.08, opacity: 0 });
        ScrollTrigger.create({
          trigger: img,
          start: 'top 85%',
          once: true,
          onEnter: () => {
            gsap.to(inner, {
              scale: 1,
              opacity: 1,
              duration: 1.4,
              ease: 'power2.out'
            });
          }
        });
      });
    },

    /* Grid Activation — animate the 12-cell grid active cell */
    gridActivation: function (gridEl, cellIndex) {
      if (prefersReduced) return;
      const cells = gridEl.querySelectorAll('.cell');
      cells.forEach((c) => c.classList.remove('active'));
      if (cells[cellIndex]) {
        gsap.fromTo(cells[cellIndex],
          { scale: 0, opacity: 0 },
          {
            scale: 1, opacity: 1, duration: 0.4, ease: 'back.out(1.4)',
            onStart: () => cells[cellIndex].classList.add('active')
          }
        );
      }
    },

    /* Intro Logo Animation Sequence */
    introAnimation: function (onComplete) {
      const overlay = document.getElementById('intro-overlay');
      const video = document.getElementById('intro-video');

      if (!overlay || !video || prefersReduced || sessionStorage.getItem('hourEditIntroPlayed')) {
        if (overlay) overlay.style.display = 'none';
        if (onComplete) onComplete();
        return;
      }

      // Stop scrolling during intro
      if (lenisInstance) lenisInstance.stop();
      document.body.style.overflow = 'hidden';

      let finished = false;
      const finishIntro = () => {
        if (finished) return;
        finished = true;
        sessionStorage.setItem('hourEditIntroPlayed', 'true');
        
        // Zoom and flash effect
        const tl = gsap.timeline({
          onComplete: () => {
            overlay.style.display = 'none';
            if (lenisInstance) lenisInstance.start();
            document.body.style.overflow = '';
            if (onComplete) onComplete();
          }
        });

        tl.to(video, {
          scale: 8,
          opacity: 0,
          duration: 1.2,
          ease: 'expo.inOut'
        }, 0)
        .to(overlay, {
          opacity: 0,
          duration: 0.8,
          ease: 'power2.inOut'
        }, 0.4);
      };

      // Ensure video plays
      video.play().catch(() => {
        // If autoplay blocked, just skip intro
        finishIntro();
      });

      // Listen for video end
      video.addEventListener('ended', finishIntro);
      
      // Fallback timeout in case 'ended' doesn't fire (video is ~5s long)
      setTimeout(finishIntro, 6500);
    },

    /* Phase 2: Hero Animation Sequence */
    heroSequence: function () {
      if (prefersReduced) return;
      
      const tl = gsap.timeline();

      // Ensure elements are initially hidden before intro fades out
      gsap.set('.header-nav', { y: -20, opacity: 0 });
      gsap.set('[data-hero-anim="label"]', { opacity: 0, y: 10 });
      gsap.set('[data-hero-anim="title"]', { y: '100%' });
      gsap.set('[data-hero-anim="copy"]', { opacity: 0, y: 20 });
      gsap.set('[data-hero-anim="image-mask"]', { clipPath: 'inset(100% 0 0 0)' });
      gsap.set('[data-hero-anim="image-scale"]', { scale: 1.05 });
      gsap.set('[data-hero-anim="grid"]', { opacity: 0 });

      // Sequence
      tl.to('.header-nav', { opacity: 1, y: 0, duration: 0.8, ease: 'power2.out' }, 0)
        .to('[data-hero-anim="label"]', { opacity: 1, y: 0, duration: 0.6, ease: 'power2.out' }, 0.2)
        .to('[data-hero-anim="title"]', { y: '0%', duration: 0.9, stagger: 0.15, ease: 'power3.out' }, 0.4)
        .to('[data-hero-anim="copy"]', { opacity: 1, y: 0, duration: 0.8, stagger: 0.1, ease: 'power2.out' }, 0.8)
        .to('[data-hero-anim="image-mask"]', { clipPath: 'inset(0% 0 0 0)', duration: 1.2, ease: 'power3.inOut' }, 0.6)
        .to('[data-hero-anim="image-scale"]', { scale: 1, duration: 2, ease: 'power2.out' }, 0.6)
        .to('[data-hero-anim="grid"]', { opacity: 1, duration: 0.6 }, 1.4)
        .add(() => {
          Animations.gridActivation(document.querySelector('.hero-grid-signature .the-grid'), 9);
        }, 1.6);
    },

    /* Phase 3: The Space Animation Sequence & Interaction */
    spaceSequence: function () {
      if (prefersReduced) return;

      // Ensure elements are initially hidden
      gsap.set('[data-space-anim="reveal"]', { opacity: 0, y: 20 });
      gsap.set('[data-space-anim="title"]', { y: '100%' });
      gsap.set('[data-space-anim="fade"]', { opacity: 0, y: 20 });
      gsap.set('[data-space-anim="image-mask"]', { clipPath: 'inset(100% 0 0 0)' });

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: '#the-space',
          start: 'top 70%',
          once: true
        }
      });

      tl.to('[data-space-anim="reveal"]', { opacity: 1, y: 0, duration: 0.8, ease: 'power2.out' })
        .to('[data-space-anim="title"]', { y: '0%', duration: 0.8, stagger: 0.15, ease: 'power3.out' }, '-=0.4')
        .to('[data-space-anim="fade"]', { opacity: 1, y: 0, duration: 0.8, stagger: 0.1, ease: 'power2.out' }, '-=0.4')
        .to('[data-space-anim="image-mask"]', { clipPath: 'inset(0% 0 0 0)', duration: 1.2, ease: 'power3.inOut' }, 0.2);
    },

    /* Phase 4: Event Section Reveal */
    eventSequence: function () {
      if (prefersReduced) return;

      gsap.set('[data-event-anim="reveal"]', { opacity: 0, y: 20 });
      gsap.set('[data-event-anim="fade"]', { opacity: 0, y: 20 });
      gsap.set('[data-event-anim="row"]', { opacity: 0, x: -10 });

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: '#experiences',
          start: 'top 75%',
          once: true
        }
      });

      tl.to('[data-event-anim="reveal"]', { opacity: 1, y: 0, duration: 0.8, ease: 'power2.out' })
        .to('[data-event-anim="fade"]', { opacity: 1, y: 0, duration: 0.8, stagger: 0.15, ease: 'power2.out' }, '-=0.4')
        .to('[data-event-anim="row"]', { opacity: 1, x: 0, duration: 0.6, stagger: 0.1, ease: 'power2.out' }, '-=0.6');
    },

    /* Phase 5: Host Section Reveal */
    hostSequence: function () {
      if (prefersReduced) return;

      gsap.set('[data-host-anim="reveal"]', { opacity: 0, y: 20 });
      gsap.set('[data-host-anim="fade"]', { opacity: 0, y: 20 });

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: '#host',
          start: 'top 75%',
          once: true
        }
      });

      tl.to('[data-host-anim="reveal"]', { opacity: 1, y: 0, duration: 0.8, ease: 'power2.out' })
        .to('[data-host-anim="fade"]', { opacity: 1, y: 0, duration: 0.8, stagger: 0.2, ease: 'power2.out' }, '-=0.4');
    },

    /* Phase 6: Community Section Reveal */
    communitySequence: function () {
      if (prefersReduced) return;

      gsap.set('[data-community-anim="reveal"]', { opacity: 0, y: 20 });
      gsap.set('[data-community-anim="fade"]', { opacity: 0, y: 20 });

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: '#community',
          start: 'top 75%',
          once: true
        }
      });

      tl.to('[data-community-anim="reveal"]', { opacity: 1, y: 0, duration: 0.8, ease: 'power2.out' })
        .to('[data-community-anim="fade"]', { opacity: 1, y: 0, duration: 0.8, stagger: 0.2, ease: 'power2.out' }, '-=0.4');
    },

    /* Phase 7: Stories Section Reveal */
    storySequence: function () {
      if (prefersReduced) return;

      gsap.set('[data-story-anim="reveal"]', { opacity: 0, y: 20 });
      gsap.set('[data-story-anim="fade"]', { opacity: 0, y: 20 });

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: '#stories',
          start: 'top 75%',
          once: true
        }
      });

      tl.to('[data-story-anim="reveal"]', { opacity: 1, y: 0, duration: 0.8, ease: 'power2.out' })
        .to('[data-story-anim="fade"]', { opacity: 1, y: 0, duration: 0.8, stagger: 0.2, ease: 'power2.out' }, '-=0.4');
    },

    /* Phase 8: After Hours Section Reveal */
    afterHoursSequence: function () {
      if (prefersReduced) return;

      gsap.set('[data-after-hours-anim="fade"]', { opacity: 0, y: 20 });

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: '#after-hours',
          start: 'top 75%',
          once: true
        }
      });

      tl.to('[data-after-hours-anim="fade"]', { opacity: 1, y: 0, duration: 0.8, stagger: 0.2, ease: 'power2.out' });
    },

    /* Phase 9: Footer & Final Closure Sequence */
    footerSequence: function () {
      if (prefersReduced) {
        return;
      }

      gsap.set('[data-footer-anim="reveal"]', { opacity: 0, y: 30 });
      gsap.set('[data-footer-anim="fade"]', { opacity: 0 });

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: '#footer',
          start: 'top 80%',
          once: true
        }
      });

      tl.to('[data-footer-anim="reveal"]', { opacity: 1, y: 0, duration: 1, ease: 'power3.out' })
        .to('[data-footer-anim="fade"]', { opacity: 1, duration: 1, ease: 'power2.out' }, '-=0.4');
    }
  };

  /* Phase 3: Configuration Selector Logic */
  function initConfigSelector() {
    const buttons = document.querySelectorAll('.config-item');
    const images = document.querySelectorAll('.config-image');
    const maskCells = document.querySelectorAll('.space-grid-mask .mask-cell');
    let isAnimating = false;

    if (!buttons.length || !images.length) return;

    buttons.forEach(btn => {
      btn.addEventListener('click', () => {
        if (isAnimating || btn.classList.contains('active')) return;
        isAnimating = true;
        
        const targetConfig = btn.getAttribute('data-config');
        const currentActiveBtn = document.querySelector('.config-item.active');
        const currentActiveImg = document.querySelector('.config-image.active');
        const targetImg = document.querySelector(`.config-image[data-img="${targetConfig}"]`);

        if (currentActiveBtn) currentActiveBtn.classList.remove('active');
        btn.classList.add('active');

        // Transition logic
        if (prefersReduced) {
          // Simple crossfade for reduced motion
          gsap.to(currentActiveImg, { opacity: 0, duration: 0.5, onComplete: () => currentActiveImg.classList.remove('active') });
          targetImg.classList.add('active');
          gsap.fromTo(targetImg, { opacity: 0 }, { opacity: 1, duration: 0.5, onComplete: () => isAnimating = false });
        } else {
          // Grid mask transition
          const tl = gsap.timeline({ onComplete: () => isAnimating = false });
          
          // Animate mask cells in randomly
          tl.to(maskCells, { 
            opacity: 1, 
            duration: 0.3, 
            stagger: { amount: 0.3, from: "random" }, 
            ease: 'power1.inOut' 
          })
          .add(() => {
            if (currentActiveImg) currentActiveImg.classList.remove('active');
            targetImg.classList.add('active');
            gsap.set(targetImg, { opacity: 1, transform: 'scale(1)' });
          })
          // Animate mask cells out randomly
          .to(maskCells, { 
            opacity: 0, 
            duration: 0.4, 
            stagger: { amount: 0.4, from: "random" }, 
            ease: 'power1.inOut' 
          });
        }
      });
    });
  }

  /* Phase 4: Event Filters Logic */
  function initEventFilters() {
    const catButtons = document.querySelectorAll('.cat-btn');
    const eventRows = document.querySelectorAll('.event-row');

    if (!catButtons.length || !eventRows.length) return;

    catButtons.forEach(btn => {
      btn.addEventListener('click', () => {
        if (btn.classList.contains('active')) return;
        
        // Update active class
        document.querySelector('.cat-btn.active').classList.remove('active');
        btn.classList.add('active');

        const filter = btn.getAttribute('data-cat');

        // Animate rows out
        gsap.to(eventRows, {
          opacity: 0,
          y: 10,
          duration: 0.3,
          stagger: 0.05,
          ease: 'power2.in',
          onComplete: () => {
            // Hide all, show matching
            eventRows.forEach(row => {
              if (row.getAttribute('data-cat') === filter || filter === 'all') {
                row.style.display = 'grid'; // Note: grid for desktop, media query will handle mobile overrides
              } else {
                row.style.display = 'none';
              }
            });

            // Animate rows in
            const visibleRows = document.querySelectorAll('.event-row[style*="display: grid"], .event-row[style=""]');
            gsap.to(visibleRows, {
              opacity: 1,
              y: 0,
              duration: 0.4,
              stagger: 0.1,
              ease: 'power2.out'
            });
          }
        });
      });
    });
  }

  /* Phase 5: Host Audience Selector Logic */
  function initHostSelector() {
    const audienceBtns = document.querySelectorAll('.audience-item');
    const stageImages = document.querySelectorAll('.host-image');
    const stageOverlay = document.querySelector('.host-stage-overlay');
    let isAnimating = false;

    if (!audienceBtns.length || !stageImages.length || !stageOverlay) return;

    audienceBtns.forEach(btn => {
      btn.addEventListener('mouseenter', () => {
        // Mobile uses click/touch, desktop uses hover
        if (window.innerWidth <= 1024) return;
        switchHostAudience(btn);
      });
      
      btn.addEventListener('click', () => {
        switchHostAudience(btn);
      });
    });

    function switchHostAudience(btn) {
      if (isAnimating || btn.classList.contains('active')) return;
      isAnimating = true;

      const targetAudience = btn.getAttribute('data-audience');
      const currentActiveBtn = document.querySelector('.audience-item.active');
      const currentActiveImg = document.querySelector('.host-image.active');
      const targetImg = document.querySelector(`.host-image[data-img="${targetAudience}"]`);

      if (currentActiveBtn) currentActiveBtn.classList.remove('active');
      btn.classList.add('active');

      if (prefersReduced) {
        gsap.to(currentActiveImg, { opacity: 0, duration: 0.4, onComplete: () => currentActiveImg.classList.remove('active') });
        targetImg.classList.add('active');
        gsap.fromTo(targetImg, { opacity: 0 }, { opacity: 1, duration: 0.4, onComplete: () => isAnimating = false });
      } else {
        const tl = gsap.timeline({ onComplete: () => isAnimating = false });
        
        tl.to(stageOverlay, {
          scaleX: 1,
          duration: 0.4,
          ease: 'power2.inOut',
          transformOrigin: 'left'
        })
        .add(() => {
          if (currentActiveImg) currentActiveImg.classList.remove('active');
          targetImg.classList.add('active');
        })
        .to(stageOverlay, {
          scaleX: 0,
          duration: 0.4,
          ease: 'power2.inOut',
          transformOrigin: 'right'
        });
      }
    }
  }

  /* Phase 6: Community Filter Logic */
  function initCommunityFilter() {
    const filterBtns = document.querySelectorAll('.community-filter .filter-btn');
    const portraits = document.querySelectorAll('.community-portrait');

    if (!filterBtns.length || !portraits.length) return;

    filterBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        if (btn.classList.contains('active')) return;

        // Update active class on buttons
        document.querySelector('.community-filter .filter-btn.active').classList.remove('active');
        btn.classList.add('active');

        const filterValue = btn.getAttribute('data-filter');

        // Filter logic
        portraits.forEach(portrait => {
          const category = portrait.getAttribute('data-category');
          if (filterValue === 'all' || filterValue === category) {
            gsap.to(portrait, {
              opacity: 1,
              scale: 1,
              duration: 0.4,
              ease: 'power2.out',
              display: 'flex'
            });
          } else {
            gsap.to(portrait, {
              opacity: 0,
              scale: 0.95,
              duration: 0.3,
              ease: 'power2.in',
              onComplete: () => {
                portrait.style.display = 'none';
              }
            });
          }
        });
      });
    });
  }

  /* Phase 7: Stories Slider Logic */
  function initStoriesSlider() {
    const prevBtn = document.querySelector('.story-controls .prev');
    const nextBtn = document.querySelector('.story-controls .next');
    const currentCounter = document.querySelector('.story-counter .current');
    const totalCounter = document.querySelector('.story-counter .total');
    const quoteEl = document.querySelector('.story-quote');
    const nameEl = document.querySelector('.story-name');
    const roleEl = document.querySelector('.story-role');
    const images = document.querySelectorAll('.story-media');
    
    if (!prevBtn || !nextBtn || !quoteEl || !images.length) return;

    // Placeholder data
    const stories = [
      {
        quote: '"The space made the evening feel entirely effortless."',
        name: 'Sarah & Michael',
        role: 'Private Dinner Celebration'
      },
      {
        quote: '"A perfect container for our weekend design workshop."',
        name: 'Design Collective',
        role: 'Creative Workshop'
      },
      {
        quote: '"The natural light completely transformed our photoshoot."',
        name: 'Elena Rostova',
        role: 'Editorial Shoot'
      }
    ];

    let currentIndex = 0;
    let isAnimating = false;

    if (totalCounter) {
      totalCounter.textContent = `0${stories.length}`;
    }

    function updateStory(newIndex) {
      if (isAnimating) return;
      isAnimating = true;
      
      const currentImg = images[currentIndex];
      currentIndex = newIndex;
      const nextImg = images[currentIndex];
      const story = stories[currentIndex];

      if (prefersReduced) {
        currentImg.classList.remove('active');
        nextImg.classList.add('active');
        quoteEl.textContent = story.quote;
        nameEl.textContent = story.name;
        roleEl.textContent = story.role;
        currentCounter.textContent = `0${currentIndex + 1}`;
        isAnimating = false;
        return;
      }

      const tl = gsap.timeline({ onComplete: () => isAnimating = false });
      
      // Fade out text
      tl.to([quoteEl, nameEl, roleEl], { opacity: 0, y: 10, duration: 0.3, stagger: 0.05 })
        // Crossfade image
        .to(currentImg, { opacity: 0, duration: 0.6 }, '-=0.2')
        .add(() => {
          currentImg.classList.remove('active');
          nextImg.classList.add('active');
          
          quoteEl.textContent = story.quote;
          nameEl.textContent = story.name;
          roleEl.textContent = story.role;
          currentCounter.textContent = `0${currentIndex + 1}`;
        })
        .fromTo(nextImg, { opacity: 0 }, { opacity: 1, duration: 0.6 }, '-=0.2')
        // Fade in text
        .to([quoteEl, nameEl, roleEl], { opacity: 1, y: 0, duration: 0.4, stagger: 0.1 }, '-=0.4');
    }

    nextBtn.addEventListener('click', () => {
      const newIndex = (currentIndex + 1) % stories.length;
      updateStory(newIndex);
    });

    prevBtn.addEventListener('click', () => {
      const newIndex = (currentIndex - 1 + stories.length) % stories.length;
      updateStory(newIndex);
    });
  }


  /* --------------------------------------------------------------------------
     3. NAVIGATION — Scroll state + mobile toggle
     -------------------------------------------------------------------------- */
  function initNavigation() {
    const header = document.getElementById('mainHeader');
    const toggle = document.getElementById('mobileToggle');
    const links = document.getElementById('navLinks');

    if (header) {
      window.addEventListener('scroll', () => {
        header.classList.toggle('scrolled', window.scrollY > 60);
      }, { passive: true });
    }

    if (toggle && links) {
      toggle.addEventListener('click', () => {
        links.classList.toggle('active');
      });
      // Close on link click
      links.querySelectorAll('.nav-link').forEach((link) => {
        link.addEventListener('click', () => links.classList.remove('active'));
      });
    }
  }


  /* --------------------------------------------------------------------------
     4. INIT
     -------------------------------------------------------------------------- */
  function init() {
    initLenis();
    initNavigation();
    initConfigSelector();
    initEventFilters();
    initHostSelector();
    // initCommunityFilter();
    initStoriesSlider();
    
    // Play intro sequence, then reveal page content
    Animations.introAnimation(() => {
      Animations.heroSequence();
      Animations.spaceSequence();
      Animations.eventSequence();
      Animations.hostSequence();
      // Animations.communitySequence();
      Animations.storySequence();
      Animations.afterHoursSequence();
      Animations.footerSequence();
      Animations.revealElements();
      Animations.imageReveal();
    });
  }

  // Expose API
  global.TheHourEditMotion = {
    init: init,
    Animations: Animations,
    getLenis: () => lenisInstance
  };

  // Auto-init on DOM ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

})(window);
