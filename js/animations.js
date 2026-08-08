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

      if (!overlay || !video || prefersReduced) {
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
    }
  };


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
    
    // Play intro sequence, then reveal page content
    Animations.introAnimation(() => {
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
