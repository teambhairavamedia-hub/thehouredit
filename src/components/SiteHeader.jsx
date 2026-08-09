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

const NAV_LINKS = [
  { key: 'the-space', href: '/the-space', label: 'The Space' },
  { key: 'whats-happening', href: '/whats-happening', label: "What's Happening" },
  { key: 'host', href: '/host', label: 'Host With Us' },
  { key: 'about', href: '/about', label: 'About' },
  { key: 'gallery', href: '/gallery', label: 'Gallery' },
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

        {/* Actions — Book lands on The Space, where you choose a setup before
            the flow asks anything else. */}
        <div className="nav-actions">
          <a href="/the-space#book" className="btn btn-primary">Book</a>
          <div className="mobile-toggle" id="mobileToggle" aria-label="Toggle Navigation">
            <span></span>
            <span></span>
            <span></span>
          </div>
        </div>

      </div>
    </header>
  );
}
