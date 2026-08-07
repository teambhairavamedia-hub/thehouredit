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
      this.initProgressNavigation();
      this.initExperienceCardSelection();
      this.initInfoCardSelection();
      this.initAddonSelection();
      this.initStepTransitions();
      console.log('✨ The Hour Edit Luxury Concierge Booking Engine Active');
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
