/* ==========================================================================
   THE HOUR EDIT — COMPONENT INTERACTION LOGIC (PHASE 2)
   Navbar, Experience Filters, "Edit Your Hour" Estimator, Reservation Modal
   ========================================================================== */

(function () {
  'use strict';

  document.addEventListener('DOMContentLoaded', () => {
    initHeaderScroll();
    initMagneticButtons();
    initMobileMenu();
    initExperienceFilters();
    initHourEstimator();
    initModalToggle();
  });

  /**
   * 1. Header Navigation Morph on Scroll
   */
  function initHeaderScroll() {
    const header = document.querySelector('.header-nav');
    if (!header) return;

    const handleScroll = () => {
      if (window.scrollY > 40) {
        header.classList.add('scrolled');
      } else {
        header.classList.remove('scrolled');
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
  }

  /**
   * 2. Magnetic Buttons Effect
   */
  function initMagneticButtons() {
    const magneticBtns = document.querySelectorAll('[data-magnetic]');
    if (window.innerWidth < 1024) return;

    magneticBtns.forEach((btn) => {
      btn.addEventListener('mousemove', (e) => {
        const rect = btn.getBoundingClientRect();
        const x = e.clientX - rect.left - rect.width / 2;
        const y = e.clientY - rect.top - rect.height / 2;

        gsap.to(btn, {
          x: x * 0.3,
          y: y * 0.3,
          duration: 0.4,
          ease: 'power2.out',
        });
      });

      btn.addEventListener('mouseleave', () => {
        gsap.to(btn, {
          x: 0,
          y: 0,
          duration: 0.6,
          ease: 'power3.out',
        });
      });
    });
  }

  /**
   * 3. Mobile Menu Toggle
   */
  function initMobileMenu() {
    const toggleBtn = document.querySelector('.mobile-toggle');
    const navLinks = document.querySelector('.nav-links');
    if (!toggleBtn || !navLinks) return;

    toggleBtn.addEventListener('click', () => {
      const isOpen = navLinks.classList.toggle('active');
      toggleBtn.classList.toggle('open', isOpen);
    });

    navLinks.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        navLinks.classList.remove('active');
      });
    });
  }

  /**
   * 4. Multi-Experience Filtering
   */
  function initExperienceFilters() {
    const filterBtns = document.querySelectorAll('[data-filter]');
    const cards = document.querySelectorAll('[data-category]');

    if (!filterBtns.length) return;

    filterBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const category = btn.getAttribute('data-filter');

        filterBtns.forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');

        cards.forEach((card) => {
          const cardCat = card.getAttribute('data-category');
          if (category === 'all' || cardCat === category) {
            card.style.display = 'flex';
            if (window.gsap) {
              gsap.fromTo(card, { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.5, ease: 'power2.out' });
            }
          } else {
            card.style.display = 'none';
          }
        });
      });
    });
  }

  /**
   * 5. Interactive "Edit Your Hour" Estimator
   */
  function initHourEstimator() {
    const intentionPills = document.querySelectorAll('[data-estimator-intention]');
    const durationPills = document.querySelectorAll('[data-estimator-duration]');
    const guestsPills = document.querySelectorAll('[data-estimator-guests]');

    const summarySpace = document.getElementById('summarySpace');
    const summaryRate = document.getElementById('summaryRate');

    if (!summarySpace) return;

    let selectedIntention = 'Create';
    let selectedDuration = '1 Hour';
    let selectedGuests = '1-5';

    function updateSummary() {
      let spaceName = 'The Studio Loft';
      let estRate = '₹2,500 / hr';

      if (selectedIntention === 'Gather' || selectedGuests === '16-40' || selectedGuests === '40+') {
        spaceName = 'The Main Atrium & Courtyard';
        estRate = '₹6,500 / hr';
      } else if (selectedIntention === 'Restore') {
        spaceName = 'The Sun Courtyard';
        estRate = '₹3,500 / hr';
      } else if (selectedIntention === 'Record') {
        spaceName = 'Acoustic Podcast Suite';
        estRate = '₹2,000 / hr';
      }

      summarySpace.textContent = `${spaceName} (${selectedDuration}, ${selectedGuests} Guests)`;
      summaryRate.textContent = estRate;

      if (window.gsap) {
        gsap.fromTo('#summaryCard', { scale: 0.98 }, { scale: 1, duration: 0.3, ease: 'power2.out' });
      }
    }

    function setupPills(pills, setterKey) {
      pills.forEach((pill) => {
        pill.addEventListener('click', () => {
          const parent = pill.parentElement;
          parent.querySelectorAll('.option-pill').forEach((p) => p.classList.remove('active'));
          pill.classList.add('active');

          const val = pill.textContent.trim();
          if (setterKey === 'intention') selectedIntention = val;
          if (setterKey === 'duration') selectedDuration = val;
          if (setterKey === 'guests') selectedGuests = val;

          updateSummary();
        });
      });
    }

    setupPills(intentionPills, 'intention');
    setupPills(durationPills, 'duration');
    setupPills(guestsPills, 'guests');
  }

  /**
   * 6. Reservation Inquiry Modal Toggle
   */
  function initModalToggle() {
    const modal = document.getElementById('reservationModal');
    const openBtns = document.querySelectorAll('[data-open-modal]');
    const closeBtns = document.querySelectorAll('[data-close-modal]');

    if (!modal) return;

    openBtns.forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        modal.style.display = 'flex';
        if (window.gsap) {
          gsap.fromTo(modal, { opacity: 0 }, { opacity: 1, duration: 0.4 });
          gsap.fromTo(modal.querySelector('.modal-content'), { y: 40, opacity: 0 }, { y: 0, opacity: 1, duration: 0.5, delay: 0.1 });
        }
      });
    });

    closeBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        if (window.gsap) {
          gsap.to(modal, {
            opacity: 0,
            duration: 0.3,
            onComplete: () => {
              modal.style.display = 'none';
            },
          });
        } else {
          modal.style.display = 'none';
        }
      });
    });
  }
})();
