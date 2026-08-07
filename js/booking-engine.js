/* ==========================================================================
   THE HOUR EDIT — LUXURY CONCIERGE BOOKING MOTION ENGINE (js/booking-engine.js)
   GSAP + Lenis + FLIP Interaction & State Framework
   ========================================================================== */

(function (global) {
  'use strict';

  if (typeof gsap === 'undefined') {
    console.warn('GSAP is required for The Hour Edit booking engine.');
    return;
  }

  const BookingState = {
    currentStep: 1,
    totalSteps: 6,
    selectedExperience: null,
    eventDetails: {
      date: null,
      time: null,
      guests: '1-10',
      duration: '3-hours',
      spaceSetup: 'workshop'
    },
    selectedAddons: [],
    stepTitles: [
      'Choose Experience',
      'Event Details',
      'Venue Transformation',
      'Enhancements',
      'Review Plan',
      'Send Inquiry'
    ]
  };

  const BookingEngine = {
    init: function () {
      this.initHeroAnimations();
      this.initFloatingCardsMotion();
      this.initHeroScrollTransition();
      this.initProgressNavigation();
      this.initExperienceCardSelection();
      this.initInfoCardSelection();
      this.initAddonSelection();
      this.initStepTransitions();
      console.log('✨ The Hour Edit Phase 2 Hero & Luxury Concierge Motion Engine Active');
    },

    /* ------------------------------------------------------------------------
       0. PHASE 2 HERO ANIMATION ENGINE
       ------------------------------------------------------------------------ */
    initHeroAnimations: function () {
      const heroTitle = document.querySelector('.booking-hero-title');
      const kicker = document.querySelector('[data-hero-animate="fade-down"]');
      const subtitle = document.querySelector('[data-hero-animate="fade-up"]');
      const ctas = document.querySelector('[data-hero-animate="stagger-btns"]');
      const trustRow = document.querySelector('[data-hero-animate="trust-chips"]');
      const roadmap = document.querySelector('[data-hero-animate="roadmap"]');
      const bgMedia = document.querySelector('.booking-hero-bg-media');

      if (bgMedia) {
        gsap.to(bgMedia, { scale: 1.12, duration: 18, repeat: -1, yoyo: true, ease: 'sine.inOut' });
      }

      if (typeof SplitType !== 'undefined' && heroTitle) {
        new SplitType(heroTitle, { types: 'lines, words' });
      }

      const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });

      if (kicker) tl.fromTo(kicker, { opacity: 0, y: -20 }, { opacity: 1, y: 0, duration: 0.6 }, 0.1);
      if (heroTitle) {
        const words = heroTitle.querySelectorAll('.word');
        if (words.length) {
          tl.fromTo(words, { opacity: 0, filter: 'blur(10px)', y: 25 }, { opacity: 1, filter: 'blur(0px)', y: 0, duration: 0.8, stagger: 0.05 }, 0.2);
        } else {
          tl.fromTo(heroTitle, { opacity: 0, filter: 'blur(10px)', y: 25 }, { opacity: 1, filter: 'blur(0px)', y: 0, duration: 0.8 }, 0.2);
        }
      }
      if (subtitle) tl.fromTo(subtitle, { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.6 }, 0.5);
      if (ctas) tl.fromTo(ctas.children, { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.5, stagger: 0.1 }, 0.65);
      if (trustRow) tl.fromTo(trustRow.children, { opacity: 0, scale: 0.9 }, { opacity: 1, scale: 1, duration: 0.5, stagger: 0.06 }, 0.8);
      if (roadmap) tl.fromTo(roadmap, { opacity: 0, y: 30, scale: 0.96 }, { opacity: 1, y: 0, scale: 1, duration: 0.7, ease: 'back.out(1.4)' }, 0.95);
    },

    initFloatingCardsMotion: function () {
      const cards = document.querySelectorAll('.floating-exp-card');
      if (!cards.length) return;

      cards.forEach((card, i) => {
        gsap.to(card, {
          y: `-=${10 + (i % 3) * 4}`,
          duration: 3 + (i % 3) * 0.6,
          repeat: -1,
          yoyo: true,
          ease: 'sine.inOut',
          delay: i * 0.2
        });
      });

      if (window.innerWidth >= 1024) {
        window.addEventListener('mousemove', (e) => {
          const mouseX = (e.clientX / window.innerWidth - 0.5) * 2;
          const mouseY = (e.clientY / window.innerHeight - 0.5) * 2;

          cards.forEach((card) => {
            const depth = parseFloat(card.dataset.depth) || 15;
            gsap.to(card, {
              x: mouseX * depth,
              y: mouseY * depth,
              duration: 0.8,
              ease: 'power2.out',
              overwrite: 'auto'
            });
          });
        });
      }
    },

    initHeroScrollTransition: function () {
      if (typeof ScrollTrigger === 'undefined') return;

      const heroSection = document.getElementById('bookingHero');
      const heroContent = document.querySelector('.booking-hero-content');
      const floatingCards = document.querySelectorAll('.floating-exp-card');
      const progressHeader = document.getElementById('bookingProgressHeader');

      if (!heroSection) return;

      if (heroContent) {
        gsap.to(heroContent, {
          opacity: 0,
          y: -50,
          ease: 'none',
          scrollTrigger: {
            trigger: heroSection,
            start: 'top top',
            end: 'bottom 40%',
            scrub: true
          }
        });
      }

      if (floatingCards.length) {
        gsap.to(floatingCards, {
          opacity: 0,
          scale: 0.85,
          y: -80,
          ease: 'none',
          scrollTrigger: {
            trigger: heroSection,
            start: 'top top',
            end: 'bottom 40%',
            scrub: true
          }
        });
      }
    },

    /* ------------------------------------------------------------------------
       1. STICKY PROGRESS NAVIGATION LOGIC
       ------------------------------------------------------------------------ */
    initProgressNavigation: function () {
      const stepItems = document.querySelectorAll('.progress-step-item');
      const fillLines = document.querySelectorAll('.progress-line-fill');

      stepItems.forEach((item) => {
        item.addEventListener('click', () => {
          const stepNum = parseInt(item.dataset.stepIndex, 10);
          if (stepNum && stepNum <= BookingState.currentStep) {
            this.goToStep(stepNum);
          }
        });
      });
    },

    goToStep: function (stepNum) {
      if (stepNum < 1 || stepNum > BookingState.totalSteps) return;

      BookingState.currentStep = stepNum;

      const stepItems = document.querySelectorAll('.progress-step-item');
      const fillLines = document.querySelectorAll('.progress-line-fill');

      stepItems.forEach((item, idx) => {
        const step = idx + 1;
        item.classList.remove('active', 'completed');

        if (step === stepNum) {
          item.classList.add('active');
        } else if (step < stepNum) {
          item.classList.add('completed');
        }
      });

      fillLines.forEach((line, idx) => {
        const lineStep = idx + 1;
        if (lineStep < stepNum) {
          gsap.to(line, { width: '100%', duration: 0.4, ease: 'power2.out' });
        } else {
          gsap.to(line, { width: '0%', duration: 0.4, ease: 'power2.out' });
        }
      });

      // Animate Step Section Reveal
      const stepSections = document.querySelectorAll('.booking-step-section');
      stepSections.forEach((sec, idx) => {
        const step = idx + 1;
        if (step === stepNum) {
          sec.style.display = 'block';
          gsap.fromTo(
            sec,
            { opacity: 0, y: 30, filter: 'blur(8px)' },
            { opacity: 1, y: 0, filter: 'blur(0px)', duration: 0.6, ease: 'power2.out' }
          );
        } else {
          sec.style.display = 'none';
        }
      });
    },

    /* ------------------------------------------------------------------------
       2. EXPERIENCE CARD SELECTION LOGIC
       ------------------------------------------------------------------------ */
    initExperienceCardSelection: function () {
      const cards = document.querySelectorAll('.booking-card[data-experience-id]');
      cards.forEach((card) => {
        card.addEventListener('click', () => {
          cards.forEach((c) => c.classList.remove('selected'));
          card.classList.add('selected');
          BookingState.selectedExperience = card.dataset.experienceId;

          // Subtle GSAP bounce-back pulse on selection
          gsap.fromTo(
            card,
            { scale: 0.98 },
            { scale: 1, duration: 0.4, ease: 'back.out(1.7)' }
          );
        });
      });
    },

    /* ------------------------------------------------------------------------
       3. INFO INPUT CARD SELECTION
       ------------------------------------------------------------------------ */
    initInfoCardSelection: function () {
      const optionCards = document.querySelectorAll('.info-option-card');
      optionCards.forEach((card) => {
        card.addEventListener('click', () => {
          const group = card.dataset.infoGroup;
          if (group) {
            document.querySelectorAll(`.info-option-card[data-info-group="${group}"]`).forEach((c) => {
              c.classList.remove('selected');
            });
            card.classList.add('selected');
          }
        });
      });
    },

    /* ------------------------------------------------------------------------
       4. ADDON ENHANCEMENT TOGGLE LOGIC
       ------------------------------------------------------------------------ */
    initAddonSelection: function () {
      const addonCards = document.querySelectorAll('.addon-card');
      addonCards.forEach((card) => {
        card.addEventListener('click', () => {
          const addonId = card.dataset.addonId;
          const isSelected = card.classList.toggle('selected');

          if (isSelected && addonId) {
            if (!BookingState.selectedAddons.includes(addonId)) {
              BookingState.selectedAddons.push(addonId);
            }
          } else if (addonId) {
            BookingState.selectedAddons = BookingState.selectedAddons.filter((id) => id !== addonId);
          }

          // GSAP scale feedback
          gsap.fromTo(
            card,
            { scale: 0.98 },
            { scale: 1, duration: 0.3, ease: 'power2.out' }
          );
        });
      });
    },

    /* ------------------------------------------------------------------------
       5. REUSABLE ANIMATION PRESETS & STEP TRANSITIONS
       ------------------------------------------------------------------------ */
    initStepTransitions: function () {
      const autoFades = document.querySelectorAll('[data-booking-animate]');
      autoFades.forEach((el) => {
        gsap.fromTo(
          el,
          { opacity: 0, y: 25 },
          { opacity: 1, y: 0, duration: 0.6, ease: 'power2.out', scrollTrigger: { trigger: el, start: 'top 90%' } }
        );
      });
    }
  };

  global.TheHourEditBooking = BookingEngine;
  document.addEventListener('DOMContentLoaded', () => BookingEngine.init());
})(window);
