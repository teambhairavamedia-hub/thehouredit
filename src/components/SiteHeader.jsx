/**
 * Site navigation.
 *
 * Server component: pages pass `active` rather than reading the pathname on the
 * client, because cross-page links are full document loads (see README) — the
 * route is already known at render time and this ships no client JS.
 *
 * The brand grid is deliberately static; it carries no [data-hour-grid] hook, so
 * initHourGrids() in lib/animations.js leaves it alone.
 */

import NavAuth from '@/components/NavAuth';

/* Philosophy leads: it frames what the space is before the nav asks anyone to
   pick a date or host something. The route stays /about — renaming the path
   would break inbound links and anything already shared. */
const NAV_LINKS = [
  { key: 'about', href: '/about', label: 'Our Philosophy' },
  { key: 'whats-happening', href: '/whats-happening', label: "What's Happening" },
  { key: 'host', href: '/host', label: 'Host With Us' },
  { key: 'contact', href: '/contact', label: 'Contact' },
];

export default function SiteHeader({ active }) {
  return (
    <header className="header-nav" id="mainHeader">
      <div className="nav-wrapper">

        {/* Brand Logo: Grid Mark + Wordmark */}
        <a href="/" className="brand-logo">
          <div className="brand-logo-grid">
            <div className="cell"></div><div className="cell"></div><div className="cell"></div>
            <div className="cell"></div><div className="cell"></div><div className="cell"></div>
            <div className="cell"></div><div className="cell"></div><div className="cell"></div>
            <div className="cell active"></div><div className="cell"></div><div className="cell"></div>
          </div>
          <span className="brand-logo-text">The <span className="hour">Hour</span> Edit</span>
        </a>

        {/* Navigation Links */}
        <ul className="nav-links" id="navLinks">
          {NAV_LINKS.map((link) => (
            <li key={link.key}>
              <a
                href={link.href}
                className={link.key === active ? 'nav-link active' : 'nav-link'}
                aria-current={link.key === active ? 'page' : undefined}
              >
                {link.label}
              </a>
            </li>
          ))}
        </ul>

        {/* Auth & Book Actions */}
        <div className="nav-actions">
          <NavAuth />

          {/* Owns the hamburger because #navLinks — the panel it opens — lives in
              this component. initNavigation() in lib/animations.js binds the two
              together by id. */}
          <div className="mobile-toggle" id="mobileToggle" role="button" tabIndex={0} aria-controls="navLinks" aria-label="Toggle navigation">
            <span></span>
            <span></span>
            <span></span>
          </div>
        </div>

      </div>
    </header>
  );
}
