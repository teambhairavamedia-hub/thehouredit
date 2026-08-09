import SiteHeader from '@/components/SiteHeader';
import GridRuler from '@/components/GridRuler';
import SiteFooter from '@/components/SiteFooter';
import PageMasthead from '@/components/PageMasthead';
import PageCta from '@/components/PageCta';

export const metadata = {
  title: 'Not found - The Hour Edit',
};

/* Carries its own chrome: not-found renders against the root layout, outside
   the (site) group, so it does not inherit the site's ruler and footer. */
export default function NotFound() {
  return (
    <>
      <GridRuler />
      <SiteHeader />

      <main className="page-main" id="not-found">
        <PageMasthead
          label="404"
          headline={<>This hour<br />isn&apos;t here.</>}
          intro="The page you were after has moved or never existed. The rest of the space is still open."
        />

        <PageCta
          label="Try one of these"
          headline={<>Start from<br />the beginning.</>}
          href="/"
          action="Return home &rarr;"
        />
      </main>

      <SiteFooter />
    </>
  );
}
