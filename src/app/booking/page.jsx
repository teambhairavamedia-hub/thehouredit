import BookingEngine from '@/components/BookingEngine';
import NavAuth from '@/components/NavAuth';
import { getOptionalUser } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export default async function BookingPage() {
  const user = await getOptionalUser();
  const userName = user
    ? `${user.firstName || ''} ${user.lastName || ''}`.trim() || user.username || ''
    : '';
  const userEmail = user ? user.emailAddresses[0]?.emailAddress || '' : '';
  return (
    <>
      {/* Column ruler — same grid spine as the homepage */}
      <div className="grid-ruler" data-grid-ruler aria-hidden="true">
        <div className="grid-ruler__inner"></div>
      </div>

      <header className="header-nav" id="mainHeader">
        <div className="nav-wrapper">
          <a href="/" className="brand-logo">
            <div className="brand-logo-grid" data-hour-grid>
              <div className="cell"></div><div className="cell"></div><div className="cell"></div>
              <div className="cell"></div><div className="cell"></div><div className="cell"></div>
              <div className="cell"></div><div className="cell"></div><div className="cell"></div>
              <div className="cell active"></div><div className="cell"></div><div className="cell"></div>
            </div>
            <span className="brand-logo-text">The <span className="hour">Hour</span> Edit</span>
          </a>

          {/* No hamburger here: this header carries no #navLinks panel to open.
              The step flow is the whole page, so the nav stays down to auth +
              the CTA. */}
          <div className="nav-actions">
            <NavAuth showBookCta={false} />
          </div>
        </div>
      </header>

      <main className="booking-main" id="bookingApp">
        <div className="container">
          <div className="grid-12 booking-layout">

            {/* ================================================================
                 LEFT — The conversation
                 ================================================================ */}
            <div className="col-span-6 booking-content-col">

              {/* Back Link */}
              <div style={{ marginBottom: 'var(--space-md)' }}>
                <a
                  href="/host"
                  className="editorial-label"
                  style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', borderBottom: '1px solid currentColor', paddingBottom: '0.1rem', textDecoration: 'none' }}
                >
                  &larr; Back to Host With Us
                </a>
              </div>

              {/* Returning visitor: pick up where they left off */}
              <div className="resume-bar" id="resumeBar" hidden>
                <div className="resume-bar__text">
                  <span className="editorial-label">Welcome back</span>
                  <p className="resume-bar__detail" id="resumeDetail">Your answers are still here.</p>
                </div>
                <div className="resume-bar__actions">
                  <button type="button" className="btn btn-primary" id="resumeContinue">Continue</button>
                  <button type="button" className="btn btn-outline" id="resumeReset">Start over</button>
                </div>
              </div>

              <div className="booking-hero">
                <span className="editorial-label">Plan Your Experience</span>
                <h1 className="editorial-heading booking-headline mt-sm">Let&apos;s make<br />your hour.</h1>
                <p className="text-secondary mt-md booking-intro">
                  Tell us what you&apos;re planning. We&apos;ll take it from there.
                </p>
                <ul className="reassurance-list mt-lg" aria-label="What to expect">
                  <li>Five short steps</li>
                  <li>About a minute</li>
                  <li>No payment - this starts a conversation</li>
                </ul>
              </div>

              {/* ============================================================
                   Progress
                   ============================================================ */}
              <div className="booking-progress mt-xl">
                <div className="progress-track" aria-hidden="true">
                  <span className="progress-track__fill" id="progressFill"></span>
                </div>
                <ol className="progress-steps" id="progressIndicator">
                  <li className="step-item is-active" data-step="1"><span className="num">01</span><span className="label">Purpose</span></li>
                  <li className="step-item" data-step="2"><span className="num">02</span><span className="label">Date</span></li>
                  <li className="step-item" data-step="3"><span className="num">03</span><span className="label">Guests</span></li>
                  <li className="step-item" data-step="4"><span className="num">04</span><span className="label">Details</span></li>
                  <li className="step-item" data-step="5"><span className="num">05</span><span className="label">Review</span></li>
                </ol>
              </div>

              {/* ============================================================
                   Steps
                   ============================================================ */}
              <form className="booking-steps-wrapper mt-xl" id="bookingForm" noValidate>

                {/* STEP 1 — PURPOSE */}
                <section className="booking-step is-active" id="step-1" data-step="1" aria-labelledby="q1">
                  <h2 className="step-question" id="q1">What are you planning?</h2>
                  <p className="step-hint">Pick one. You can change it later.</p>

                  <div className="option-grid mt-lg" role="radiogroup" aria-labelledby="q1" id="purposeList">
                    <button type="button" className="option-tile" role="radio" aria-checked="false" data-value="Workshop"><span className="num">01</span><span className="option-label">Workshop</span></button>
                    <button type="button" className="option-tile" role="radio" aria-checked="false" data-value="Photoshoot"><span className="num">02</span><span className="option-label">Photoshoot</span></button>
                    <button type="button" className="option-tile" role="radio" aria-checked="false" data-value="Podcast"><span className="num">03</span><span className="option-label">Podcast</span></button>
                    <button type="button" className="option-tile" role="radio" aria-checked="false" data-value="Corporate"><span className="num">04</span><span className="option-label">Corporate</span></button>
                    <button type="button" className="option-tile" role="radio" aria-checked="false" data-value="Celebration"><span className="num">05</span><span className="option-label">Private Celebration</span></button>
                    <button type="button" className="option-tile" role="radio" aria-checked="false" data-value="Wellness"><span className="num">06</span><span className="option-label">Wellness</span></button>
                    <button type="button" className="option-tile" role="radio" aria-checked="false" data-value="Performance"><span className="num">07</span><span className="option-label">Performance</span></button>
                    <button type="button" className="option-tile" role="radio" aria-checked="false" data-value="Exhibition"><span className="num">08</span><span className="option-label">Exhibition</span></button>
                    <button type="button" className="option-tile" role="radio" aria-checked="false" data-value="Wedding"><span className="num">09</span><span className="option-label">Wedding</span></button>
                    <button type="button" className="option-tile" role="radio" aria-checked="false" data-value="Other"><span className="num">10</span><span className="option-label">Something else</span></button>
                  </div>

                  <p className="field-error" id="error-step-1" role="alert" hidden>Choose what you&apos;re planning to continue.</p>

                  <div className="step-actions">
                    <span className="step-actions__spacer"></span>
                    <button type="button" className="btn btn-primary next-btn" data-next="2">Continue &rarr;</button>
                  </div>
                </section>

                {/* STEP 2 — DATE */}
                <section className="booking-step" id="step-2" data-step="2" aria-labelledby="q2">
                  <h2 className="step-question" id="q2">When are you thinking?</h2>
                  <p className="step-hint">A rough window is enough - nothing is locked in.</p>

                  <div className="field-block mt-lg">
                    <span className="field-legend" id="dateLegend">Timing</span>
                    <div className="chip-row" role="radiogroup" aria-labelledby="dateLegend" id="dateChips">
                      <button type="button" className="chip" role="radio" aria-checked="false" data-value="This week">This week</button>
                      <button type="button" className="chip" role="radio" aria-checked="false" data-value="This month">This month</button>
                      <button type="button" className="chip" role="radio" aria-checked="false" data-value="Next few months">Next few months</button>
                      <button type="button" className="chip" role="radio" aria-checked="false" data-value="exact">I have a date</button>
                    </div>

                    <div className="reveal-field" id="exactDateWrap" hidden>
                      <label className="field-label" htmlFor="prefDate">Your date</label>
                      <input type="date" id="prefDate" className="minimal-input" />
                    </div>
                  </div>

                  <div className="field-block mt-xl">
                    <span className="field-legend" id="timeLegend">Time of day <span className="field-optional">optional</span></span>
                    <div className="chip-row" role="radiogroup" aria-labelledby="timeLegend" id="timeChips">
                      <button type="button" className="chip" role="radio" aria-checked="false" data-value="Morning">Morning</button>
                      <button type="button" className="chip" role="radio" aria-checked="false" data-value="Afternoon">Afternoon</button>
                      <button type="button" className="chip" role="radio" aria-checked="false" data-value="Evening">Evening</button>
                      <button type="button" className="chip" role="radio" aria-checked="false" data-value="Full Day">Full day</button>
                    </div>
                  </div>

                  <p className="field-error" id="error-step-2" role="alert" hidden>Choose a timing to continue.</p>

                  <div className="step-actions">
                    <button type="button" className="btn btn-outline prev-btn" data-prev="1">&larr; Back</button>
                    <button type="button" className="btn btn-primary next-btn" data-next="3">Continue &rarr;</button>
                  </div>
                </section>

                {/* STEP 3 — GUESTS */}
                <section className="booking-step" id="step-3" data-step="3" aria-labelledby="q3">
                  <h2 className="step-question" id="q3">How many people?</h2>
                  <p className="step-hint">Approximate is completely fine.</p>

                  <div className="chip-row mt-lg" role="radiogroup" aria-labelledby="q3" id="guestChips">
                    <button type="button" className="chip" role="radio" aria-checked="false" data-value="Just me">Just me</button>
                    <button type="button" className="chip" role="radio" aria-checked="false" data-value="2–10">2–10</button>
                    <button type="button" className="chip" role="radio" aria-checked="false" data-value="10–25">10–25</button>
                    <button type="button" className="chip" role="radio" aria-checked="false" data-value="25–50">25–50</button>
                    <button type="button" className="chip" role="radio" aria-checked="false" data-value="50–100">50–100</button>
                    <button type="button" className="chip" role="radio" aria-checked="false" data-value="100+">100+</button>
                  </div>

                  <button type="button" className="link-toggle mt-md" id="exactGuestToggle" aria-expanded="false" aria-controls="exactGuestWrap">
                    I know the exact number
                  </button>

                  <div className="reveal-field" id="exactGuestWrap" hidden>
                    <div className="guest-selector">
                      <button type="button" className="guest-btn" id="guestMinus" aria-label="One fewer guest">&minus;</button>
                      <input type="number" id="guestCount" className="guest-input" defaultValue="20" min="1" max="500" aria-label="Number of guests" />
                      <button type="button" className="guest-btn" id="guestPlus" aria-label="One more guest">+</button>
                    </div>
                  </div>

                  <p className="field-error" id="error-step-3" role="alert" hidden>Choose a group size to continue.</p>

                  <div className="step-actions">
                    <button type="button" className="btn btn-outline prev-btn" data-prev="2">&larr; Back</button>
                    <button type="button" className="btn btn-primary next-btn" data-next="4">Continue &rarr;</button>
                  </div>
                </section>

                {/* STEP 4 — DETAILS */}
                <section className="booking-step" id="step-4" data-step="4" aria-labelledby="q4">
                  <h2 className="step-question" id="q4">Where do we reach you?</h2>
                  <p className="step-hint">Only used to reply to this request.</p>

                  <div className="step-form mt-lg">
                    <div className="form-group">
                      <label className="field-label" htmlFor="contactName">Name</label>
                      <input type="text" id="contactName" className="minimal-input" autoComplete="name" placeholder="Your name" defaultValue={userName} />
                      <p className="field-error" data-error-for="contactName" role="alert" hidden></p>
                    </div>

                    <div className="form-row mt-md">
                      <div className="form-group flex-1">
                        <label className="field-label" htmlFor="contactEmail">Email</label>
                        <input type="email" id="contactEmail" className="minimal-input" autoComplete="email" inputMode="email" placeholder="hello@example.com" defaultValue={userEmail} />
                        <p className="field-error" data-error-for="contactEmail" role="alert" hidden></p>
                      </div>
                      <div className="form-group flex-1">
                        <label className="field-label" htmlFor="contactPhone">Phone <span className="field-optional">optional</span></label>
                        <input type="tel" id="contactPhone" className="minimal-input" autoComplete="tel" inputMode="tel" placeholder="+91" />
                        <p className="field-error" data-error-for="contactPhone" role="alert" hidden></p>
                      </div>
                    </div>

                    <div className="form-group mt-lg">
                      <label className="field-label" htmlFor="contactDetails">Anything we should know? <span className="field-optional">optional</span></label>
                      <textarea id="contactDetails" className="minimal-input" rows={3} placeholder="The mood you're after, what you need from the space, anything at all."></textarea>
                    </div>
                  </div>

                  <p className="field-error" id="error-step-4" role="alert" hidden>Add your name and email to continue.</p>

                  <div className="step-actions">
                    <button type="button" className="btn btn-outline prev-btn" data-prev="3">&larr; Back</button>
                    <button type="button" className="btn btn-primary next-btn" data-next="5">Review &rarr;</button>
                  </div>
                </section>

                {/* STEP 5 — REVIEW */}
                <section className="booking-step" id="step-5" data-step="5" aria-labelledby="q5">
                  <h2 className="step-question" id="q5">Here&apos;s what we&apos;ve got.</h2>
                  <p className="step-hint">Change anything that isn&apos;t right.</p>

                  <div className="review-summary mt-lg" id="reviewContainer"></div>

                  <p className="trust-msg mt-lg">
                    We&apos;ll only use these details to reply to this request. Nothing is booked or charged yet.
                  </p>

                  <p className="field-error" id="error-submit" role="alert" hidden></p>

                  <div className="step-actions">
                    <button type="button" className="btn btn-outline prev-btn" data-prev="4">&larr; Back</button>
                    <button type="button" className="btn btn-primary" id="submitBtn">Send request &rarr;</button>
                  </div>
                </section>

                {/* CONFIRMATION */}
                <section className="booking-step" id="step-confirm" data-step="confirm" aria-labelledby="qc">
                  <div className="confirm-mark" aria-hidden="true">
                    <div className="cell"></div><div className="cell"></div><div className="cell"></div>
                    <div className="cell"></div><div className="cell"></div><div className="cell"></div>
                    <div className="cell"></div><div className="cell"></div><div className="cell"></div>
                    <div className="cell is-on"></div><div className="cell"></div><div className="cell"></div>
                  </div>

                  <h2 className="step-question mt-lg" id="qc">Your hour starts here.</h2>
                  <p className="text-secondary mt-md confirm-copy" id="confirmCopy">
                    Your request is on its way. A person reads every one of these - we&apos;ll be in touch to shape the details with you.
                  </p>

                  <div className="confirmation-sequence mt-xl" aria-label="What happens next">
                    <div className="seq-item is-active"><span className="seq-dot"></span>Request sent</div>
                    <div className="seq-item"><span className="seq-dot"></span>We get in touch</div>
                    <div className="seq-item"><span className="seq-dot"></span>Shape the details together</div>
                    <div className="seq-item"><span className="seq-dot"></span>Your experience</div>
                  </div>

                  <div className="confirm-next mt-2xl">
                    <span className="editorial-label">While you wait</span>
                    <div className="confirm-next__links mt-md">
                      <a href="/#after-hours" className="confirm-link">
                        <span className="confirm-link__title">Join After Hours</span>
                        <span className="confirm-link__desc">First access to new experiences, and invitations that never make it to the site.</span>
                      </a>
                      <a href="/whats-happening" className="confirm-link">
                        <span className="confirm-link__title">See what&apos;s happening</span>
                        <span className="confirm-link__desc">Experiences and gatherings coming up at the space.</span>
                      </a>
                    </div>
                  </div>

                  <div className="step-actions">
                    <span className="step-actions__spacer"></span>
                    <a href="/" className="btn btn-secondary">Return home</a>
                  </div>
                </section>

              </form>
            </div>

            {/* ================================================================
                 RIGHT — Contextual visual
                 ================================================================ */}
            <aside className="col-span-5 col-start-8 booking-visual-col" aria-hidden="true">
              <div className="booking-visual-sticky">
                <div className="booking-image-wrapper">
                  <img src="https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80"
                       alt="" id="contextualImg" className="contextual-img" decoding="async" />

                  <div className="booking-grid-marker" id="bookingGridMarker">
                    <div className="cell"></div><div className="cell"></div><div className="cell"></div>
                    <div className="cell"></div><div className="cell"></div><div className="cell"></div>
                    <div className="cell"></div><div className="cell"></div><div className="cell"></div>
                    <div className="cell"></div><div className="cell"></div><div className="cell"></div>
                  </div>
                </div>

                <div className="booking-caption">
                  <span className="editorial-label" id="captionLabel">The Space</span>
                  <p className="booking-caption__text" id="captionText">One room in Pune, arranged around whatever you&apos;re planning.</p>
                </div>
              </div>
            </aside>

          </div>
        </div>
      </main>

      {/* Motion + Booking engines */}
      <BookingEngine />

    </>
  );
}
