import GridRuler from '@/components/GridRuler';
import SiteFooter from '@/components/SiteFooter';
import MotionEngine from '@/components/MotionEngine';
import WhatsAppFloat from '@/components/WhatsAppFloat';

/**
 * Shared chrome for every page on the marketing site.
 *
 * Pages supply their own <SiteHeader active="…" /> so the current link can be
 * marked without shipping usePathname to the client — cross-page links are full
 * document loads, so the route is known at render time.
 */
export default function SiteLayout({ children }) {
  return (
    <>
      {/* Column ruler — the grid spine behind every page */}
      <GridRuler />

      {children}

      <SiteFooter />

      {/* WhatsApp is the booking channel: one tap away on every page */}
      <WhatsAppFloat />

      {/* Motion Engine */}
      <MotionEngine />
    </>
  );
}
