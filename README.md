# The Hour Edit

Website for The Hour Edit, a multipurpose experience space in Pune. Next.js
(App Router), Clerk for accounts, Supabase for bookings, events and RSVPs.

## Running it

```bash
npm install
cp .env.example .env.local   # then fill in your Supabase keys
npm run dev                  # http://localhost:3000
npm run build && npm start
```

> On Windows, `next build` over a warm `.next` can fail with `PageNotFoundError`
> or a missing `.nft.json`. Delete `.next` and rebuild — it is a stale-cache
> issue, not a code one.

## Routes

| Route | What it is |
| --- | --- |
| `/` | Homepage — hero, The Space, Plan & Capacity, and gateways into the sections below |
| `/whats-happening` | Event index with a 14-day date rail and category filters |
| `/events/[slug]` | A single experience, with the RSVP panel |
| `/host` | Who hosts here, and how it works |
| `/about` | Description, mission, vision |
| `/faqs` | Answers to what we can actually answer |
| `/contact` | Contact form → Supabase |
| `/privacy`, `/terms` | Legal pages |
| `/booking` | Five-step Plan Your Experience flow → Supabase |
| `/account` | Your reservations and space requests (signed in) |
| `/admin`, `/admin/events`, `/admin/bookings`, `/admin/messages` | Staff dashboard (admins only) |
| `/auth/after-sign-in` | Post-sign-in router — admins to `/admin`, everyone else home |
| `/sso-callback` | OAuth landing for Clerk redirect flows |
| `/api/booking`, `/api/contact`, `/api/events/reserve` | Public route handlers |
| `/api/admin/events`, `/api/admin/bookings`, `/api/admin/messages` | Staff route handlers |

There is no `/the-space` or `/gallery` page — The Space now lives as a homepage
section (`/#the-space`), and there is no separate gallery. There is no `/login`
or `/signup` page either: `NEXT_PUBLIC_CLERK_SIGN_IN_URL` is `/?auth=true`, which
opens Clerk's modal in place rather than sending anyone to a dedicated page.

## Structure

