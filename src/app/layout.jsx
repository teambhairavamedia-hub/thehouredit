import '@/styles/main.css';
import '@/styles/pages.css';
import 'lenis/dist/lenis.css';

export const metadata = {
  title: 'The Hour Edit - Where Time Becomes Experience',
  description:
    'The Hour Edit is a curated space dedicated to the art of the deliberate pause. One hour, entirely yours.',
  openGraph: {
    title: 'The Hour Edit - Where Time Becomes Experience',
    description:
      'A curated space dedicated to the art of the deliberate pause. Immersive hour-long experiences designed to restore you.',
    type: 'website',
  },
};

export const viewport = {
  width: 'device-width',
  initialScale: 1,
};

/**
 * The single root layout: document shell and global stylesheets only.
 *
 * Site chrome (ruler, footer, motion engine) lives in app/(site)/layout.jsx, and
 * the booking flow brings its own in app/booking/layout.jsx — neither needs the
 * other's furniture. One root layout rather than one per route group, because
 * multiple roots leave Next.js with no layout to render 404s into.
 */
export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        {/* Typography: DM Sans (display) + Inter (workhorse) */}
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=DM+Sans:ital,opsz,wght@0,9..40,400;0,9..40,500;0,9..40,600;0,9..40,700;1,9..40,400&family=Inter:wght@300;400;500;600&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
