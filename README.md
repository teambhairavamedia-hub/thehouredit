# The Hour Edit

Website for The Hour Edit, a multipurpose experience space in Pune. Next.js
(App Router) with a Supabase backend for booking and contact requests.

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
| `/` | Homepage — hero, and gateways into the three sections below |
| `/the-space` | The nine configurations, plan and capacity |
| `/whats-happening` | Event index with a 14-day date rail and category filters |
| `/host` | Who hosts here, and how it works |
| `/about` | Description, mission, vision |
| `/gallery` | The room in use |
| `/faqs` | Answers to what we can actually answer |
| `/contact` | Contact form → Supabase |
| `/booking` | Five-step Plan Your Experience flow → Supabase |
| `/api/booking`, `/api/contact` | Route handlers that write to Supabase |

## Structure

Application code lives under `src/`; config and environment files stay at the
root, [per the Next.js src-folder convention](https://nextjs.org/docs/app/api-reference/file-conventions/src-folder).

```
src/
  app/
    layout.jsx         root: document shell + global stylesheets
    not-found.jsx      404, carries its own chrome
    (site)/            marketing pages — shared ruler, footer, motion engine
    booking/           the booking flow, with its own layout
    api/               route handlers
  components/          shared UI + the client shims that boot the vanilla engines
  lib/
    animations.js      the original motion engine
    booking-engine.js  the original booking engine
    supabase/          browser + server clients
  styles/
    main.css           design system
    booking.css        booking flow
    pages.css          interior pages
public/assets/         intro video
supabase/migrations/   database schema
brand/                 logo, brand doc, licensed fonts (not deployed)
scripts/               dev helpers (not deployed)
```

`scripts/seed-booking-state.html` seeds a half-finished booking into
`localStorage` and drops you at step 4. Open it from the filesystem — it is
deliberately outside `public/` so it is never served in production.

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

## Supabase

Fill `.env.local` from **Supabase → Project Settings → API**:

| Variable | Where it runs | Notes |
| --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | both | Project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | both | Public; bounded by RLS |
| `SUPABASE_SERVICE_ROLE_KEY` | server only | Bypasses RLS — never expose it |

Then run both migrations in `supabase/migrations/` (SQL editor, or
`supabase db push`). They create `booking_requests` and `contact_messages` with
RLS on: writes go through the route handlers with the service role key, and no
anonymous visitor can read the queues.

Both handlers trim and length-cap every field, re-validate what the form insists
on, and return `503` when Supabase is unconfigured. That is deliberate — nothing
here fabricates a confirmation for a request it did not store.

## Known gaps

- **Events are hardcoded.** `/whats-happening` builds three placeholder listings
  anchored to upcoming dates so the date rail demonstrably filters. It wants a
  Supabase `events` table.
- **Testimonials are invented.** The three stories on the homepage are
  placeholders pending real ones after launch.
- **Dead links:** "Join After Hours" (no WhatsApp invite URL yet) and
  Privacy / Terms (no pages yet).
- **Awaiting from the client:** floor plans, capacity, gallery photography,
  phone number, Facebook URL, remaining FAQ answers.
- **Brand fonts are not wired up.** `main.css` names `Google Sans Flex` and
  `Gotham` in its font stacks and the licensed files sit in `brand/Fonts/`, but
  nothing declares `@font-face` — the site renders in the DM Sans / Inter
  fallbacks from Google Fonts.
- `npm audit` flags `postcss` and `sharp` inside Next 15. Neither is reachable
  here — no untrusted CSS is compiled and no image goes through `next/image`.
  Both are fixed in Next 16, a major upgrade worth doing separately.
