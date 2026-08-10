import { ClerkProvider } from '@clerk/nextjs';
import { DM_Sans, Inter } from 'next/font/google';
import '@/styles/main.css';
import '@/styles/pages.css';
import 'lenis/dist/lenis.css';

/**
 * Both families are variable fonts, so one file per family covers every weight
 * the design system asks for. next/font downloads them at build time and serves
 * them from our own origin: no fonts.googleapis.com round trip in the critical
 * path, and an auto-generated size-adjust fallback that removes the swap-in
 * layout shift.
 */
const dmSans = DM_Sans({
  subsets: ['latin'],
  style: ['normal', 'italic'],
  display: 'swap',
  variable: '--font-dm-sans',
});

const inter = Inter({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-inter',
});

export const metadata = {
  /* Resolves the relative OG/canonical URLs below to absolute ones */
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL || 'https://thehouredit.com',
  ),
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

/**
 * Clerk's frontend API host, encoded in the publishable key (pk_<env>_<base64
 * host + "$">). Derived rather than hardcoded so dev and production keys each
 * warm the right origin.
 *
 * Worth doing here because every page is a full document load, so Clerk.js is
 * fetched again on every navigation — and the nav's auth state waits on it.
 */
function clerkFrontendApiOrigin() {
  const key = process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY;
  if (!key) return null;
  try {
    const encoded = key.split('_').slice(2).join('_');
    const host = Buffer.from(encoded, 'base64').toString('utf8').replace(/\$$/, '');
    return /^[a-z0-9.-]+\.[a-z]{2,}$/i.test(host) ? `https://${host}` : null;
  } catch {
    return null;
  }
}

export const viewport = {
  width: 'device-width',
  initialScale: 1,
};

const clerkAppearance = {
  elements: {
    card: {
      borderRadius: '0px',
      backgroundColor: '#F0EFEB',
      boxShadow: 'none',
      border: '1px solid #E2E0D8',
    },
    formButtonPrimary: {
      backgroundColor: '#1C1C1A',
      color: '#F0EFEB',
      borderRadius: '0px',
      fontSize: '0.75rem',
      fontWeight: '500',
      letterSpacing: '0.1em',
      textTransform: 'uppercase',
      '&:hover': {
        backgroundColor: '#E24A33',
      },
    },
    headerTitle: {
      fontFamily: 'var(--font-display)',
      letterSpacing: '-0.02em',
    },
    userButtonPopoverCard: {
      borderRadius: '0px',
      border: '1px solid #E2E0D8',
      backgroundColor: '#F0EFEB',
    },
  },
  variables: {
    colorPrimary: '#E24A33',
    colorBackground: '#F0EFEB',
    colorText: '#1C1C1A',
    borderRadius: '0px',
  },
};

export default function RootLayout({ children }) {
  const clerkOrigin = clerkFrontendApiOrigin();

  return (
    <ClerkProvider appearance={clerkAppearance}>
      {/* suppressHydrationWarning: the pre-paint script below stamps
          `intro-done` onto <html> before React hydrates, so the client class
          list is deliberately ahead of the server's. The flag covers this
          element's own attributes only — nothing inside it — so a genuine
          mismatch in the tree still surfaces. */}
      <html
        lang="en"
        className={`${dmSans.variable} ${inter.variable}`}
        suppressHydrationWarning
      >
        <head>
          {/* Remote imagery is still served from Unsplash — warm the connection
              so the hero does not pay DNS + TLS on first paint. */}
          <link rel="preconnect" href="https://images.unsplash.com" crossOrigin="anonymous" />
          <link rel="dns-prefetch" href="https://images.unsplash.com" />

          {/* Runs before first paint so a visitor who has already seen the splash
              never catches it flashing. It only sets a class; main.css does the
              hiding, and lib/animations.js remains the single source of truth
              for whether the intro actually plays. Kept inline and tiny on
              purpose — an external file would load too late to be any use. */}
          <script
            dangerouslySetInnerHTML={{
              __html:
                "try{if(sessionStorage.getItem('hourEditIntroPlayed')==='true')document.documentElement.classList.add('intro-done')}catch(e){}",
            }}
          />

          {/* Auth is on the critical path for the nav on every document load */}
          {clerkOrigin ? (
            <>
              <link rel="preconnect" href={clerkOrigin} crossOrigin="anonymous" />
              <link rel="dns-prefetch" href={clerkOrigin} />
            </>
          ) : null}
        </head>
        <body>{children}</body>
      </html>
    </ClerkProvider>
  );
}
