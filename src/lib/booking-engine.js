/**
 * The Hour Edit — Booking Engine
 *
 * Five steps, progressive disclosure, nothing asked twice. Answers persist so a
 * returning visitor resumes exactly where they stopped rather than starting over.
 *
 * DELIVERY: WhatsApp is the booking channel. The last step opens a chat with
 * the answers already typed into the message; the visitor presses send. Nothing
 * is booked or paid for on the site.
 *
 * A copy also goes to BOOKING_ENDPOINT (app/api/booking/route.js, the
 * booking_requests table) so staff can see the request in /admin. That write is
 * best effort and silent — the confirmation never claims it was stored.
 */

import { gsap } from 'gsap';
import { openWhatsApp, whatsappLink } from '@/lib/whatsapp';
import { CANONICAL_BOOKING_PURPOSES, normalizeBookingPurpose } from '@/lib/booking-purpose';
import { formatDateIST } from '@/lib/dates';

const BOOKING_ENDPOINT = '/api/booking';

function initBookingEngine() {
  'use strict';

  const motion = window.TheHourEditMotion;
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hasGsap = typeof gsap !== 'undefined';

  const STORAGE_KEY = 'theHourEditBooking';
  const TOTAL_STEPS = 5;

  /* ------------------------------------------------------------------------
     Elements
     ------------------------------------------------------------------------ */
  const stepEls = document.querySelectorAll('.booking-step');
  const progressItems = document.querySelectorAll('.step-item');
  const progressFill = document.getElementById('progressFill');

  const purposeList = document.getElementById('purposeList');
  const dateChips = document.getElementById('dateChips');
  const timeChips = document.getElementById('timeChips');
  const guestChips = document.getElementById('guestChips');

  const exactDateWrap = document.getElementById('exactDateWrap');
  const prefDate = document.getElementById('prefDate');
  const exactGuestToggle = document.getElementById('exactGuestToggle');
  const exactGuestWrap = document.getElementById('exactGuestWrap');
  const guestInput = document.getElementById('guestCount');

  const contextualImg = document.getElementById('contextualImg');
  const captionLabel = document.getElementById('captionLabel');
  const captionText = document.getElementById('captionText');
  const gridCells = document.querySelectorAll('#bookingGridMarker .cell');

  const resumeBar = document.getElementById('resumeBar');
  const resumeDetail = document.getElementById('resumeDetail');
  const submitBtn = document.getElementById('submitBtn');
  const confirmCopy = document.getElementById('confirmCopy');

  if (!stepEls.length) return;

  /* ------------------------------------------------------------------------
     State
     ------------------------------------------------------------------------ */
  const blankData = {
    purpose: '',
    dateChoice: '',
    dateExact: '',
    time: '',
    guests: '',
    guestsExact: '',
    name: '',
    email: '',
    phone: '',
    details: '',
    step: 1
  };

  let data = { ...blankData };
  let currentStep = 1;

  /* Purpose drives the visual and its caption — the page answers back */
  const purposeContext = {
    Dance: {
      img: 'https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?auto=format&fit=crop&w=1200&q=80',
      caption: 'Space to move freely, with a cleared floor and mirror alignment.'
    },
    Wellness: {
      img: 'https://images.unsplash.com/photo-1545205597-3d9d02c29597?auto=format&fit=crop&w=1200&q=80',
      caption: 'Cleared floor, soft light, and nothing asking for your attention.'
    },
    Events: {
      img: 'https://images.unsplash.com/photo-1511795409834-ef04bbd61622?auto=format&fit=crop&w=1200&q=80',
      caption: 'Yours for the evening — arranged around the people you invited.'
    },
    Workshops: {
      img: 'https://images.unsplash.com/photo-1513364776144-60967b0f800f?auto=format&fit=crop&w=1200&q=80',
      caption: 'Room for a group to make something together, without the clutter.'
    },
    Photoshoots: {
      img: 'https://images.unsplash.com/photo-1533105079780-92b9be482077?auto=format&fit=crop&w=1200&q=80',
      caption: 'Long daylight, clean walls, and space to move a set around.'
    },
    Exhibitions: {
      img: 'https://images.unsplash.com/photo-1531058020387-3be344556be6?auto=format&fit=crop&w=1200&q=80',
      caption: 'Open walls and a considered route through the work.'
    },
    "Corporate Meetings": {
      img: 'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=1200&q=80',
      caption: 'An off-site that does not feel like a meeting room.'
    },
    Other: {
      img: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80',
      caption: 'Tell us the idea — the room has taken stranger shapes.'
    }
  };

  /* ------------------------------------------------------------------------
     Persistence
     ------------------------------------------------------------------------ */
  function save() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...data, step: currentStep }));
    } catch (e) {
      /* Private browsing or a full quota — the flow still works, just not resumable */
    }
  }

  function clearSaved() {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch (e) { /* nothing to do */ }
  }

  function load() {
    let saved = null;
    try {
      saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
    } catch (e) {
      saved = null;
    }
    if (!saved || typeof saved !== 'object') return false;

    data = { ...blankData, ...saved };
    return hasAnswers();
  }

  function hasAnswers() {
    return Boolean(data.purpose || data.dateChoice || data.guests || data.name || data.email);
  }

  /* ------------------------------------------------------------------------
     Selection groups (chips and tiles share one behaviour)
     ------------------------------------------------------------------------ */
  function selectInGroup(group, value) {
    if (!group) return;
    group.querySelectorAll('[role="radio"]').forEach((btn) => {
      btn.setAttribute('aria-checked', String(btn.dataset.value === value));
    });
  }

  function bindGroup(group, onPick) {
    if (!group) return;
    group.addEventListener('click', (e) => {
      const btn = e.target.closest('[role="radio"]');
      if (!btn || !group.contains(btn)) return;
      selectInGroup(group, btn.dataset.value);
      onPick(btn.dataset.value);
      save();
    });
  }

  /* ------------------------------------------------------------------------
     Contextual visual
     ------------------------------------------------------------------------ */
  function updateContext(purpose) {
    const ctx = purposeContext[purpose];
    if (!ctx) return;

    if (captionLabel) captionLabel.textContent = purpose === 'Other' ? 'The Space' : purpose;
    if (captionText) captionText.textContent = ctx.caption;
    if (!contextualImg) return;

    /* Swap behind a dissolving 12-cell grid, matching the homepage language */
    const wrapper = contextualImg.parentElement;
    const canDissolve = !prefersReduced && hasGsap && motion && motion.buildGridMask;

    if (!canDissolve) {
      contextualImg.src = ctx.img;
      return;
    }

    const mask = motion.buildGridMask(wrapper);
    const cells = motion.maskCells(mask);

    gsap.killTweensOf(cells);
    gsap.to(cells, {
      opacity: 1,
      duration: 0.25,
      ease: 'power1.inOut',
      stagger: { amount: 0.25, grid: [4, 3], from: 'random' },
      onComplete: () => {
        contextualImg.src = ctx.img;
        gsap.to(cells, {
          opacity: 0,
          duration: 0.35,
          ease: 'power1.inOut',
          stagger: { amount: 0.35, grid: [4, 3], from: 'random' }
        });
      }
    });
  }

  /* ------------------------------------------------------------------------
     Validation
     ------------------------------------------------------------------------ */
  function isEmail(value) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value);
  }

  function showError(id, message) {
    const el = document.getElementById(id);
    if (!el) return;
    if (message) el.textContent = message;
    el.hidden = false;
  }

  function clearErrors() {
    document.querySelectorAll('.field-error').forEach((el) => { el.hidden = true; });
    document.querySelectorAll('.minimal-input').forEach((el) => el.classList.remove('has-error'));
  }

  function setFieldError(inputId, message) {
    const input = document.getElementById(inputId);
    const el = document.querySelector(`[data-error-for="${inputId}"]`);
    if (input) input.classList.toggle('has-error', Boolean(message));
    if (!el) return;
    el.textContent = message || '';
    el.hidden = !message;
  }

  function readDetailFields() {
    data.name = document.getElementById('contactName').value.trim();
    data.email = document.getElementById('contactEmail').value.trim();
    data.phone = document.getElementById('contactPhone').value.trim();
    data.details = document.getElementById('contactDetails').value.trim();
  }

  function validate(step) {
    clearErrors();

    if (step === 1) {
      if (!data.purpose) {
        showError('error-step-1');
        return false;
      }
      return true;
    }

    if (step === 2) {
      if (!data.dateChoice) {
        showError('error-step-2', 'Choose a timing to continue.');
        return false;
      }
      if (data.dateChoice === 'exact' && !data.dateExact) {
        showError('error-step-2', 'Pick your date, or choose a rough window instead.');
        return false;
      }
      return true;
    }

    if (step === 3) {
      if (!data.guests && !data.guestsExact) {
        showError('error-step-3');
        return false;
      }
      return true;
    }

    if (step === 4) {
      readDetailFields();
      let ok = true;

      if (!data.name) {
        setFieldError('contactName', 'We need a name to address you by.');
        ok = false;
      }
      if (!data.email) {
        setFieldError('contactEmail', 'We need an email to reply to.');
        ok = false;
      } else if (!isEmail(data.email)) {
        setFieldError('contactEmail', 'That email address looks incomplete.');
        ok = false;
      }
      if (!ok) showError('error-step-4');
      return ok;
    }

    return true;
  }

  /* ------------------------------------------------------------------------
     Step navigation
     ------------------------------------------------------------------------ */
  function updateProgress(step) {
    if (step === 'confirm') {
      if (progressFill) progressFill.style.width = '100%';
      progressItems.forEach((item) => {
        item.classList.remove('is-active');
        item.classList.add('is-done');
        item.removeAttribute('aria-current');
      });
      return;
    }

    const n = parseInt(step, 10);
    if (progressFill) progressFill.style.width = `${(n / TOTAL_STEPS) * 100}%`;

    progressItems.forEach((item) => {
      const itemStep = parseInt(item.dataset.step, 10);
      item.classList.toggle('is-active', itemStep === n);
      item.classList.toggle('is-done', itemStep < n);
      if (itemStep === n) {
        item.setAttribute('aria-current', 'step');
      } else {
        item.removeAttribute('aria-current');
      }
    });

    /* One cell of the brand grid per step reached */
    gridCells.forEach((cell, i) => cell.classList.toggle('active', i < n));
  }

  function goToStep(target) {
    const currentEl = document.getElementById(`step-${currentStep}`);
    const targetEl = document.getElementById(`step-${target}`);
    if (!targetEl) return;

    clearErrors();

    if (currentEl) currentEl.classList.remove('is-active');
    targetEl.classList.add('is-active');

    currentStep = target;
    updateProgress(target);

    if (target === 5) renderReview();
    if (target !== 'confirm') save();

    /* Keep the question in view without yanking the page around */
    const rect = targetEl.getBoundingClientRect();
    if (rect.top < 80 || rect.top > window.innerHeight * 0.6) {
      targetEl.scrollIntoView({ behavior: 'auto', block: 'center' });
    }

    /* Move focus to the new question so keyboard and screen readers follow */
    const heading = targetEl.querySelector('.step-question');
    if (heading) {
      heading.setAttribute('tabindex', '-1');
      heading.focus({ preventScroll: true });
    }

    if (!prefersReduced && hasGsap) {
      gsap.fromTo(targetEl, { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.45, ease: 'power2.out' });
    }
  }

  /* Advance a beat after a single-tap answer, so the choice registers visually */
  function autoAdvance(next) {
    window.setTimeout(() => {
      if (validate(currentStep)) goToStep(next);
    }, 260);
  }

  /* ------------------------------------------------------------------------
     Review
     ------------------------------------------------------------------------ */
  function escapeHtml(str) {
    return String(str).replace(/[&<>"']/g, (c) => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[c]));
  }

  function timingText() {
    if (data.dateChoice === 'exact' && data.dateExact) {
      const formatted = formatDateIST(
        data.dateExact,
        { day: 'numeric', month: 'long', year: 'numeric' },
        '',
      );
      return formatted || data.dateExact;
    }
    return data.dateChoice || 'Not specified';
  }

  function guestsText() {
    if (data.guestsExact) return `${data.guestsExact} people`;
    return data.guests || 'Not specified';
  }

  function renderReview() {
    const container = document.getElementById('reviewContainer');
    if (!container) return;

    const rows = [
      { label: 'Planning', value: data.purpose, edit: 1 },
      { label: 'Timing', value: `${timingText()}${data.time ? ` · ${data.time}` : ''}`, edit: 2 },
      { label: 'Guests', value: guestsText(), edit: 3 },
      {
        label: 'Contact',
        /* Escaped per part, then joined — these are user-supplied strings */
        value: [data.name, data.email, data.phone].filter(Boolean).map(escapeHtml).join('<br>'),
        edit: 4,
        preEscaped: true
      }
    ];

    if (data.details) {
      rows.push({ label: 'Notes', value: data.details, edit: 4 });
    }

    container.innerHTML = rows.map((row) => `
      <div class="review-item">
        <div>
          <div class="review-label">${row.label}</div>
          <div class="review-value">${row.preEscaped ? row.value : escapeHtml(row.value)}</div>
        </div>
        <button type="button" class="review-edit" data-edit="${row.edit}">Edit</button>
      </div>
    `).join('');

    container.querySelectorAll('.review-edit').forEach((btn) => {
      btn.addEventListener('click', () => goToStep(parseInt(btn.dataset.edit, 10)));
    });
  }

  /* ------------------------------------------------------------------------
     Submission
     ------------------------------------------------------------------------ */
  function buildPayload() {
    return {
      purpose: data.purpose,
      timing: timingText(),
      timeOfDay: data.time,
      guests: guestsText(),
      name: data.name,
      email: data.email,
      phone: data.phone,
      details: data.details,
      submittedAt: new Date().toISOString()
    };
  }

  /* The request as it lands in our WhatsApp chat: plain lines, no markup, so
     it reads cleanly on a phone. */
  function whatsappMessage(payload) {
    const lines = [
      'Hi The Hour Edit, I would like to book the space.',
      '',
      `Planning: ${payload.purpose}`,
      `Timing: ${payload.timing}${payload.timeOfDay ? ` (${payload.timeOfDay})` : ''}`,
      `Guests: ${payload.guests}`,
      '',
      `Name: ${payload.name}`,
      `Email: ${payload.email}`
    ];
    if (payload.phone) lines.push(`Phone: ${payload.phone}`);
    if (payload.details) lines.push('', `Notes: ${payload.details}`);
    return lines.join('\n');
  }

  function showConfirmation(message) {
    if (confirmCopy && message) confirmCopy.textContent = message;
    goToStep('confirm');
    clearSaved();

    if (prefersReduced) {
      document.querySelectorAll('#step-confirm .seq-item').forEach((el) => el.classList.add('is-active'));
      return;
    }

    /* Light the path one stage at a time */
    document.querySelectorAll('#step-confirm .seq-item').forEach((el, i) => {
      window.setTimeout(() => el.classList.add('is-active'), 400 + i * 350);
    });
  }

  function submitRequest() {
    if (!validate(4)) {
      goToStep(4);
      return;
    }

    const payload = buildPayload();
    const message = whatsappMessage(payload);

    /* The confirmation's "open it again" link carries the same message, since
       the saved answers are cleared once the confirmation shows. */
    const retry = document.getElementById('whatsappRetry');
    if (retry) retry.href = whatsappLink(message);

    /* Open WhatsApp first and synchronously, while still inside the click, so
       popup blockers let the new tab through. */
    openWhatsApp(message);

    /* Keep a copy in the admin queue. Best effort only: the request travels by
       WhatsApp, so a failed write here must not block the visitor or tell them
       something went wrong. keepalive lets it finish even if the fallback
       navigated this tab away. */
    if (BOOKING_ENDPOINT) {
      fetch(BOOKING_ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
        keepalive: true
      }).catch(() => {});
    }

    showConfirmation();
  }

  /* ------------------------------------------------------------------------
     Wiring
     ------------------------------------------------------------------------ */
  bindGroup(purposeList, (value) => {
    data.purpose = value;
    updateContext(value);
    autoAdvance(2);
  });

  bindGroup(dateChips, (value) => {
    data.dateChoice = value;
    const wantsExact = value === 'exact';
    if (exactDateWrap) exactDateWrap.hidden = !wantsExact;
    if (wantsExact && prefDate) prefDate.focus();
    if (!wantsExact) data.dateExact = '';
  });

  bindGroup(timeChips, (value) => {
    data.time = value;
  });

  bindGroup(guestChips, (value) => {
    data.guests = value;
    data.guestsExact = '';
    if (exactGuestWrap) exactGuestWrap.hidden = true;
    if (exactGuestToggle) exactGuestToggle.setAttribute('aria-expanded', 'false');
    autoAdvance(4);
  });

  if (prefDate) {
    prefDate.min = new Date().toISOString().split('T')[0];
    prefDate.addEventListener('change', () => {
      data.dateExact = prefDate.value;
      save();
    });
  }

  if (exactGuestToggle) {
    exactGuestToggle.addEventListener('click', () => {
      const open = exactGuestWrap.hidden;
      exactGuestWrap.hidden = !open;
      exactGuestToggle.setAttribute('aria-expanded', String(open));
      if (open) {
        selectInGroup(guestChips, null);
        data.guests = '';
        data.guestsExact = guestInput.value;
        guestInput.focus();
        save();
      }
    });
  }

  function setGuestExact(value) {
    const clamped = Math.min(500, Math.max(1, value));
    guestInput.value = clamped;
    data.guestsExact = String(clamped);
    data.guests = '';
    save();
  }

  document.getElementById('guestMinus').addEventListener('click', () => {
    setGuestExact((parseInt(guestInput.value, 10) || 1) - 1);
  });

  document.getElementById('guestPlus').addEventListener('click', () => {
    setGuestExact((parseInt(guestInput.value, 10) || 0) + 1);
  });

  guestInput.addEventListener('change', () => {
    const parsed = parseInt(guestInput.value, 10);
    setGuestExact(isNaN(parsed) ? 1 : parsed);
  });

  /* Contact fields: save as they go, validate politely on blur */
  ['contactName', 'contactEmail', 'contactPhone', 'contactDetails'].forEach((id) => {
    const el = document.getElementById(id);
    if (!el) return;

    el.addEventListener('input', () => {
      readDetailFields();
      save();
    });

    el.addEventListener('blur', () => {
      readDetailFields();
      if (id === 'contactEmail' && data.email && !isEmail(data.email)) {
        setFieldError('contactEmail', 'That email address looks incomplete.');
      } else if (id === 'contactEmail') {
        setFieldError('contactEmail', '');
      }
      if (id === 'contactName' && data.name) setFieldError('contactName', '');
    });
  });

  document.querySelectorAll('.next-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (validate(currentStep)) goToStep(parseInt(btn.dataset.next, 10));
    });
  });

  document.querySelectorAll('.prev-btn').forEach((btn) => {
    btn.addEventListener('click', () => goToStep(parseInt(btn.dataset.prev, 10)));
  });

  if (submitBtn) submitBtn.addEventListener('click', submitRequest);

  /* Enter submits the step rather than doing nothing */
  const form = document.getElementById('bookingForm');
  if (form) {
    form.addEventListener('submit', (e) => e.preventDefault());
    form.addEventListener('keydown', (e) => {
      if (e.key !== 'Enter') return;
      /* Buttons already act on Enter; only stand in for text fields */
      if (e.target.tagName === 'TEXTAREA' || e.target.tagName === 'BUTTON') return;
      e.preventDefault();
      const active = document.querySelector('.booking-step.is-active');
      const next = active && active.querySelector('.next-btn, #submitBtn');
      if (next) next.click();
    });
  }

  /* ------------------------------------------------------------------------
     Restore
     ------------------------------------------------------------------------ */
  function restoreUI() {
    if (data.purpose) {
      selectInGroup(purposeList, data.purpose);
      updateContext(data.purpose);
    }
    if (data.dateChoice) {
      selectInGroup(dateChips, data.dateChoice);
      if (data.dateChoice === 'exact' && exactDateWrap) exactDateWrap.hidden = false;
    }
    if (data.dateExact && prefDate) prefDate.value = data.dateExact;
    if (data.time) selectInGroup(timeChips, data.time);
    if (data.guests) selectInGroup(guestChips, data.guests);
    if (data.guestsExact) {
      guestInput.value = data.guestsExact;
      if (exactGuestWrap) exactGuestWrap.hidden = false;
      if (exactGuestToggle) exactGuestToggle.setAttribute('aria-expanded', 'true');
    }
    if (data.name) document.getElementById('contactName').value = data.name;
    if (data.email) document.getElementById('contactEmail').value = data.email;
    if (data.phone) document.getElementById('contactPhone').value = data.phone;
    if (data.details) document.getElementById('contactDetails').value = data.details;
  }

  /* ------------------------------------------------------------------------
     Deep link from /the-space
     That page lets someone pick a setup, a rough date and a group size while
     looking at the room. Those arrive as query params. Values are checked
     against the flow's own options — never trusted straight off the URL — and
     this counts as a fresh start, not a resume, because the visitor just made
     the choices seconds ago.
     ------------------------------------------------------------------------ */
  const VALID = {
    purpose: CANONICAL_BOOKING_PURPOSES,
    when: ['This week', 'This month', 'Next few months'],
    guests: ['Just me', '2–10', '10–25', '25–50', '50–100', '100+']
  };

  function prefillFromQuery() {
    let params;
    try {
      params = new URLSearchParams(window.location.search);
    } catch (e) {
      return 0;
    }

    const purpose = normalizeBookingPurpose(params.get('purpose'));
    const when = params.get('when');
    const guests = params.get('guests');
    if (!purpose && !when && !guests) return 0;

    const picked = { ...blankData };
    if (VALID.purpose.includes(purpose)) picked.purpose = purpose;
    if (VALID.when.includes(when)) picked.dateChoice = when;
    if (VALID.guests.includes(guests)) picked.guests = guests;

    if (!picked.purpose && !picked.dateChoice && !picked.guests) return 0;

    data = picked;
    save();

    /* Open on the first question they have not answered */
    if (!picked.purpose) return 1;
    if (!picked.dateChoice) return 2;
    if (!picked.guests) return 3;
    return 4;
  }

  const prefilledStep = prefillFromQuery();
  const resumable = prefilledStep ? false : load();
  restoreUI();
  updateProgress(1);

  if (prefilledStep) {
    goToStep(prefilledStep);
  }

  if (resumable && resumeBar) {
    const savedStep = Math.min(TOTAL_STEPS, Math.max(1, parseInt(data.step, 10) || 1));
    const stepName = ['Purpose', 'Date', 'Guests', 'Details', 'Review'][savedStep - 1];

    if (resumeDetail) {
      resumeDetail.textContent = data.purpose
        ? `Your ${data.purpose.toLowerCase()} request is still here — you stopped at ${stepName}.`
        : `You stopped at ${stepName}. Your answers are still here.`;
    }
    resumeBar.hidden = false;

    document.getElementById('resumeContinue').addEventListener('click', () => {
      resumeBar.hidden = true;
      goToStep(savedStep);
    });

    document.getElementById('resumeReset').addEventListener('click', () => {
      clearSaved();
      window.location.reload();
    });
  }
}

/* Same DOM-ready bootstrap the motion engine uses: this module is imported from
   the browser after hydration, so DOMContentLoaded has usually already fired. */
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initBookingEngine);
} else {
  initBookingEngine();
}
