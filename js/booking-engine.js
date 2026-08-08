/**
 * The Hour Edit - Booking Engine
 * Minimal, progressive disclosure booking flow.
 */

document.addEventListener('DOMContentLoaded', () => {
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  
  // DOM Elements
  const steps = document.querySelectorAll('.booking-step');
  const nextBtns = document.querySelectorAll('.next-btn');
  const prevBtns = document.querySelectorAll('.prev-btn');
  const progressItems = document.querySelectorAll('.step-item');
  const submitBtn = document.getElementById('submitBtn');
  const errorMsgs = document.querySelectorAll('.error-msg');
  
  const purposeOptions = document.querySelectorAll('.purpose-option');
  const contextualImg = document.getElementById('contextualImg');
  
  const guestMinus = document.getElementById('guestMinus');
  const guestPlus = document.getElementById('guestPlus');
  const guestInput = document.getElementById('guestCount');
  
  const gridCells = document.querySelectorAll('#bookingGridMarker .cell');

  // State
  let currentStep = 1;
  let bookingData = {
    purpose: '',
    date: '',
    time: '',
    guests: 50,
    name: '',
    email: '',
    phone: '',
    details: ''
  };

  // Image Map for Contextual Visuals
  const imageMap = {
    'Wedding': 'https://images.unsplash.com/photo-1519225421980-715cb0215aed?auto=format&fit=crop&w=1200&q=80',
    'Workshop': 'https://images.unsplash.com/photo-1513364776144-60967b0f800f?auto=format&fit=crop&w=1200&q=80',
    'Photoshoot': 'https://images.unsplash.com/photo-1533105079780-92b9be482077?auto=format&fit=crop&w=1200&q=80',
    'Podcast': 'https://images.unsplash.com/photo-1590602847861-f357a9332bbc?auto=format&fit=crop&w=1200&q=80',
    'Corporate': 'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=1200&q=80',
    'Celebration': 'https://images.unsplash.com/photo-1511795409834-ef04bbd61622?auto=format&fit=crop&w=1200&q=80',
    'Performance': 'https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?auto=format&fit=crop&w=1200&q=80',
    'Exhibition': 'https://images.unsplash.com/photo-1531058020387-3be344556be6?auto=format&fit=crop&w=1200&q=80',
    'Wellness': 'https://images.unsplash.com/photo-1545205597-3d9d02c29597?auto=format&fit=crop&w=1200&q=80',
    'Other': 'https://images.unsplash.com/photo-1519167758481-83f550bb49b3?auto=format&fit=crop&w=1200&q=80'
  };

  // Load from LocalStorage
  function loadState() {
    const saved = localStorage.getItem('theHourEditBooking');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        bookingData = { ...bookingData, ...parsed };
        
        // Restore UI based on loaded data
        if (bookingData.purpose) {
          purposeOptions.forEach(btn => {
            if (btn.dataset.value === bookingData.purpose) {
              btn.classList.add('selected');
              updateContextualImage(bookingData.purpose);
            }
          });
        }
        if (bookingData.date) document.getElementById('prefDate').value = bookingData.date;
        if (bookingData.time) document.getElementById('prefTime').value = bookingData.time;
        if (bookingData.guests) guestInput.value = bookingData.guests;
        if (bookingData.name) document.getElementById('contactName').value = bookingData.name;
        if (bookingData.email) document.getElementById('contactEmail').value = bookingData.email;
        if (bookingData.phone) document.getElementById('contactPhone').value = bookingData.phone;
        if (bookingData.details) document.getElementById('contactDetails').value = bookingData.details;
      } catch (e) {
        console.error('Could not parse saved booking data.');
      }
    }
  }

  // Save to LocalStorage
  function saveState() {
    // Only save if we are not at confirmation
    if (currentStep !== 'confirm') {
      localStorage.setItem('theHourEditBooking', JSON.stringify(bookingData));
    }
  }

  // Hide all error messages
  function clearErrors() {
    errorMsgs.forEach(msg => msg.style.display = 'none');
  }

  // Validate current step before moving forward
  function validateStep(step) {
    clearErrors();
    let isValid = true;
    
    if (step === 1) {
      if (!bookingData.purpose) {
        document.getElementById('error-step-1').style.display = 'block';
        isValid = false;
      }
    } else if (step === 2) {
      bookingData.date = document.getElementById('prefDate').value;
      bookingData.time = document.getElementById('prefTime').value;
      if (!bookingData.date) {
        document.getElementById('error-step-2').style.display = 'block';
        isValid = false;
      }
    } else if (step === 3) {
      bookingData.guests = guestInput.value;
      if (!bookingData.guests || bookingData.guests < 1) {
        document.getElementById('error-step-3').style.display = 'block';
        isValid = false;
      }
    } else if (step === 4) {
      bookingData.name = document.getElementById('contactName').value.trim();
      bookingData.email = document.getElementById('contactEmail').value.trim();
      bookingData.phone = document.getElementById('contactPhone').value.trim();
      bookingData.details = document.getElementById('contactDetails').value.trim();
      
      if (!bookingData.name || !bookingData.email || !bookingData.phone) {
        document.getElementById('error-step-4').style.display = 'block';
        isValid = false;
      }
    }

    if (isValid) saveState();
    return isValid;
  }

  // Transition to a specific step
  function goToStep(targetStep) {
    const currentEl = document.getElementById(`step-${currentStep}`);
    const targetEl = document.getElementById(`step-${targetStep}`);
    
    // Update progress indicator (only for numbered steps)
    if (targetStep !== 'confirm') {
      progressItems.forEach(item => {
        const itemStep = parseInt(item.dataset.step);
        item.classList.remove('active', 'completed');
        if (itemStep < parseInt(targetStep)) item.classList.add('completed');
        if (itemStep === parseInt(targetStep)) item.classList.add('active');
      });
      
      // Update Grid Marker (Subtle interaction)
      if (gridCells.length >= 12) {
        gridCells.forEach(c => c.classList.remove('active'));
        // Light up one cell per step completed
        for (let i=0; i<parseInt(targetStep); i++) {
          gridCells[i].classList.add('active');
        }
      }
    }

    if (prefersReduced) {
      currentEl.classList.remove('active');
      targetEl.classList.add('active');
      currentStep = targetStep;
      if (targetStep === 5) populateReview();
    } else {
      gsap.to(currentEl, {
        opacity: 0, 
        y: -20, 
        duration: 0.4, 
        ease: "power2.inOut",
        onComplete: () => {
          currentEl.classList.remove('active');
          targetEl.classList.add('active');
          
          if (targetStep === 5) populateReview();
          if (targetStep === 'confirm') {
            gsap.set(targetEl, { opacity: 0 }); // Fade in confirmation quietly
          } else {
            gsap.set(targetEl, { opacity: 0, y: 20 });
          }
          
          gsap.to(targetEl, {
            opacity: 1,
            y: 0,
            duration: 0.5,
            ease: "power2.out"
          });
          
          currentStep = targetStep;
        }
      });
    }
  }

  // Populate Review Step
  function populateReview() {
    const container = document.getElementById('reviewContainer');
    
    // Format Date safely
    let formattedDate = bookingData.date;
    if (bookingData.date) {
      const d = new Date(bookingData.date);
      if (!isNaN(d.getTime())) {
        formattedDate = d.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
      }
    }

    container.innerHTML = `
      <div class="review-item">
        <div>
          <div class="review-label">Purpose</div>
          <div class="review-value">${bookingData.purpose}</div>
        </div>
        <button class="review-edit" data-edit="1">Edit</button>
      </div>
      
      <div class="review-item">
        <div>
          <div class="review-label">Date & Time</div>
          <div class="review-value">${formattedDate || 'Not specified'} &bull; ${bookingData.time || 'Not specified'}</div>
        </div>
        <button class="review-edit" data-edit="2">Edit</button>
      </div>
      
      <div class="review-item">
        <div>
          <div class="review-label">Guests</div>
          <div class="review-value">${bookingData.guests} people</div>
        </div>
        <button class="review-edit" data-edit="3">Edit</button>
      </div>
      
      <div class="review-item">
        <div>
          <div class="review-label">Contact</div>
          <div class="review-value">${bookingData.name}<br>${bookingData.email}<br>${bookingData.phone}</div>
        </div>
        <button class="review-edit" data-edit="4">Edit</button>
      </div>
      
      ${bookingData.details ? `
      <div class="review-item border-none pb-0">
        <div>
          <div class="review-label">Details</div>
          <div class="review-value" style="white-space: pre-wrap;">${bookingData.details}</div>
        </div>
      </div>` : ''}
    `;

    // Attach Edit Listeners
    document.querySelectorAll('.review-edit').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const step = parseInt(e.target.dataset.edit);
        goToStep(step);
      });
    });
  }

  // Update Contextual Image
  function updateContextualImage(purpose) {
    if (contextualImg && imageMap[purpose]) {
      if (prefersReduced) {
        contextualImg.src = imageMap[purpose];
      } else {
        gsap.to(contextualImg, {
          opacity: 0.5,
          duration: 0.3,
          onComplete: () => {
            contextualImg.src = imageMap[purpose];
            gsap.to(contextualImg, { opacity: 1, duration: 0.5 });
          }
        });
      }
    }
  }

  // Event Listeners: Navigation
  nextBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const targetStep = parseInt(btn.dataset.next);
      if (validateStep(currentStep)) {
        goToStep(targetStep);
      }
    });
  });

  prevBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      clearErrors();
      const targetStep = parseInt(btn.dataset.prev);
      goToStep(targetStep);
    });
  });

  // Event Listeners: Step 1 Purpose Selection
  purposeOptions.forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      purposeOptions.forEach(b => b.classList.remove('selected'));
      btn.classList.add('selected');
      bookingData.purpose = btn.dataset.value;
      updateContextualImage(bookingData.purpose);
      saveState();
    });
  });

  // Event Listeners: Step 3 Guest Counter
  guestMinus.addEventListener('click', () => {
    let val = parseInt(guestInput.value) || 1;
    if (val > 1) {
      guestInput.value = val - 1;
      bookingData.guests = val - 1;
      saveState();
    }
  });

  guestPlus.addEventListener('click', () => {
    let val = parseInt(guestInput.value) || 0;
    if (val < 500) {
      guestInput.value = val + 1;
      bookingData.guests = val + 1;
      saveState();
    }
  });

  guestInput.addEventListener('change', () => {
    let val = parseInt(guestInput.value);
    if (isNaN(val) || val < 1) val = 1;
    if (val > 500) val = 500;
    guestInput.value = val;
    bookingData.guests = val;
    saveState();
  });

  // Form Field Change Listeners (for autosave)
  document.querySelectorAll('input, select, textarea').forEach(el => {
    el.addEventListener('change', () => {
      if (currentStep === 2) {
        bookingData.date = document.getElementById('prefDate').value;
        bookingData.time = document.getElementById('prefTime').value;
      } else if (currentStep === 4) {
        bookingData.name = document.getElementById('contactName').value.trim();
        bookingData.email = document.getElementById('contactEmail').value.trim();
        bookingData.phone = document.getElementById('contactPhone').value.trim();
        bookingData.details = document.getElementById('contactDetails').value.trim();
      }
      saveState();
    });
  });

  // Submit Flow
  if (submitBtn) {
    submitBtn.addEventListener('click', () => {
      // Show confirmation step
      goToStep('confirm');
      // Clear localStorage on successful submission
      localStorage.removeItem('theHourEditBooking');
      
      // Sequence Animation
      if (!prefersReduced) {
        const seqItems = document.querySelectorAll('.seq-item');
        gsap.to(seqItems, {
          color: 'var(--text-primary)',
          fontWeight: 500,
          stagger: 0.4,
          delay: 0.5,
          ease: 'none'
        });
      }
    });
  }

  // Initialize
  loadState();
  
  // Set initial grid cell
  if (gridCells.length > 0) {
    gridCells[0].classList.add('active');
  }

});
