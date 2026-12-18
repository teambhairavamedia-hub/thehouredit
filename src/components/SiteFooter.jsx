import GridRuler from '@/components/GridRuler';
import WhatsAppIcon from '@/components/WhatsAppIcon';
import { whatsappLink, WHATSAPP_DISPLAY } from '@/lib/whatsapp';
import { ROUTES } from '@/lib/routes';
import { LOGO, LOGO_ON_DARK, BRAND_NAME } from '@/lib/brand';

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
                <li><a href={ROUTES.calendar}>Our Calendar</a></li>
              </ul>
            </div>

            <div className="footer-col">
              <h4 className="footer-label">Host</h4>
              <ul className="footer-links">
                <li><a href="/host">Host With Us</a></li>
                <li><a href={ROUTES.spaceBooking}>Plan Your Experience</a></li>
              </ul>
            </div>

            <div className="footer-col">
              <h4 className="footer-label">Community</h4>
              <ul className="footer-links">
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
                <li><a href={whatsappLink()} target="_blank" rel="noopener noreferrer">{WHATSAPP_DISPLAY}</a></li>
                <li style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-sm)' }}>
                  <a
                    href="https://www.instagram.com/the.hour.edit/"
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Instagram"
                    style={{ display: 'inline-flex', alignItems: 'center' }}
                  >
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                      <rect x="2" y="2" width="20" height="20" rx="5" ry="5"></rect>
                      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path>
                      <line x1="17.5" y1="6.5" x2="17.51" y2="6.5"></line>
                    </svg>
                  </a>
                  <a
                    href={whatsappLink()}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="WhatsApp"
                    style={{ display: 'inline-flex', alignItems: 'center' }}
                  >
                    <WhatsAppIcon />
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
              <a href="/" className="brand-logo" aria-label="The Hour Edit Home" style={{ textDecoration: 'none', color: 'inherit' }}>
                <img src={LOGO_ON_DARK.src} alt={BRAND_NAME} className="brand-logo-full brand-logo-full--footer" width={LOGO_ON_DARK.width} height={LOGO_ON_DARK.height} />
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
