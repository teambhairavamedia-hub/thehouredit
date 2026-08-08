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
2. The Space
3. What's Happening / Featured Experiences
4. Host With Us
5. Stories From The Hour
6. After Hours
7. Final CTA
8. Footer

Do not add new homepage sections unless explicitly requested.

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