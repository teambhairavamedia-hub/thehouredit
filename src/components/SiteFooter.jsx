import GridRuler from '@/components/GridRuler';

/**
 * Site footer.
 *
 * Column groups follow the requirements doc: Explore / Host / Community / Legal,
 * with contact details and social below. Contact details are the real ones from
 * the doc — the phone number and Facebook URL are deliberately absent until the
 * client shares them, rather than shipped as placeholders.
 *
 * id="footer" and data-section-label="07" are load-bearing: initScrollClock() in
 * lib/animations.js reads both.
 */
export default function SiteFooter() {
  return (
    <footer className="footer-section" id="footer" data-section-label="07">

      {/* Grid motif, inverted for the dark surface */}
      <GridRuler inverse />

      {/* Final Statement */}
      <div className="footer-statement-block" data-footer-anim="reveal">
        <div className="container text-center">
          <h2 className="editorial-heading footer-statement">
            Your hour<br />matters.
          </h2>
        </div>
      </div>

      {/* Main Footer Navigation */}
      <div className="footer-main" data-footer-anim="fade">
        <div className="container">
          {/* One row: the doc's five groups, with Social folded into Contact */}
          <div className="footer-nav-layout border-b border-dark">

            <div className="footer-col">
              <h4 className="footer-label">Explore</h4>
              <ul className="footer-links">
                <li><a href="/about">Our Philosophy</a></li>
                <li><a href="/#the-space">The Space</a></li>
                <li><a href="/whats-happening">Our Calendar</a></li>
              </ul>
            </div>

            <div className="footer-col">
              <h4 className="footer-label">Host</h4>
              <ul className="footer-links">
                <li><a href="/host">Host With Us</a></li>
                <li><a href="/booking">Plan Your Experience</a></li>
              </ul>
            </div>

            <div className="footer-col">
              <h4 className="footer-label">Community</h4>
              <ul className="footer-links">
                <li><a href="/#stories">Stories From The Hour</a></li>
                <li><a href="/#after-hours">After Hours</a></li>
                <li><a href="/faqs">FAQs</a></li>
                <li><a href="/contact">Contact</a></li>
              </ul>
            </div>

            <div className="footer-col">
              <h4 className="footer-label">Legal</h4>
              <ul className="footer-links">
                <li><a href="/privacy">Privacy Policy</a></li>
                <li><a href="/terms">Terms &amp; Conditions</a></li>
                <li><a href="/refund-policy">Refund &amp; Cancellation</a></li>
              </ul>
            </div>

            <div className="footer-col footer-col--contact">
              <h4 className="footer-label">Contact</h4>
              <ul className="footer-links">
                <li><a href="mailto:thehouredit.office@gmail.com">thehouredit.office@gmail.com</a></li>
                <li><a href="https://wa.me/919096302609" target="_blank" rel="noopener noreferrer">+91 90963 02609</a></li>
                <li>
                  <a
                    href="https://www.instagram.com/the.hour.edit/"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Instagram
                  </a>
                </li>
                <li>
                  <span>
                    No. 601 &amp; 602, 6th floor, The Business Centre,<br />
                    Sanjeevani Hospital Lane, Erandwane, Pune 411004
                  </span>
                </li>
              </ul>
            </div>

          </div>

          {/* Bottom Bar */}
          <div className="footer-bottom-bar flex justify-between items-end">

            <div className="footer-brand">
              <a href="/" className="brand-logo" style={{ textDecoration: 'none', color: 'inherit' }}>
                <div className="brand-logo-grid">
                  <div className="cell"></div><div className="cell"></div><div className="cell"></div>
                  <div className="cell"></div><div className="cell"></div><div className="cell"></div>
                  <div className="cell"></div><div className="cell"></div><div className="cell"></div>
                  <div className="cell active"></div><div className="cell"></div><div className="cell"></div>
                </div>
                <span className="brand-logo-text">The <span className="hour">Hour</span> Edit</span>
              </a>
            </div>

            <div className="footer-legal text-right">
              <span className="copyright">&copy; 2026 The Hour Edit</span>
            </div>

          </div>
        </div>
      </div>
    </footer>
  );
}