Application code lives under `src/`; config and environment files stay at the
root, [per the Next.js src-folder convention](https://nextjs.org/docs/app/api-reference/file-conventions/src-folder).

```
src/
  app/
    layout.jsx         root: document shell, fonts, ClerkProvider
    not-found.jsx      404, carries its own chrome
    (site)/            marketing pages — shared ruler, footer, motion engine
    booking/           the booking flow, with its own layout
    admin/             staff dashboard, gated in its layout
    auth/              post-sign-in routing
    sso-callback/      OAuth landing
    api/               route handlers
  middleware.js        clerkMiddleware; protects /account and /admin
  components/          shared UI + the client shims that boot the vanilla engines
  lib/
    animations.js      the original motion engine
    booking-engine.js  the original booking engine
    auth.js            Clerk helpers + the admin check
    supabase/          browser + server clients
  styles/
    main.css           design system
    booking.css        booking flow
    pages.css          interior pages
    admin.css          staff dashboard
public/assets/         intro video
supabase/migrations/   database schema
brand/                 logo, brand doc, licensed fonts (not deployed)
scripts/               dev helpers (not deployed)
```

`scripts/seed-booking-state.html` seeds a half-finished booking into
`localStorage` and drops you at step 4. Open it from the filesystem — it is
deliberately outside `public/` so it is never served in production.

### The intro splash

`#intro-overlay` on the homepage plays once per visit, tracked in `sessionStorage`
under `hourEditIntroPlayed`. It is marked as played when the video *starts*, not
when it ends, so navigating away mid-intro still counts.

Two details are load-bearing:

- **The inline script in `app/layout.jsx`.** The overlay is fixed, full-viewport
  markup in the static HTML, and the motion engine is a dynamic import that only
  runs after hydration — so on a skipped load it would flash full-screen before
  any JS could hide it. The script stamps `.intro-done` on `<html>` before first
  paint and `main.css` hides the overlay from there.
- **`finishIntro` is the only thing that reveals the page.** Every route to it
  must be covered: `ended`, `error`, and a 6.5s fallback timeout. Miss one and a
  visitor is left staring at a blank overlay.

Reduced motion skips the splash in CSS, not just in JS, for the same
flash-before-hydration reason.

### How the vanilla engines fit

`lib/animations.js` and `lib/booking-engine.js` are still the DOM-driving
scripts from the original static build. Two things changed in the port:

- GSAP, ScrollTrigger and Lenis arrived as CDN `<script>` tags; they are now
  bundled at the same pinned versions (`gsap@3.12.5`, `lenis@1.1.9`) and bound to
  the same identifiers, so the code inside reads the same.
- `booking-engine.js` used a `DOMContentLoaded` listener; it now uses the same
  readyState-aware bootstrap `animations.js` already had, because these modules
  are imported after hydration.

`components/MotionEngine.jsx` and `components/BookingEngine.jsx` import them
dynamically inside `useEffect`, so they only evaluate in the browser — the same
lifecycle a `<script>` at the end of `<body>` had. Each homepage sequence guards
on its trigger element, so interior pages boot the same engine safely.

Links between pages are plain `<a href>`, not `next/link`. That keeps every page
a full document load, which is the lifecycle the motion engine — a single Lenis
instance, ScrollTriggers bound to `document.body` — was written for.

That choice has a cost worth knowing about, because it shapes `NavAuth`: see
below.

## Auth

Clerk, with `clerkMiddleware` protecting `/account(.*)` and `/admin(.*)`.
`NEXT_PUBLIC_CLERK_SIGN_IN_URL` is `/?auth=true`, so a visitor bounced off a
protected route lands on the homepage and `NavAuth` opens the modal in place,
then strips the query params so a back-navigation does not re-open it.

Admin is an allowlist: `ADMIN_EMAILS` (comma-separated) checked against the
Clerk user's verified addresses in `lib/auth.js`. `/admin` enforces it in its
layout and every `/api/admin/*` handler re-checks it — the middleware match is
defence in depth, not the gate.

Pages use `requireAdmin()`, which signals refusal by throwing `notFound()`. Route
handlers use `isAdmin()` instead and return a 403 themselves: catching a
framework control-flow error to synthesise a status code also swallows genuine
faults, so a Clerk outage would have read as "not an admin".

Admin writes accept an explicit column allowlist rather than spreading the
request body, and validate every enum against the database's check constraints
before the query — so a bad value is a 422 the UI can render, not a 500 carrying
a Postgres string back to the browser.

### Why NavAuth looks the way it does

Most pages are statically prerendered, and every navigation is a full document
load, so Clerk.js boots from scratch on each one and the server never knows who
the visitor is. Three things follow, all of them load-bearing:

- **`treatPendingAsSignedOut: false`.** This defaults to `true` in Clerk v7, so a
  session in the *pending* state reports `isSignedIn: false` even though the
  person is authenticated — which showed signed-in members a "Log in" button.
- **The `__client_uat` cookie and a cached avatar URL.** Both are readable before
  Clerk.js finishes loading, so the nav paints the right answer immediately
  instead of blanking on every page change. The cache is cleared the moment
  Clerk confirms nobody is signed in, so it cannot outlive a sign-out.
- **A preconnect to Clerk's frontend API**, derived in `app/layout.jsx` from the
  publishable key. Clerk preloads its UI bundle from that host on every document
  load, so warming the connection is worth the two lines.

If the site ever moves to `next/link`, all three become unnecessary — but the
motion engine would need teardown and per-route re-initialisation first.

## Supabase

Fill `.env.local` from **Supabase → Project Settings → API**:

| Variable | Where it runs | Notes |
| --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | both | Project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | both | Public; bounded by RLS |
| `SUPABASE_SERVICE_ROLE_KEY` | server only | Bypasses RLS — never expose it |

Then run every migration in `supabase/migrations/`, in order (SQL editor, or
`supabase db push`):

| Migration | Adds |
| --- | --- |
| `0001` | `booking_requests` |
| `0002` | `contact_messages` |
| `0003` | `profiles` |
| `0004` | `events` |
| `0005` | `event_reservations` + the `reserve_event_seats` procedure |
| `0006` | `booking_requests.user_id`; drops the legacy read policies |
| `0007` | Locks the RPC down, fixes unusable indexes, adds `updated_at` triggers |
| `0008` | `payments`, Razorpay columns on `events` / `event_reservations` |
| `0009` | Receipt numbering (`invoice_number`), re-locks the RPC 0008 replaced |

`0009` is what the receipt at `/account/invoice/[id]` reads. Until it is applied
that page tells the visitor the receipt cannot be issued rather than printing a
number it made up — a receipt number has to survive being looked at twice.

**`SUPABASE_SERVICE_ROLE_KEY` is required, not optional.** Every table has RLS on
with no policies granted to `anon`, so all access goes through route handlers
using the service role key. With only the anon key set, nothing errors — reads
just come back empty and the site serves placeholder events and empty account
pages as though that were the truth. `lib/supabase/server.js` logs loudly if it
ever finds itself in that state.

`0007` matters if you set the database up before it existed. Postgres grants
EXECUTE on new functions to `PUBLIC`, so `reserve_event_seats` was callable with
the anon key we ship to every browser — and being `SECURITY DEFINER`, it wrote to
`event_reservations` bypassing RLS with whatever name, email, `user_id` and seat
count the caller passed. `0007` revokes that, grants EXECUTE to `service_role`
only, and pins the function's `search_path`.

Handlers trim and length-cap every field, re-validate what the form insists on,
and return `503` when Supabase is unconfigured. That is deliberate — nothing here
fabricates a confirmation for a request it did not store. `/api/events/reserve`
only falls back to a direct insert when the stored procedure is genuinely absent
(PostgREST `PGRST202`); on any other database error it returns `503`, because
that insert has no capacity check and a transient blip must not sell seats past
capacity.

## Known gaps

- **Events fall back to placeholders.** `/whats-happening` and `/events/[slug]`
  read the Supabase `events` table and fall back to three hardcoded listings when
  it is empty. The fallbacks deliberately report no seat count — claiming
  "15 seats remaining" against a table tracking nothing is invented availability.
- **`profiles` is unused.** The table exists and nothing writes to it. The
  account page's dead read of it has been removed; the table is kept for the
  profile-settings work it was created for.
- **`hero_section_video.mp4` is 51 MB and needs re-encoding.** It is no longer on
  the critical path — the element ships `preload="none"` behind a poster and
  `initHeroVideo()` starts it only after the page has been revealed — but it is
  still 51 MB whenever it does play, and `public/assets/video/` is 50 MB of the
  repo. Target something like 1080p H.264 at ~2 Mbps (a few MB), with a WebM
  alternate. There was no ffmpeg on the machine this was found on:
  `ffmpeg -i hero_section_video.mp4 -vf scale=-2:1080 -c:v libx264 -crf 28 -preset slow -an hero.mp4`
- **Testimonials are invented.** The three stories on the homepage are
  placeholders pending real ones after launch.
- **Dead link:** "Join After Hours" — no WhatsApp invite URL yet.
- **Awaiting from the client:** floor plans, capacity, gallery photography,
  phone number, Facebook URL, remaining FAQ answers.
- **Brand fonts are not wired up.** `main.css` names `Google Sans Flex` and
  `Gotham` in its font stacks and the licensed files sit in `brand/Fonts/`, but
  nothing declares `@font-face` — the site renders in DM Sans / Inter, now
  self-hosted via `next/font` rather than fetched from Google at runtime.
- `npm audit` flags `postcss` and `sharp` inside Next 15. Neither is reachable
  here — no untrusted CSS is compiled and no image goes through `next/image`.
  Both are fixed in Next 16, a major upgrade worth doing separately.
