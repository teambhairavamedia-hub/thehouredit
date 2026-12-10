# The Hour Edit — Project Guidelines

## Project Context

This is the website for The Hour Edit, a premium multipurpose
experience space in Pune.

The website must remain:
- Minimal
- Editorial
- Architectural
- Grid-driven
- Premium
- Calm
- Easy to navigate

## Design System

Use the existing project design system.

Primary colors:
- Cloud Dancer: #F0EFEB
- Stretch Limo: #191817
- Scarlet Smile: #9F2336

Do not introduce additional dominant colors without approval.

## UX Principles

- Keep cognitive load low.
- Prefer progressive disclosure.
- Do not overwhelm users with information.
- One primary CTA per section.
- Avoid unnecessary pages and sections.
- Booking should be simple and low-friction.
- Never make the user fill a long form unnecessarily.
- Preserve user-entered information between booking steps.

## Homepage Structure

1. Hero
2. The Space (`#the-space`)
3. Plan & Capacity (`#plan-capacity`)
4. What's Happening / Featured Experiences
5. Host With Us
6. Google Reviews (`#reviews`) — live Places API data only; the section is
   omitted when the API is unconfigured or unreachable, never filled with
   stand-in reviews
7. After Hours (`#after-hours`)
8. Final CTA
9. Footer

Do not add new homepage sections unless explicitly requested.

There is no standalone `/the-space` page — The Space is a homepage section, and
the footer links to it as `/#the-space`.

## Animation

Animations should be:
- subtle
- precise
- editorial
- purposeful

Prefer:
- opacity
- transform
- clip-path
- subtle stagger
- restrained parallax

Avoid:
- bouncing
- excessive scaling
- unnecessary 3D
- distracting motion

Respect prefers-reduced-motion.

## Important UX Distinction

"The Space" represents the physical venue and its
possible configurations.

"What's Happening" represents experiences/events that
may be hosted at the venue.

Do not merge these concepts unless explicitly requested.

## Booking

The booking flow is a dedicated experience.

Use progressive disclosure:

1. Purpose
2. Date
3. Guests
4. Details
5. Review
6. Request / consultation

Do not create fake availability, pricing, payments,
or booking confirmations unless a real backend exists.

This applies to fallback content too: when the events
table is empty the placeholder listings report no seat
count, because a seat count against a table tracking
nothing is invented availability. When a backend is
missing, return an error — never a success the visitor
would act on.

## Auth & Data

Accounts are Clerk; data is Supabase. Two rules that are
easy to break by accident:

- **Every table has RLS on with no policies for `anon`.**
  All access goes through route handlers using the service
  role key. The anon key reaches nothing — with only that
  set, reads return empty and the site silently serves
  placeholders. Never "fix" an empty read by opening a
  policy to `anon` without thinking about who can then
  read the queues.
- **Database functions are not client-callable.** Postgres
  grants EXECUTE to `PUBLIC` by default, so any new
  function must be revoked from `public`/`anon`/
  `authenticated` and granted to `service_role` only.
  `SECURITY DEFINER` functions must also pin
  `search_path`. See `0007_harden_rpc_and_indexes.sql`.

Admin is an allowlist in `ADMIN_EMAILS`, enforced in the
`/admin` layout and re-checked in every `/api/admin/*`
handler. Never rely on middleware alone to gate staff
routes.

## Development Rules

Before modifying existing components:

1. Understand the current implementation.
2. Reuse existing components where possible.
3. Do not duplicate functionality.
4. Do not rewrite working sections unnecessarily.
5. Preserve existing responsive behavior.
6. Test desktop and mobile behavior.
7. Check for regressions in previously completed phases.

## Codebase Context

If Graphify is installed and available:

Use the Graphify codebase map to understand component
relationships and dependencies before making significant
changes.

Do not blindly rewrite files without understanding
their dependencies.