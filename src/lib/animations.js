/* ==========================================================================
   THE HOUR EDIT — ANIMATION FOUNDATION (PHASE 1)
   Reusable GSAP + Lenis utilities. Intentional, slow, precise motion.

   The engine below is the original vanilla build. GSAP, ScrollTrigger and Lenis
   used to arrive as CDN <script> tags that left globals behind; they are now
   bundled at the same pinned versions and bound to the same identifiers, so
   nothing inside the IIFE had to change. The module is imported from the
   browser only (see components/MotionEngine.jsx), which keeps the DOM-ready
   bootstrap at the bottom of this file working exactly as it always did.
   ========================================================================== */

import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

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

  /* The splash screen plays once per visit. Every page here is a full document
     load, so this has to survive across loads without outliving the visit —
     sessionStorage is exactly that lifetime. Both accessors are guarded because
     storage throws outright in some private-browsing modes, and a splash screen
     must never be the thing that breaks the page. */
  const INTRO_PLAYED_KEY = 'hourEditIntroPlayed';

  function markIntroPlayed() {
    try {
      sessionStorage.setItem(INTRO_PLAYED_KEY, 'true');
    } catch {
      /* Nothing to do — worst case the intro plays again next load. */
    }
  }

  /* --------------------------------------------------------------------------
     HERO VIDEO — started deliberately, never on page load
     --------------------------------------------------------------------------
     The file is ~51 MB. With autoPlay on the element the browser began fetching
     it the instant the document parsed, which is what made the homepage crawl.
     It now ships preload="none" behind a poster, and only starts once the rest
     of the page has been revealed.
     -------------------------------------------------------------------------- */
  function initHeroVideo() {
    const video = document.querySelector('[data-hero-video]');
    if (!video) return;

    /* A looping background video is motion like any other — under
       prefers-reduced-motion the poster simply stays. */
    if (prefersReduced) return;

    video.preload = 'auto';

    const play = () => {
      const attempt = video.play();
      if (attempt && typeof attempt.then === 'function') {
        attempt.then(() => {
          /* ponytail: fade-in via CSS [data-playing] selector —
             avoids the poster→first-frame flash */
          video.setAttribute('data-playing', '');
        }).catch(() => {});
      } else {
        video.setAttribute('data-playing', '');
      }
    };

    if (video.readyState >= 3) {
      play();
    } else {
      video.addEventListener('canplay', play, { once: true });
      video.load();
    }
  }

  /* --------------------------------------------------------------------------
     1. LENIS SMOOTH SCROLL
     -------------------------------------------------------------------------- */
  function initLenis() {
    if (typeof Lenis === 'undefined') return;
    lenisInstance = new Lenis({ duration: 1.2, easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)) });

    lenisInstance.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((time) => lenisInstance.raf(time * 1000));
    gsap.ticker.lagSmoothing(1000, 16);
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

      /* The splash plays once per visit and not again — not on a reload, not on
         a return to the homepage from elsewhere on the site. It used to clear
         this flag whenever performance.navigation reported a reload, which meant
         every refresh sat through it again.

         sessionStorage is the right scope: the flag dies with the tab, so a
         genuine new arrival still gets the brand moment, while nobody is made to
         watch it twice in one sitting. */
      let alreadyPlayed = false;
      try {
        alreadyPlayed = sessionStorage.getItem(INTRO_PLAYED_KEY) === 'true';
      } catch {
        /* Private mode / storage disabled — fall through and play it. */
      }

      if (!overlay || !video || prefersReduced || alreadyPlayed) {
        if (overlay) overlay.style.display = 'none';
        if (onComplete) onComplete();
        return;
      }

      /* Marked as played the moment it starts, not when it ends. If the visitor
         navigates away mid-intro, it has still had its turn. */
      markIntroPlayed();

      // Ensure overlay is visible
      overlay.style.display = 'flex';
      overlay.style.opacity = '1';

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

      // Listen for video end
      video.addEventListener('ended', finishIntro);

      /* Nothing reveals the page except finishIntro, so any way the video can
         fail to reach 'ended' has to end up here too. Without this, a 404 or a
         dead connection left the visitor on a blank overlay for the full
         fallback timeout. */
      video.addEventListener('error', finishIntro);

      // Start video playback robustly (handling network delay or browser autoplay policy)
      const startPlayback = () => {
        video.muted = true;
        const playPromise = video.play();
        if (playPromise !== undefined) {
          playPromise.catch((err) => {
            console.warn('Intro video autoplay retry:', err);
            // If play was interrupted on hard reload, retry after small delay
            setTimeout(() => {
              video.play().catch(() => finishIntro());
            }, 100);
          });
        }
      };

      if (video.readyState >= 2) {
        startPlayback();
      } else {
        video.addEventListener('canplay', startPlayback, { once: true });
        startPlayback();
      }

      // Fallback timeout in case 'ended' doesn't fire (video is ~5s long)
      setTimeout(finishIntro, 6500);
    },

    /* Phase 2: Hero Animation Sequence */
    heroSequence: function () {
      if (prefersReduced) return;
      if (!document.querySelector('#hero')) return;

      const tl = gsap.timeline();

      // The hero image is revealed by dissolving the 12-cell brand grid off it
      const heroMask = buildGridMask(document.querySelector('.hero-image-wrapper'));

      // Ensure elements are initially hidden before intro fades out
      gsap.set('.header-nav', { y: -20, opacity: 0 });
      gsap.set('[data-hero-anim="label"]', { opacity: 0, y: 10 });
      gsap.set('[data-hero-anim="title"]', { y: '100%' });
      gsap.set('[data-hero-anim="copy"]', { opacity: 0, y: 20 });
      gsap.set('[data-hero-anim="image-scale"]', { scale: 1.05 });
      gsap.set('[data-hero-anim="grid"]', { opacity: 0 });

      // Sequence
      tl.to('.header-nav', { opacity: 1, y: 0, duration: 0.8, ease: 'power2.out' }, 0)
        .to('[data-hero-anim="label"]', { opacity: 1, y: 0, duration: 0.6, ease: 'power2.out' }, 0.2)
        .to('[data-hero-anim="title"]', { y: '0%', duration: 0.9, stagger: 0.15, ease: 'power3.out' }, 0.4)
        .to('[data-hero-anim="copy"]', { opacity: 1, y: 0, duration: 0.8, stagger: 0.1, ease: 'power2.out' }, 0.8)
        .to('[data-hero-anim="image-scale"]', { scale: 1, duration: 2, ease: 'power2.out' }, 0.6)
        .to('[data-hero-anim="grid"]', { opacity: 1, duration: 0.6 }, 1.4);

      if (heroMask) {
        tl.to(maskCells(heroMask), dissolveVars(heroMask), 0.5);
      }
    },

    /* Phase 3: The Space Animation Sequence & Interaction */
    spaceSequence: function () {
      if (prefersReduced) return;
      if (!document.querySelector('#the-space')) return;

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
      if (!document.querySelector('#experiences')) return;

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
      if (!document.querySelector('#host')) return;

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

    /* Host cards — sticky column, scrub-scrolled cards.
       The left column is pinned by CSS while the cards scroll past it. Each
       card is tied to the scrollbar rather than fired once on entry: it rises
       and resolves as it comes up the page, then dims back as it leaves, so
       the card nearest the middle of the screen is always the one in focus.

       The whole effect is opt-in (desktop, motion allowed); everywhere else
       the markup stays a plain stacked list, which is why it all lives behind
       the `host-is-sequenced` class rather than in the base rules. */
    hostCardSequence: function () {
      const section = document.querySelector('#host');
      const col = document.querySelector('[data-host-cards]');
      if (!section || !col) return;

      const cards = Array.from(col.querySelectorAll('[data-host-card]'));
      const steps = Array.from(section.querySelectorAll('[data-host-step]'));
      if (!cards.length || typeof ScrollTrigger === 'undefined') return;

      /* Resting state of a card that is not the one in focus. Kept well above
         zero: these are dimmed, not hidden — seeing the next card arrive is
         the point of the layout. */
      const DIM = 0.28;
      const DIM_SCALE = 0.97;

      let tweens = [];
      let markers = [];
      let step = -1;

      function setStep(index) {
        if (index === step) return;
        step = index;
        steps.forEach((el, i) => el.classList.toggle('is-active', i === index));
      }

      function enable() {
        if (tweens.length) return;
        section.classList.add('host-is-sequenced');
        setStep(0);

        cards.forEach((card, i) => {
          /* Enter: from low and slightly small up to its resting size, mapped
             across the stretch between 80% and 40% of the viewport height —
             so the card is fully resolved by the time it reaches the middle of
             the screen, where it is being read. */
          tweens.push(
            gsap.fromTo(
              card,
              { opacity: DIM, scale: 0.95, y: 60 },
              {
                opacity: 1,
                scale: 1,
                y: 0,
                ease: 'none',
                scrollTrigger: {
                  trigger: card,
                  start: 'top 80%',
                  end: 'top 40%',
                  scrub: 0.4
                }
              }
            )
          );

          /* Leave: settle back to the dimmed state on the way out, which is
             what hands focus to the card coming up behind it.

             immediateRender: false matters — without it this tween would
             capture its "from" values at build time, when the enter tween has
             already parked the card at DIM, and the card would then brighten
             as it left. */
          tweens.push(
            gsap.fromTo(
              card,
              { opacity: 1, scale: 1 },
              {
                opacity: DIM,
                scale: DIM_SCALE,
                ease: 'none',
                immediateRender: false,
                scrollTrigger: {
                  trigger: card,
                  start: 'bottom 40%',
                  end: 'bottom 15%',
                  scrub: 0.4
                }
              }
            )
          );

          /* The rail follows whichever card currently straddles the middle
             band of the screen. */
          markers.push(
            ScrollTrigger.create({
              trigger: card,
              start: 'top 60%',
              end: 'bottom 40%',
              onToggle: (self) => {
                if (self.isActive) setStep(i);
              }
            })
          );
        });
      }

      function disable() {
        tweens.forEach((tween) => {
          if (tween.scrollTrigger) tween.scrollTrigger.kill();
          tween.kill();
        });
        markers.forEach((marker) => marker.kill());
        tweens = [];
        markers = [];
        section.classList.remove('host-is-sequenced');
        step = -1;
        gsap.set(cards, { clearProps: 'opacity,transform' });
        steps.forEach((el) => el.classList.remove('is-active'));
      }

      /* Below 1024px the two columns collapse into one, so there is no sticky
         text to hold the cards against — the plain list is the right layout. */
      const desktop = window.matchMedia('(min-width: 1025px)');

      function sync() {
        if (prefersReduced || !desktop.matches) disable();
        else enable();
      }

      sync();
      if (typeof desktop.addEventListener === 'function') {
        desktop.addEventListener('change', sync);
      } else if (typeof desktop.addListener === 'function') {
        desktop.addListener(sync);
      }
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
      if (!document.querySelector('#stories')) return;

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

    /* Stories From The Hour — one reel at a time, advanced by scroll.
       The section holds still while the reels change inside it: the outgoing
       reel dissolves out of focus as the incoming one resolves, which is the
       whole effect. No sliding, no carousel.

       Opt-in, exactly like the host cards: without this the markup is a plain
       vertical list of reels, which is what mobile and reduced-motion get. */
    storyReelSequence: function () {
      const section = document.querySelector('#stories');
      const track = document.querySelector('[data-reels-track]');
      if (!section || !track) return;

      const reels = Array.from(track.querySelectorAll('[data-reel]'));
      const ticks = Array.from(section.querySelectorAll('[data-reel-tick]'));
      const counter = section.querySelector('[data-reel-current]');
      if (reels.length < 2 || typeof ScrollTrigger === 'undefined') return;

      /* Scroll runway per reel. Longer than the host cards: a reel is a moving
         image, and it needs a beat to be watched rather than skimmed. */
      const VH_PER_REEL = 85;

      /* Slice of a slot where the two reels overlap. */
      const HANDOFF = 0.45;
      const TAIL = 0.55;

      /* Out of focus, not out of sight — the dissolve is what carries the
         transition, the blur only softens its edges. */
      const BLUR = 10;

      let timeline = null;
      let index = -1;

      function setIndex(next) {
        if (next === index) return;
        index = next;
        ticks.forEach((tick, i) => tick.classList.toggle('is-active', i === next));
        reels.forEach((reel, i) => {
          reel.classList.toggle('is-active', i === next);
          reel.setAttribute('aria-hidden', i === next ? 'false' : 'true');
        });
        if (counter) counter.textContent = String(next + 1).padStart(2, '0');
      }

      function enable() {
        if (timeline) return;
        section.classList.add('stories-is-sequenced');
        track.style.setProperty('--reels-track-height', `${reels.length * VH_PER_REEL}vh`);

        const viewport = track.querySelector('.reels-viewport');

        gsap.set(reels, { opacity: 0, filter: `blur(${BLUR}px)` });
        gsap.set(reels[0], { opacity: 1, filter: 'blur(0px)' });

        const last = reels.length - 1;
        const duration = last + HANDOFF + TAIL;

        index = -1;
        setIndex(0);

        timeline = gsap.timeline({
          defaults: { ease: 'none' },
          scrollTrigger: {
            trigger: track,
            start: () => `top ${parseFloat(getComputedStyle(viewport).top) || 0}px`,
            end: 'bottom bottom',
            invalidateOnRefresh: true,
            scrub: 0.4,
            onUpdate: (self) => {
              const t = self.progress * duration;
              setIndex(Math.max(0, Math.min(last, Math.floor(t + HANDOFF))));
            }
          }
        });

        for (let i = 0; i < last; i++) {
          const at = i + 1 - HANDOFF;
          timeline.to(reels[i], { opacity: 0, filter: `blur(${BLUR}px)`, duration: HANDOFF }, at);
          timeline.to(reels[i + 1], { opacity: 1, filter: 'blur(0px)', duration: HANDOFF }, at);
        }

        /* Hold the last reel rather than ending the section on a transition. */
        timeline.to({}, { duration: TAIL }, duration - TAIL);
      }

      function disable() {
        if (timeline) {
          if (timeline.scrollTrigger) timeline.scrollTrigger.kill();
          timeline.kill();
          timeline = null;
        }
        section.classList.remove('stories-is-sequenced');
        track.style.removeProperty('--reels-track-height');
        index = -1;
        gsap.set(reels, { clearProps: 'opacity,filter' });
        reels.forEach((reel) => {
          reel.classList.remove('is-active');
          reel.removeAttribute('aria-hidden');
        });
        ticks.forEach((tick) => tick.classList.remove('is-active'));
      }

      /* Below 1024px the reel already fills the column and there is no room to
         hold one still while the page moves — the list is the right shape. */
      const desktop = window.matchMedia('(min-width: 1025px)');

      function sync() {
        if (prefersReduced || !desktop.matches) disable();
        else enable();
      }

      sync();
      if (typeof desktop.addEventListener === 'function') {
        desktop.addEventListener('change', sync);
      } else if (typeof desktop.addListener === 'function') {
        desktop.addListener(sync);
      }
    },

    /* Google Reviews Reveal — only present when live review data exists */
    reviewsSequence: function () {
      if (prefersReduced) return;
      if (!document.querySelector('#reviews')) return;

      gsap.set('[data-reviews-anim="fade"]', { opacity: 0, y: 20 });

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: '#reviews',
          start: 'top 75%',
          once: true
        }
      });

      tl.to('[data-reviews-anim="fade"]', { opacity: 1, y: 0, duration: 0.8, stagger: 0.2, ease: 'power2.out' });
    },

    /* Phase 8: After Hours Section Reveal */
    afterHoursSequence: function () {
      if (prefersReduced) return;
      if (!document.querySelector('#after-hours')) return;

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
      if (!document.querySelector('#footer')) return;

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
    let autoCycleTimeout = null;
    const CYCLE_DELAY = 4000; // 4 seconds

    if (!buttons.length || !images.length) return;

    function transitionTo(index, onCompleteCallback) {
      if (isAnimating) {
        if (onCompleteCallback) onCompleteCallback();
        return;
      }
      isAnimating = true;

      const btn = buttons[index];
      const targetConfig = btn.getAttribute('data-config');
      const currentActiveBtn = document.querySelector('.config-item.active');
      const currentActiveImg = document.querySelector('.config-image.active');
      const targetImg = document.querySelector(`.config-image[data-img="${targetConfig}"]`);

      if (currentActiveBtn) currentActiveBtn.classList.remove('active');
      btn.classList.add('active');

      const finishTransition = () => {
        isAnimating = false;
        if (onCompleteCallback) onCompleteCallback();
      };

      // Transition logic
      if (prefersReduced) {
        // Simple crossfade for reduced motion
        gsap.to(currentActiveImg, { opacity: 0, duration: 0.5, onComplete: () => currentActiveImg.classList.remove('active') });
        targetImg.classList.add('active');
        gsap.fromTo(targetImg, { opacity: 0 }, { opacity: 1, duration: 0.5, onComplete: finishTransition });
      } else {
        // Grid mask transition
        const tl = gsap.timeline({ onComplete: finishTransition });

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
    }

    function triggerNext() {
      const activeBtn = document.querySelector('.config-item.active');
      if (!activeBtn) {
        startAutoCycle();
        return;
      }
      const currentIndex = Array.from(buttons).indexOf(activeBtn);
      const nextIndex = (currentIndex + 1) % buttons.length;
      transitionTo(nextIndex, () => {
        // Start the next timer only AFTER this transition is fully complete
        startAutoCycle();
      });
    }

    function startAutoCycle() {
      stopAutoCycle();
      autoCycleTimeout = setTimeout(triggerNext, CYCLE_DELAY);
    }

    function stopAutoCycle() {
      if (autoCycleTimeout) {
        clearTimeout(autoCycleTimeout);
        autoCycleTimeout = null;
      }
    }

    buttons.forEach((btn, index) => {
      btn.addEventListener('click', () => {
        if (isAnimating || btn.classList.contains('active')) return;
        stopAutoCycle();
        transitionTo(index, () => {
          startAutoCycle();
        });
      });
    });

    // Start auto cycling on load
    startAutoCycle();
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

  /* Phase 4b: Date Rail Filter Logic */
  function initDateRail() {
    const dateChips = document.querySelectorAll('[data-date-filter]');
    const eventRows = document.querySelectorAll('.event-row[data-date]');

    if (!dateChips.length || !eventRows.length) return;

    dateChips.forEach(chip => {
      chip.addEventListener('click', () => {
        // Update pressed state
        dateChips.forEach(c => c.setAttribute('aria-pressed', 'false'));
        chip.setAttribute('aria-pressed', 'true');

        const dateFilter = chip.getAttribute('data-date-filter');

        // Animate rows out then filter
        gsap.to(eventRows, {
          opacity: 0,
          y: 10,
          duration: 0.3,
          stagger: 0.05,
          ease: 'power2.in',
          onComplete: () => {
            eventRows.forEach(row => {
              if (dateFilter === 'all' || row.getAttribute('data-date') === dateFilter) {
                row.style.display = 'grid';
              } else {
                row.style.display = 'none';
              }
            });

            const visibleRows = Array.from(eventRows).filter(r => r.style.display !== 'none');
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
  /* Phase 6: Community Reel Animation */
  function initCommunityReel() {
    const wrapper = document.querySelector('.community-reel-wrapper');
    const reel = document.querySelector('.community-reel');
    
    if (!wrapper || !reel) return;

    if (prefersReduced) {
      // Just allow native scrolling if reduced motion
      wrapper.style.overflowX = 'auto';
      return;
    }

    // Duplicate content for seamless loop
    const content = reel.innerHTML;
    reel.innerHTML = content + content;

    // Wait a tick for DOM update to get accurate width
    setTimeout(() => {
      // Calculate total width of half the reel
      const reelWidth = reel.scrollWidth / 2;

      // Create the GSAP tween for continuous scrolling
      const tween = gsap.to(reel, {
        x: -reelWidth,
        duration: 40, // Slow, premium speed
        ease: 'none',
        repeat: -1,
        paused: false
      });

      // Pause on hover
      wrapper.addEventListener('mouseenter', () => tween.pause());
      wrapper.addEventListener('mouseleave', () => tween.play());

      // Basic drag/swipe support
      let isDown = false;
      let startX;
      let currentX;

      wrapper.addEventListener('mousedown', (e) => {
        isDown = true;
        tween.pause();
        startX = e.pageX - wrapper.offsetLeft;
        currentX = gsap.getProperty(reel, "x");
      });

      wrapper.addEventListener('mouseleave', () => {
        isDown = false;
        if (!tween.isActive()) tween.play();
      });

      wrapper.addEventListener('mouseup', () => {
        isDown = false;
        if (!tween.isActive()) tween.play();
      });

      wrapper.addEventListener('mousemove', (e) => {
        if (!isDown) return;
        e.preventDefault();
        const x = e.pageX - wrapper.offsetLeft;
        const walk = (x - startX); 
        
        let newX = currentX + walk;
        // Loop boundaries
        if (newX > 0) newX = -reelWidth + (newX % reelWidth);
        if (newX < -reelWidth) newX = newX % reelWidth;

        gsap.set(reel, { x: newX });
      });
      
      // Touch events for mobile swipe
      wrapper.addEventListener('touchstart', (e) => {
        isDown = true;
        tween.pause();
        startX = e.touches[0].pageX - wrapper.offsetLeft;
        currentX = gsap.getProperty(reel, "x");
      }, {passive: true});

      wrapper.addEventListener('touchend', () => {
        isDown = false;
        if (!tween.isActive()) tween.play();
      });

      wrapper.addEventListener('touchmove', (e) => {
        if (!isDown) return;
        const x = e.touches[0].pageX - wrapper.offsetLeft;
        const walk = (x - startX);
        
        let newX = currentX + walk;
        if (newX > 0) newX = -reelWidth + (newX % reelWidth);
        if (newX < -reelWidth) newX = newX % reelWidth;

        gsap.set(reel, { x: newX });
      }, {passive: true});
    }, 100);
  }

  /* --------------------------------------------------------------------------
     GRID MOTIF SYSTEM
     The 12-cell brand mark used as a layout language: a column ruler behind
     the page, a clock that fills with scroll progress, masks that dissolve
     cell by cell, and hour cells that track real time.
     -------------------------------------------------------------------------- */

  const GRID_COLS = 3;
  const GRID_ROWS = 4;
  const GRID_CELLS = GRID_COLS * GRID_ROWS;

  /* Build a dissolve mask inside a positioned container. Returns its cells. */
  function buildGridMask(host, cols, rows) {
    if (!host) return null;
    let mask = host.querySelector(':scope > .grid-mask');
    if (!mask) {
      const c = cols || GRID_COLS;
      const r = rows || GRID_ROWS;
      mask = document.createElement('div');
      mask.className = 'grid-mask';
      mask.setAttribute('aria-hidden', 'true');
      mask.style.setProperty('--mask-cols', c);
      mask.style.setProperty('--mask-rows', r);
      for (let i = 0; i < c * r; i++) {
        const cell = document.createElement('span');
        cell.className = 'grid-mask__cell';
        mask.appendChild(cell);
      }
      host.appendChild(mask);
      mask._cols = c;
      mask._rows = r;
    }
    return mask;
  }

  /* Tween vars that dissolve a mask away, cell by cell, on a diagonal sweep. */
  function dissolveVars(mask) {
    return {
      opacity: 0,
      duration: 0.5,
      ease: 'power2.inOut',
      stagger: {
        amount: 0.7,
        grid: [mask._rows || GRID_ROWS, mask._cols || GRID_COLS],
        from: 'start'
      }
    };
  }

  function maskCells(mask) {
    return mask ? mask.querySelectorAll('.grid-mask__cell') : [];
  }

  /* Column ruler — 12 hairlines aligned to the real container grid */
  function initGridRuler() {
    const rulers = document.querySelectorAll('[data-grid-ruler]');
    if (!rulers.length) return;

    rulers.forEach((ruler) => {
      const inner = ruler.querySelector('.grid-ruler__inner');
      if (!inner || inner.children.length) return;
      for (let i = 0; i < 12; i++) {
        const col = document.createElement('div');
        col.className = 'grid-ruler__col';
        col.style.setProperty('--i', i);
        inner.appendChild(col);
      }
    });

    /* Let the browser paint the collapsed state before releasing the draw-in */
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        rulers.forEach((ruler) => ruler.classList.add('is-visible'));
      });
    });
  }

  /* Scroll clock — page progress rendered as a filling 12-hour grid */
  function initScrollClock() {
    const clock = document.querySelector('[data-scroll-clock]');
    if (!clock || typeof ScrollTrigger === 'undefined') return;

    const grid = clock.querySelector('.scroll-clock__grid');
    const label = clock.querySelector('.scroll-clock__label');
    const cells = [];

    for (let i = 0; i < GRID_CELLS; i++) {
      const cell = document.createElement('span');
      cell.className = 'scroll-clock__cell';
      grid.appendChild(cell);
      cells.push(cell);
    }

    const snakeSequence = [0, 1, 2, 5, 4, 3, 6, 7, 8, 11, 10, 9];

    ScrollTrigger.create({
      trigger: document.body,
      start: 'top top',
      end: 'bottom bottom',
      onUpdate: (self) => {
        const step = Math.min(GRID_CELLS - 1, Math.floor(self.progress * GRID_CELLS));
        cells.forEach((cell, i) => {
          const order = snakeSequence.indexOf(i);
          cell.classList.toggle('is-filled', order < step);
          cell.classList.toggle('is-current', order === step);
        });
      }
    });

    /* Section number readout */
    document.querySelectorAll('[data-section-label]').forEach((section) => {
      ScrollTrigger.create({
        trigger: section,
        start: 'top 50%',
        end: 'bottom 50%',
        onToggle: (self) => {
          if (self.isActive && label) {
            label.textContent = section.getAttribute('data-section-label');
          }
        }
      });
    });

    /* Invert over the dark footer */
    const footer = document.getElementById('footer');
    if (footer) {
      ScrollTrigger.create({
        trigger: footer,
        start: 'top 50%',
        end: 'bottom 50%',
        onToggle: (self) => clock.classList.toggle('is-inverse', self.isActive)
      });
    }

    /* The rail only appears once the hero has been passed */
    ScrollTrigger.create({
      trigger: '#hero',
      start: 'bottom 85%',
      onEnter: () => clock.classList.add('is-visible'),
      onLeaveBack: () => clock.classList.remove('is-visible')
    });
  }

  /* The Chosen Hour — every brand grid lights the cell for the current hour */
  function initHourGrids() {
    const grids = document.querySelectorAll('[data-hour-grid]');
    const labels = document.querySelectorAll('[data-hour-label]');
    if (!grids.length && !labels.length) return;

    let lastIndex = -1;

    function paint() {
      const now = new Date();
      const hour12 = now.getHours() % 12 || 12;
      const index = hour12 - 1;
      const minutes = String(now.getMinutes()).padStart(2, '0');
      const hours = String(now.getHours()).padStart(2, '0');

      labels.forEach((el) => {
        el.textContent = `The hour / ${hours}:${minutes}`;
      });

      if (index === lastIndex) return;
      lastIndex = index;

      grids.forEach((grid) => {
        const cells = grid.querySelectorAll('.cell');
        cells.forEach((cell, i) => cell.classList.toggle('active', i === index));

        if (!prefersReduced && cells[index]) {
          gsap.fromTo(cells[index],
            { scale: 0.4, opacity: 0 },
            { scale: 1, opacity: 1, duration: 0.5, ease: 'back.out(1.6)' }
          );
        }
      });
    }

    paint();
    setInterval(paint, 20000);
  }

  /* Horizontal grid rhythm — a rule draws across the top of each section */
  function initSectionRules() {
    if (typeof ScrollTrigger === 'undefined') return;
    document.querySelectorAll('.section:not(.hero-section)').forEach((section) => {
      ScrollTrigger.create({
        trigger: section,
        start: 'top 92%',
        once: true,
        onEnter: () => section.classList.add('is-ruled')
      });
    });
  }

  /* Event rows — a 12-cell marker whose lit cell is the row's index */
  function initEventClocks() {
    document.querySelectorAll('.event-clock').forEach((marker) => {
      if (marker.children.length) return;
      const on = parseInt(marker.getAttribute('data-cell'), 10) || 0;
      for (let i = 0; i < GRID_CELLS; i++) {
        const cell = document.createElement('span');
        if (i === on) cell.className = 'is-on';
        marker.appendChild(cell);
      }
    });
  }

  /* Scroll-triggered grid dissolves on the major media blocks */
  function initGridDissolves() {
    if (prefersReduced || typeof ScrollTrigger === 'undefined') return;

    /* The reel frame is deliberately absent: it already has a blur-to-focus
       transition of its own, and a dissolve on top of that is two effects
       fighting over the same picture. */
    const targets = [
      '.host-stage',
      '.after-hours-image-wrapper',
      '.audience-card__media'
    ];

    /* querySelectorAll, not querySelector — the audience cards repeat, and the
       original single-element targets are unaffected by iterating. */
    targets.forEach((selector) => {
      document.querySelectorAll(selector).forEach((host) => {
        const mask = buildGridMask(host);
        ScrollTrigger.create({
          trigger: host,
          start: 'top 82%',
          once: true,
          onEnter: () => gsap.to(maskCells(mask), dissolveVars(mask))
        });
      });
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
      /* The panel is a fixed, full-height overlay with no close button of its
         own, so every reasonable way out has to be wired here: the toggle, a
         link, Escape, and a click on the page behind it. Without these the menu
         could only be dismissed by hitting the hamburger again. */
      const setOpen = (open) => {
        links.classList.toggle('active', open);
        toggle.setAttribute('aria-expanded', String(open));
        document.body.classList.toggle('nav-open', open);
      };

      setOpen(false);

      toggle.addEventListener('click', () => {
        setOpen(!links.classList.contains('active'));
      });

      // role="button" on a div earns no keyboard activation for free
      toggle.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          setOpen(!links.classList.contains('active'));
        }
      });

      links.querySelectorAll('.nav-link').forEach((link) => {
        link.addEventListener('click', () => setOpen(false));
      });

      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') setOpen(false);
      });

      document.addEventListener('click', (e) => {
        if (!links.classList.contains('active')) return;
        if (links.contains(e.target) || toggle.contains(e.target)) return;
        setOpen(false);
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
    initDateRail();
    initHostSelector();
    initCommunityReel();

    // Grid motif — structure first, so it is in place before anything animates
    initGridRuler();
    initEventClocks();
    initHourGrids();
    initGridDissolves();

    // Play intro sequence, then reveal page content
    Animations.introAnimation(() => {
      Animations.heroSequence();
      Animations.spaceSequence();
      Animations.eventSequence();
      Animations.hostSequence();
      Animations.hostCardSequence();
      Animations.communitySequence();
      Animations.storySequence();
      Animations.storyReelSequence();
      Animations.reviewsSequence();
      Animations.afterHoursSequence();
      Animations.footerSequence();
      Animations.revealElements();
      Animations.imageReveal();
      initSectionRules();
      initScrollClock();

      /* Last: the hero video is the heaviest asset on the site, so it only gets
         the connection once everything else has been revealed. */
      initHeroVideo();
    });
  }

  // Expose API
  global.TheHourEditMotion = {
    init: init,
    Animations: Animations,
    getLenis: () => lenisInstance,
    /* Shared so other pages can reuse the grid-dissolve language */
    buildGridMask: buildGridMask,
    dissolveVars: dissolveVars,
    maskCells: maskCells,
    prefersReducedMotion: () => prefersReduced
  };

  // Auto-init on DOM ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

})(window);
