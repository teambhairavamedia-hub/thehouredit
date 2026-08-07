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

  const ExperienceData = {
    wedding: { title: '💍 Intimate Wedding & Reception', desc: 'Perfect for intimate ceremonies, vow renewals, receptions, and family celebrations.', capacity: 'Up to 120 Guests', setup: 'Banquet Long Table & Floral Arch Rigs', estTime: '4–6 Hours' },
    birthday: { title: '🎂 Birthday & Milestone Celebration', desc: 'Custom party setups with lounge seating, dance floor space, and ambient lighting.', capacity: 'Up to 60 Guests', setup: 'Lounge & Cocktail Reception', estTime: '2–3 Hours' },
    workshop: { title: '🎨 Tactile Workshop & Atelier', desc: 'Oak masterclass tables, daylight studio rigs, and hands-on maker equipment.', capacity: 'Up to 40 Guests', setup: 'Masterclass Atelier Tables', estTime: '2 Hours' },
    wellness: { title: '🧘 Morning Sound Sanctuary & Yoga', desc: 'Serene open floor plan cleared for acoustic gongs, yoga mats, and breathwork.', capacity: 'Up to 35 Guests', setup: 'Open Floor & Cushion Circle', estTime: '1.5 Hours' },
    podcast: { title: '🎙 Broadcast Podcast & Audio Suite', desc: 'Acoustically damped timber lounge with multi-mic arrays and broadcast rigs.', capacity: 'Up to 6 Guests', setup: 'Acoustic Sound Suite Rigs', estTime: '1 Hour' },
    photoshoot: { title: '📸 Editorial Fashion & Portraiture', desc: 'Seamless backdrop stands, natural light diffusers, and private changing suites.', capacity: 'Up to 15 Guests', setup: 'Studio Backdrop & Daylight Rigs', estTime: '3 Hours' },
    corporate: { title: '🏢 Strategy Salon & Executive Retreat', desc: 'Projection displays, breakout lounge modules, and private espresso service.', capacity: 'Up to 25 Guests', setup: 'Executive U-Shape / Boardroom', estTime: '3–4 Hours' },
    performance: { title: '🎭 Acoustic Music & Intimate Stage', desc: 'Warm timber stage setup with ambient spot lighting and acoustic audio system.', capacity: 'Up to 70 Guests', setup: 'Tiered Seating & Stage', estTime: '3 Hours' },
    exhibition: { title: '🖼 Art Gallery & Design Showcase', desc: 'Track lighting grid, display plinths, and open gallery floor for art reveals.', capacity: 'Up to 80 Guests', setup: 'Gallery Plinths & Track Light Grid', estTime: '4 Hours' },
    dining: { title: '🍷 Candlelight Supper Club & Dining', desc: 'Communal long table arrangement, mood lighting, and chef plating station.', capacity: 'Up to 24 Guests', setup: 'Grand Feast Table', estTime: '3 Hours' },
    community: { title: '☕ Community Gathering & Social', desc: 'Informal lounge seating, coffee bar access, and open floor networking.', capacity: 'Up to 65 Guests', setup: 'Open Lounge & Standing Social', estTime: '2.5 Hours' },
    launch: { title: '🎤 Brand Reveal & Product Launch', desc: 'Spotlight stage, media wall backdrop, and cocktail service layout.', capacity: 'Up to 90 Guests', setup: 'Reveal Stage & Cocktail Rigs', estTime: '4 Hours' }
  };

  const BookingEngine = {
    init: function () {
      this.initHeroAnimations();
      this.initFloatingCardsMotion();
      this.initHeroScrollTransition();
      this.initProgressNavigation();
      this.initExperienceCardSelection();
      this.initCalendarWidget();
      this.initGuestSliderAndChips();
      this.initSeatingAndOptions();
      this.initMoodboardUploader();
      this.initTransformationStage();
      this.initInfoCardSelection();
      this.initAddonSelection();
      this.initStepTransitions();
      console.log('✨ The Hour Edit Phase 5 Transformation Stage Motion Engine Active');
    },

    /* ------------------------------------------------------------------------
       2B. PHASE 4 EVENT DETAILS INTERACTIVE HANDLERS
       ------------------------------------------------------------------------ */
    initCalendarWidget: function () {
      const grid = document.getElementById('calDaysGrid');
      const monthYear = document.getElementById('calMonthYear');
      if (!grid) return;

      const daysInFeb = 28;
      let html = '';
      
      // Feb 2026 starts on Sunday (day 0)
      for (let i = 1; i <= daysInFeb; i++) {
        const isSelected = i === 14 ? 'selected' : '';
        const isDisabled = i < 5 ? 'disabled' : '';
        html += `<div class="calendar-day ${isSelected} ${isDisabled}" data-day="${i}">${i}</div>`;
      }
      grid.innerHTML = html;

      grid.querySelectorAll('.calendar-day:not(.disabled)').forEach((dayEl) => {
        dayEl.addEventListener('click', () => {
          grid.querySelectorAll('.calendar-day').forEach((d) => d.classList.remove('selected'));
          dayEl.classList.add('selected');
          const dayNum = dayEl.dataset.day;
          BookingState.eventDetails.date = `${dayNum} Feb 2026`;
          
          const sumDate = document.getElementById('sumDate');
          if (sumDate) {
            sumDate.textContent = `${dayNum} Feb 2026`;
            gsap.fromTo(sumDate, { opacity: 0, y: -4 }, { opacity: 1, y: 0, duration: 0.3 });
          }
        });
      });
    },

    initGuestSliderAndChips: function () {
      const slider = document.getElementById('guestRangeInput');
      const display = document.getElementById('guestSliderDisplay');
      const sumGuests = document.getElementById('sumGuests');
      const chips = document.querySelectorAll('.guest-chip');

      const updateGuests = (val) => {
        BookingState.eventDetails.guests = `${val} Guests`;
        if (display) display.textContent = val;
        if (sumGuests) {
          sumGuests.textContent = `${val} Guests`;
          gsap.fromTo(sumGuests, { opacity: 0, scale: 0.9 }, { opacity: 1, scale: 1, duration: 0.3 });
        }
      };

      if (slider) {
        slider.addEventListener('input', (e) => {
          const val = e.target.value;
          chips.forEach((c) => c.classList.remove('selected'));
          updateGuests(val);
        });
      }

      chips.forEach((chip) => {
        chip.addEventListener('click', () => {
          chips.forEach((c) => c.classList.remove('selected'));
          chip.classList.add('selected');
          const val = chip.dataset.guestVal;
          if (slider) slider.value = val;
          updateGuests(val);
        });
      });
    },

    initSeatingAndOptions: function () {
      // Time Slot Selection
      const timeCards = document.querySelectorAll('[data-time-slot]');
      const sumTime = document.getElementById('sumTime');
      timeCards.forEach((c) => {
        c.addEventListener('click', () => {
          timeCards.forEach((card) => card.classList.remove('selected'));
          c.classList.add('selected');
          const val = c.dataset.timeSlot;
          BookingState.eventDetails.time = val;
          if (sumTime) sumTime.textContent = val;
        });
      });

      // Duration Selection
      const durCards = document.querySelectorAll('[data-duration-val]');
      const sumDuration = document.getElementById('sumDuration');
      durCards.forEach((c) => {
        c.addEventListener('click', () => {
          durCards.forEach((card) => card.classList.remove('selected'));
          c.classList.add('selected');
          const val = c.dataset.durationVal;
          BookingState.eventDetails.duration = val;
          if (sumDuration) sumDuration.textContent = val;
        });
      });

      // Seating Setup Selection
      const setupCards = document.querySelectorAll('[data-setup-val]');
      const sumSetup = document.getElementById('sumSetup');
      setupCards.forEach((c) => {
        c.addEventListener('click', () => {
          setupCards.forEach((card) => card.classList.remove('selected'));
          c.classList.add('selected');
          const val = c.dataset.setupVal;
          BookingState.eventDetails.spaceSetup = val;
          if (sumSetup) sumSetup.textContent = val;
        });
      });

      // Special Requirements Toggle Cards
      const reqCards = document.querySelectorAll('[data-req-id]');
      const sumTagsContainer = document.getElementById('sumRequirementsTags');

      reqCards.forEach((c) => {
        c.addEventListener('click', () => {
          c.classList.toggle('selected');
          
          if (sumTagsContainer) {
            const selectedReqs = Array.from(document.querySelectorAll('[data-req-id].selected')).map(el => el.dataset.reqId);
            if (selectedReqs.length) {
              sumTagsContainer.innerHTML = selectedReqs.map(r => `<span class="tag tag-terracotta" style="font-size: 0.65rem;">${r}</span>`).join('');
            } else {
              sumTagsContainer.innerHTML = '<span class="tag" style="font-size: 0.65rem;">Standard Setup Included</span>';
            }
          }
        });
      });
    },

    initMoodboardUploader: function () {
      const dropzone = document.getElementById('moodboardDropzone');
      const fileInput = document.getElementById('moodboardFileInput');
      const grid = document.getElementById('uploadedPreviewsGrid');

      if (!dropzone || !fileInput) return;

      dropzone.addEventListener('click', () => fileInput.click());

      const handleFiles = (files) => {
        Array.from(files).forEach((file) => {
          if (!file.type.startsWith('image/')) return;

          const reader = new FileReader();
          reader.onload = (e) => {
            const card = document.createElement('div');
            card.className = 'upload-preview-card';
            card.innerHTML = `
              <img src="${e.target.result}" alt="Moodboard Inspiration">
              <div class="upload-preview-remove">×</div>
            `;

            card.querySelector('.upload-preview-remove').addEventListener('click', (evt) => {
              evt.stopPropagation();
              card.remove();
            });

            if (grid) grid.appendChild(card);
            gsap.fromTo(card, { scale: 0.8, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.4, ease: 'back.out(1.5)' });
          };
          reader.readAsDataURL(file);
        });
      };

      fileInput.addEventListener('change', (e) => handleFiles(e.target.files));

      dropzone.addEventListener('dragover', (e) => {
        e.preventDefault();
        dropzone.style.borderColor = 'var(--accent-terracotta)';
      });

      dropzone.addEventListener('dragleave', () => {
        dropzone.style.borderColor = 'var(--border-color)';
      });

      dropzone.addEventListener('drop', (e) => {
        e.preventDefault();
        dropzone.style.borderColor = 'var(--border-color)';
        if (e.dataTransfer.files) handleFiles(e.dataTransfer.files);
      });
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

          if (stepNum === 3) {
            this.updateTransformationStage();
          }
          if (stepNum === 4) {
            this.initEnhancementsStep();
          }
          if (stepNum === 5) {
            this.initReviewStep();
          }
          if (stepNum === 6) {
            this.initInquiryStep();
          }
          if (stepNum === 7) {
            this.initSuccessStep();
          }
        } else {
          sec.style.display = 'none';
        }
      });
    },

    /* ------------------------------------------------------------------------
       2C. PHASE 5 TRANSFORMATION STAGE ENGINE
       ------------------------------------------------------------------------ */
    initTransformationStage: function () {
      const stageNodes = document.querySelectorAll('.stage-node');
      const progress = document.getElementById('stageTimelineProgress');
      const layers = document.querySelectorAll('.trans-layer');

      stageNodes.forEach((node) => {
        node.addEventListener('click', () => {
          const stageNum = parseInt(node.dataset.stage, 10);
          stageNodes.forEach((n) => n.classList.remove('active'));
          node.classList.add('active');

          if (progress) {
            progress.style.width = `${stageNum * 20}%`;
          }

          layers.forEach((layer, idx) => {
            if (idx + 1 === stageNum) {
              layer.classList.add('active');
              gsap.fromTo(layer, { opacity: 0, scale: 1.05 }, { opacity: 1, scale: 1, duration: 0.7, ease: 'power2.out' });
            } else {
              layer.classList.remove('active');
            }
          });
        });
      });
    },

    updateTransformationStage: function () {
      const specText = document.getElementById('stageSpecText');
      const expId = BookingState.selectedExperience || 'wedding';
      const details = BookingState.eventDetails;

      const expLabels = {
        wedding: 'Intimate Wedding',
        birthday: 'Birthday Celebration',
        workshop: 'Tactile Workshop',
        wellness: 'Sound Sanctuary',
        podcast: 'Podcast Audio Suite',
        photoshoot: 'Editorial Photoshoot',
        corporate: 'Strategy Salon',
        performance: 'Acoustic Performance',
        exhibition: 'Art Exhibition',
        dining: 'Supper Club',
        community: 'Community Gathering',
        launch: 'Brand Reveal'
      };

      const title = expLabels[expId] || 'Bespoke Experience';
      const guests = details.guests || '50 Guests';
      const setup = details.spaceSetup || 'Custom Layout';

      if (specText) {
        specText.textContent = `${title} • ${guests} • ${setup}`;
      }

      // Dynamic Image Maps based on event type
      const imageMaps = {
        wedding: {
          furniture: 'https://images.unsplash.com/photo-1519167758481-83f550bb49b3?auto=format&fit=crop&w=1600&q=80',
          decor: 'https://images.unsplash.com/photo-1530103862676-de8c9debad1d?auto=format&fit=crop&w=1600&q=80',
          final: 'https://images.unsplash.com/photo-1511795409834-ef04bbd61622?auto=format&fit=crop&w=1600&q=80'
        },
        workshop: {
          furniture: 'https://images.unsplash.com/photo-1513364776144-60967b0f800f?auto=format&fit=crop&w=1600&q=80',
          decor: 'https://images.unsplash.com/photo-1582555172866-f73bb12a2ab3?auto=format&fit=crop&w=1600&q=80',
          final: 'https://images.unsplash.com/photo-1529156069898-49953e39b3ac?auto=format&fit=crop&w=1600&q=80'
        },
        wellness: {
          furniture: 'https://images.unsplash.com/photo-1545205597-3d9d02c29597?auto=format&fit=crop&w=1600&q=80',
          decor: 'https://images.unsplash.com/photo-1506126613408-eca07ce68773?auto=format&fit=crop&w=1600&q=80',
          final: 'https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?auto=format&fit=crop&w=1600&q=80'
        },
        podcast: {
          furniture: 'https://images.unsplash.com/photo-1478737270239-2f02b77fc618?auto=format&fit=crop&w=1600&q=80',
          decor: 'https://images.unsplash.com/photo-1590602847861-f357a9332bbc?auto=format&fit=crop&w=1600&q=80',
          final: 'https://images.unsplash.com/photo-1516280440614-37939bbacd81?auto=format&fit=crop&w=1600&q=80'
        },
        corporate: {
          furniture: 'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&w=1600&q=80',
          decor: 'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=1600&q=80',
          final: 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=1600&q=80'
        }
      };

      const map = imageMaps[expId] || imageMaps.wedding;
      const furnImg = document.getElementById('transFurnitureImg');
      const decorImg = document.getElementById('transDecorImg');
      const finalImg = document.getElementById('transFinalImg');

      if (furnImg) furnImg.src = map.furniture;
      if (decorImg) decorImg.src = map.decor;
    },

    selectExperience: function (expId) {
      const cards = document.querySelectorAll('.booking-card[data-experience-id]');
      const grid = document.querySelector('.booking-experience-grid');
      const card = document.querySelector(`.booking-card[data-experience-id="${expId}"]`);
      const modal = document.getElementById('expModal');
      const backdrop = document.getElementById('expModalBackdrop');

      if (!card || !ExperienceData[expId]) return;

      cards.forEach((c) => c.classList.remove('selected'));
      card.classList.add('selected');
      if (grid) grid.classList.add('has-selection');
      BookingState.selectedExperience = expId;

      // Populate modal
      const data = ExperienceData[expId];
      document.getElementById('prevTitle').textContent = data.title;
      document.getElementById('prevDesc').textContent = data.desc;
      document.getElementById('prevCapacity').textContent = data.capacity;
      document.getElementById('prevSetup').textContent = data.setup;
      document.getElementById('prevTime').textContent = data.estTime;

      // Show modal + backdrop
      if (modal && backdrop) {
        backdrop.classList.add('active');
        modal.classList.add('active');
      }

      // Card pulse
      gsap.fromTo(card, { scale: 0.98 }, { scale: 1.02, duration: 0.4, ease: 'back.out(1.7)' });
    },

    closeExpModal: function () {
      const modal = document.getElementById('expModal');
      const backdrop = document.getElementById('expModalBackdrop');
      if (modal) modal.classList.remove('active');
      if (backdrop) backdrop.classList.remove('active');

      // Deselect card so user can pick fresh
      const cards = document.querySelectorAll('.booking-card[data-experience-id]');
      const grid = document.querySelector('.booking-experience-grid');
      cards.forEach((c) => c.classList.remove('selected'));
      if (grid) grid.classList.remove('has-selection');
      BookingState.selectedExperience = null;
    },

    /* ------------------------------------------------------------------------
       2. PHASE 3 EXPERIENCE CARD SELECTION LOGIC
       ------------------------------------------------------------------------ */
    initExperienceCardSelection: function () {
      const cards = document.querySelectorAll('.booking-card[data-experience-id]');
      cards.forEach((card) => {
        card.addEventListener('click', () => {
          this.selectExperience(card.dataset.experienceId);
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
       4. PHASE 6 — ENHANCEMENT TOGGLE, SUMMARY & RECOMMENDATIONS
       ------------------------------------------------------------------------ */

    // ponytail: enhancement name lookup — flat map, no abstraction
    enhanceNames: {
      floral: 'Floral Decoration', balloons: 'Balloon Styling', backdrop: 'Stage Backdrop',
      signage: 'Custom Signage', tablestyling: 'Table Styling', catering: 'Catering',
      coffee: 'Coffee Station', dessert: 'Dessert Counter', welcomedrinks: 'Welcome Drinks',
      livefood: 'Live Food Counter', projector: 'Projector', ledscreen: 'LED Screen',
      sound: 'Sound System', mics: 'Wireless Microphones', livestream: 'Live Streaming',
      dj: 'DJ', liveband: 'Live Band', acoustic: 'Acoustic Performance', mc: 'Host / MC',
      dancefloor: 'Dance Floor', photography: 'Photography', videography: 'Videography',
      drone: 'Drone Coverage', photobooth: 'Instant Photo Booth', socialmedia: 'Social Media Content',
      coordinator: 'Event Coordinator', registration: 'Guest Registration', valet: 'Valet Assistance',
      security: 'Security Staff', furniture: 'Additional Furniture'
    },

    // ponytail: recommendations per event type — no framework, just data
    enhanceRecos: {
      wedding: ['floral', 'photography', 'welcomedrinks', 'liveband', 'coordinator'],
      birthday: ['balloons', 'dj', 'photobooth', 'dessert', 'dancefloor'],
      workshop: ['projector', 'coffee', 'sound', 'registration', 'photography'],
      wellness: ['acoustic', 'coffee', 'floral', 'photography'],
      podcast: ['mics', 'sound', 'livestream', 'coffee'],
      photoshoot: ['backdrop', 'floral', 'coffee', 'coordinator'],
      corporate: ['projector', 'mics', 'coffee', 'registration', 'coordinator'],
      performance: ['sound', 'backdrop', 'photography', 'dancefloor', 'mc'],
      exhibition: ['signage', 'photography', 'welcomedrinks', 'coordinator'],
      dining: ['floral', 'tablestyling', 'welcomedrinks', 'photography', 'acoustic'],
      community: ['coffee', 'projector', 'registration', 'photography'],
      launch: ['backdrop', 'ledscreen', 'photography', 'welcomedrinks', 'mc']
    },

    toggleEnhancement: function (enhId) {
      const card = document.querySelector(`.enhance-card[data-enhance-id="${enhId}"]`);
      if (!card) return;

      const isSelected = card.classList.toggle('selected');

      if (isSelected) {
        if (!BookingState.selectedAddons.includes(enhId)) BookingState.selectedAddons.push(enhId);
      } else {
        BookingState.selectedAddons = BookingState.selectedAddons.filter(id => id !== enhId);
      }

      // GSAP pulse
      gsap.fromTo(card, { scale: 0.97 }, { scale: 1, duration: 0.35, ease: 'back.out(1.5)' });

      this.updateEnhanceSummary();
    },

    updateEnhanceSummary: function () {
      const list = document.getElementById('enhSummaryList');
      const count = document.getElementById('enhSummaryCount');
      if (!list) return;

      if (BookingState.selectedAddons.length === 0) {
        list.innerHTML = '<li class="enhance-summary-empty">No enhancements selected yet.</li>';
      } else {
        list.innerHTML = BookingState.selectedAddons
          .map(id => `<li>${this.enhanceNames[id] || id}</li>`)
          .join('');
      }

      if (count) count.textContent = BookingState.selectedAddons.length;
    },

    initEnhancementsStep: function () {
      // Populate summary panel from BookingState
      const eventEl = document.getElementById('enhSummaryEvent');
      const guestsEl = document.getElementById('enhSummaryGuests');
      const dateEl = document.getElementById('enhSummaryDate');
      const durEl = document.getElementById('enhSummaryDuration');

      if (eventEl && BookingState.selectedExperience && ExperienceData[BookingState.selectedExperience]) {
        eventEl.textContent = ExperienceData[BookingState.selectedExperience].title;
      }
      if (guestsEl) guestsEl.textContent = BookingState.eventDetails.guests || '—';
      if (dateEl) dateEl.textContent = BookingState.eventDetails.date || '—';
      if (durEl) durEl.textContent = BookingState.eventDetails.duration || '—';

      // Smart Recommendations
      const recoContainer = document.getElementById('recoChips');
      const recos = this.enhanceRecos[BookingState.selectedExperience] || [];
      if (recoContainer && recos.length) {
        recoContainer.innerHTML = recos.map(id =>
          `<span class="reco-chip" onclick="TheHourEditBooking.toggleEnhancement('${id}')">${this.enhanceNames[id] || id}</span>`
        ).join('');
      }

      this.updateEnhanceSummary();
    },

    /* ------------------------------------------------------------------------
       4B. PHASE 7 — REVIEW PROPOSAL POPULATION
       ------------------------------------------------------------------------ */
    initReviewStep: function () {
      const expData = ExperienceData[BookingState.selectedExperience] || { title: 'Bespoke Event Experience', setup: 'Custom Layout' };
      const details = BookingState.eventDetails;

      // Hero Proposal Values
      const revExp = document.getElementById('revExperience');
      const revDate = document.getElementById('revDate');
      const revTime = document.getElementById('revTime');
      const revGuests = document.getElementById('revGuests');
      const revDur = document.getElementById('revDuration');
      const revSetup = document.getElementById('revSetup');

      if (revExp) revExp.textContent = expData.title;
      if (revDate) revDate.textContent = details.date || 'To be selected';
      if (revTime) revTime.textContent = details.time || 'Flexible Arrival';
      if (revGuests) revGuests.textContent = `${details.guests || '1-10'} Guests`;
      if (revDur) revDur.textContent = details.duration || 'Full Day';
      if (revSetup) revSetup.textContent = details.spaceSetup ? details.spaceSetup.toUpperCase() + ' LAYOUT' : expData.setup;

      // Summary Cards Grid
      const summaryGrid = document.getElementById('reviewSummaryGrid');
      if (summaryGrid) {
        summaryGrid.innerHTML = `
          <div class="review-summary-card">
            <span class="review-hero-label">Chosen Concept</span>
            <span class="review-hero-value">${expData.title}</span>
          </div>
          <div class="review-summary-card">
            <span class="review-hero-label">Guest Count</span>
            <span class="review-hero-value">${details.guests || '1-10'} Guests</span>
          </div>
          <div class="review-summary-card">
            <span class="review-hero-label">Layout Configuration</span>
            <span class="review-hero-value">${details.spaceSetup ? details.spaceSetup.toUpperCase() : 'Custom Setup'}</span>
          </div>
          <div class="review-summary-card">
            <span class="review-hero-label">Estimated Setup Time</span>
            <span class="review-hero-value">${expData.estTime || '2-3 Hours'}</span>
          </div>
        `;
      }

      // Enhancements Grid
      const enhanceGrid = document.getElementById('reviewEnhanceGrid');
      if (enhanceGrid) {
        if (!BookingState.selectedAddons || BookingState.selectedAddons.length === 0) {
          enhanceGrid.innerHTML = '<p class="review-empty-note">No optional enhancements selected yet. You can add services anytime.</p>';
        } else {
          // Thumbnail map for visual cards
          const thumbMap = {
            floral: 'https://images.unsplash.com/photo-1519225421980-715cb0215aed?auto=format&fit=crop&w=150&q=80',
            balloons: 'https://images.unsplash.com/photo-1530103862676-de8c9debad1d?auto=format&fit=crop&w=150&q=80',
            catering: 'https://images.unsplash.com/photo-1555244162-803834f70033?auto=format&fit=crop&w=150&q=80',
            coffee: 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=150&q=80',
            photography: 'https://images.unsplash.com/photo-1554048612-b6a482bc67e5?auto=format&fit=crop&w=150&q=80',
            sound: 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?auto=format&fit=crop&w=150&q=80',
            dj: 'https://images.unsplash.com/photo-1571266028243-e4733b0f0bb0?auto=format&fit=crop&w=150&q=80',
            projector: 'https://images.unsplash.com/photo-1478720568477-152d9b164e26?auto=format&fit=crop&w=150&q=80'
          };
          const defaultThumb = 'https://images.unsplash.com/photo-1511795409834-ef04bbd61622?auto=format&fit=crop&w=150&q=80';

          enhanceGrid.innerHTML = BookingState.selectedAddons.map((id) => `
            <div class="review-enhance-chip">
              <img src="${thumbMap[id] || defaultThumb}" alt="${this.enhanceNames[id] || id}">
              <span>✓ ${this.enhanceNames[id] || id}</span>
            </div>
          `).join('');
        }
      }

      // Event Timeline
      const timeline = document.getElementById('reviewTimeline');
      if (timeline) {
        timeline.innerHTML = `
          <div class="review-tl-item">
            <span class="review-tl-time">08:00 AM</span>
            <span class="review-tl-label">Venue Access & Technical Load-In</span>
          </div>
          <div class="review-tl-item">
            <span class="review-tl-time">10:30 AM</span>
            <span class="review-tl-label">Spatial Rigging & Lighting Call</span>
          </div>
          <div class="review-tl-item">
            <span class="review-tl-time">04:00 PM</span>
            <span class="review-tl-label">Concierge Reception & Guest Arrival</span>
          </div>
          <div class="review-tl-item">
            <span class="review-tl-time">05:00 PM</span>
            <span class="review-tl-label">Main Event Experience & Proceedings</span>
          </div>
          <div class="review-tl-item">
            <span class="review-tl-time">09:30 PM</span>
            <span class="review-tl-label">Celebration Wrap & Concierge Sign-Off</span>
          </div>
        `;
      }

      // Staggered reveal animation
      gsap.fromTo(
        '.review-hero-card, .review-summary-card, .review-enhance-chip, .review-tl-item',
        { opacity: 0, y: 20 },
        { opacity: 1, y: 0, duration: 0.5, stagger: 0.05, ease: 'power2.out' }
      );
    },
    /* ------------------------------------------------------------------------
       4C. PHASE 8 — CONSULTATION & INQUIRY FORM LOGIC
       ------------------------------------------------------------------------ */
    selectContactMethod: function (method, cardEl) {
      document.querySelectorAll('#contactMethodGrid .inquiry-select-card').forEach((c) => c.classList.remove('selected'));
      cardEl.classList.add('selected');
      BookingState.preferredContactMethod = method;
      gsap.fromTo(cardEl, { scale: 0.96 }, { scale: 1, duration: 0.3, ease: 'back.out(1.5)' });
    },

    selectConsultTime: function (time, cardEl) {
      document.querySelectorAll('#consultTimeGrid .inquiry-select-card').forEach((c) => c.classList.remove('selected'));
      cardEl.classList.add('selected');
      BookingState.preferredConsultTime = time;
      gsap.fromTo(cardEl, { scale: 0.96 }, { scale: 1, duration: 0.3, ease: 'back.out(1.5)' });
    },

    handleInspirationUpload: function (event) {
      const files = event.target.files;
      const previewGrid = document.getElementById('inquiryUploadPreviews');
      if (!previewGrid || !files.length) return;

      Array.from(files).forEach((file) => {
        if (file.type.startsWith('image/')) {
          const reader = new FileReader();
          reader.onload = (e) => {
            const div = document.createElement('div');
            div.className = 'upload-preview-card';
            div.style.cssText = 'position: relative; width: 80px; height: 80px; border-radius: 12px; overflow: hidden; border: 1px solid var(--border-color); display: inline-block; margin-right: 8px; margin-bottom: 8px;';
            div.innerHTML = `<img src="${e.target.result}" style="width: 100%; height: 100%; object-fit: cover;">`;
            previewGrid.appendChild(div);
            gsap.fromTo(div, { opacity: 0, scale: 0.8 }, { opacity: 1, scale: 1, duration: 0.4, ease: 'back.out(1.5)' });
          };
          reader.readAsDataURL(file);
        }
      });
    },

    initInquiryStep: function () {
      const expData = ExperienceData[BookingState.selectedExperience] || { title: 'Tailored Event Experience' };
      const details = BookingState.eventDetails;

      const titleEl = document.getElementById('inqWelcomeTitle');
      const metaEl = document.getElementById('inqWelcomeMeta');

      if (titleEl) titleEl.textContent = expData.title;
      if (metaEl) {
        metaEl.textContent = `Target Guests: ${details.guests || '1-10'} • Date: ${details.date || 'Flexible'} • Setup: ${details.spaceSetup ? details.spaceSetup.toUpperCase() : 'Custom'} • Selected Enhancements: ${BookingState.selectedAddons.length}`;
      }
    },

    submitInquiryForm: function (event) {
      event.preventDefault();
      // Transition from Step 6 (Consultation) to Step 7 (Phase 9 Success Experience)
      TheHourEditBooking.goToStep(7);
      
      // Scroll to top
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },

    /* ------------------------------------------------------------------------
       4D. PHASE 9 — SUCCESS / CONFIRMATION EXPERIENCE
       ------------------------------------------------------------------------ */
    initSuccessStep: function () {
      const expData = ExperienceData[BookingState.selectedExperience] || { title: 'Tailored Experience' };
      const details = BookingState.eventDetails;

      // Populate Dynamic Event Card
      const summaryGrid = document.getElementById('successSummaryGrid');
      if (summaryGrid) {
        summaryGrid.innerHTML = `
          <div class="success-summary-item">
            <span class="success-summary-label">Experience</span>
            <span class="success-summary-value">${expData.title}</span>
          </div>
          <div class="success-summary-item">
            <span class="success-summary-label">Target Date</span>
            <span class="success-summary-value">${details.date || 'Flexible'}</span>
          </div>
          <div class="success-summary-item">
            <span class="success-summary-label">Guest Count</span>
            <span class="success-summary-value">${details.guests || '1-10'} Guests</span>
          </div>
          <div class="success-summary-item">
            <span class="success-summary-label">Venue Setup</span>
            <span class="success-summary-value">${details.spaceSetup ? details.spaceSetup.charAt(0).toUpperCase() + details.spaceSetup.slice(1) : 'Custom'}</span>
          </div>
          <div class="success-summary-item">
            <span class="success-summary-label">Enhancements</span>
            <span class="success-summary-value">${BookingState.selectedAddons.length > 0 ? BookingState.selectedAddons.length + ' Selected' : 'None'}</span>
          </div>
          <div class="success-summary-item">
            <span class="success-summary-label">Status</span>
            <span class="success-summary-value" style="color: var(--accent-terracotta);">Under Review</span>
          </div>
        `;
      }

      // 1. Cinematic Background Entrance
      gsap.to('.success-bg-img', {
        opacity: 1,
        scale: 1,
        duration: 2.5,
        ease: 'power1.out'
      });

      // 2. Hero Elements Stagger Reveal
      gsap.fromTo(
        ['.success-hero-icon', '.success-headline', '.success-support-text', '.success-summary-card'],
        { opacity: 0, y: 30 },
        { opacity: 1, y: 0, duration: 1, stagger: 0.15, ease: 'power2.out', delay: 0.5 }
      );

      // 3. ScrollTrigger Timeline Animation
      gsap.to('#timelineProgress', {
        height: '100%',
        ease: 'none',
        scrollTrigger: {
          trigger: '.success-timeline-section',
          start: 'top 60%',
          end: 'bottom 80%',
          scrub: 1
        }
      });

      // 4. Stagger Timeline Items as they enter viewport
      gsap.utils.toArray('.success-tl-item').forEach((item, i) => {
        gsap.to(item, {
          opacity: 1,
          scrollTrigger: {
            trigger: item,
            start: 'top 75%',
            toggleClass: 'active'
          }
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
