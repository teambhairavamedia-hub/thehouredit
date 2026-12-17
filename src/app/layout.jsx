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

/**
 * Clerk renders inline rather than in an iframe, so its components inherit the
 * page's CSS custom properties — the tokens below are the same ones main.css
 * defines, written out literally because Clerk needs values it can also use in
 * computed colour mixes.
 *
 * The palette here had drifted to #E24A33, an orange that is not in the brand
 * document: Scarlet Smile (#9F2336) is the only accent on this site, so the
 * user menu is not the one place carrying a second one.
 */
const BRAND = {
  cloudDancer: '#F0EFEB',
  stretchLimo: '#191817',
  scarletSmile: '#9F2336',
  hairline: '#D5D2CC',
  secondaryText: '#6B6B6B',
};

/* The popover is a small editorial card, not a rounded app menu: square
   corners, one hairline border, and the same uppercase micro-label treatment
   the rest of the site uses for actions. The footer row is Clerk's own
   "Secured by" strip — hidden because it is the only element in the menu that
   is not about this account. */
const clerkAppearance = {
  elements: {
    /* cardBox is the outer shell that owns the corner radius and the drop
       shadow; `card` is the padded surface inside it. Styling only the inner
       one, as this file did, left Clerk's rounded corners around a square
       design. */
    cardBox: {
      borderRadius: '0px',
      border: `1px solid ${BRAND.hairline}`,
      boxShadow: '0 24px 60px rgba(25, 24, 23, 0.14)',
    },
    card: {
      borderRadius: '0px',
      backgroundColor: BRAND.cloudDancer,
      boxShadow: 'none',
      border: 'none',
      padding: '2.25rem 2rem 1.75rem',
    },

    /* Clerk's primary button paints a gradient and an inset ring derived from
       colorPrimary — that ring is the scarlet sliver down the left edge of the
       Continue button. Both are turned off for a flat block of Stretch Limo,
       and the little play-arrow that came after the label goes with them. */
    formButtonPrimary: {
      backgroundColor: BRAND.stretchLimo,
      backgroundImage: 'none',
      color: BRAND.cloudDancer,
      border: `1px solid ${BRAND.stretchLimo}`,
      borderRadius: '0px',
      boxShadow: 'none',
      padding: '0.85rem 1.5rem',
      fontSize: '0.72rem',
      fontWeight: '500',
      letterSpacing: '0.12em',
      textTransform: 'uppercase',
      '&:hover': {
        backgroundColor: BRAND.scarletSmile,
        borderColor: BRAND.scarletSmile,
        boxShadow: 'none',
      },
      '&:focus': {
        boxShadow: 'none',
      },
      '&:active': {
        backgroundColor: BRAND.scarletSmile,
        boxShadow: 'none',
      },
    },
    buttonArrowIcon: {
      display: 'none',
    },

    headerTitle: {
      fontFamily: 'var(--font-display)',
      fontSize: '1.4rem',
      fontWeight: '500',
      letterSpacing: '-0.02em',
      color: BRAND.stretchLimo,
    },
    headerSubtitle: {
      fontSize: '0.8rem',
      color: BRAND.secondaryText,
    },

    /* Google sits in the same hairline frame as every secondary button on the
       site, with the provider mark left as Google draws it. */
    socialButtonsBlockButton: {
      borderRadius: '0px',
      border: `1px solid ${BRAND.hairline}`,
      backgroundColor: 'transparent',
      boxShadow: 'none',
      padding: '0.7rem 1rem',
      '&:hover': {
        backgroundColor: 'rgba(25, 24, 23, 0.04)',
        borderColor: BRAND.stretchLimo,
      },
    },
    socialButtonsBlockButtonText: {
      fontSize: '0.72rem',
      fontWeight: '500',
      letterSpacing: '0.1em',
      textTransform: 'uppercase',
      color: BRAND.stretchLimo,
    },

    dividerLine: {
      backgroundColor: BRAND.hairline,
    },
    dividerText: {
      fontSize: '0.65rem',
      letterSpacing: '0.15em',
      textTransform: 'uppercase',
      color: BRAND.secondaryText,
    },

    /* Same micro-label and hairline field the booking and contact forms use. */
    formFieldLabel: {
      fontSize: '0.65rem',
      fontWeight: '500',
      letterSpacing: '0.15em',
      textTransform: 'uppercase',
      color: BRAND.secondaryText,
    },
    formFieldInput: {
      borderRadius: '0px',
      border: `1px solid ${BRAND.hairline}`,
      backgroundColor: 'transparent',
      boxShadow: 'none',
      padding: '0.7rem 0.85rem',
      fontSize: '0.9rem',
      color: BRAND.stretchLimo,
      '&:focus': {
        borderColor: BRAND.stretchLimo,
        boxShadow: 'none',
      },
    },
    formFieldAction: {
      fontSize: '0.7rem',
      fontWeight: '500',
      color: BRAND.scarletSmile,
      '&:hover': {
        color: BRAND.stretchLimo,
      },
    },
    formFieldInputShowPasswordButton: {
      color: BRAND.secondaryText,
      '&:hover': {
        color: BRAND.stretchLimo,
      },
    },

    /* The "Last used" chip over the Google button. */
    badge: {
      borderRadius: '0px',
      fontSize: '0.6rem',
      letterSpacing: '0.12em',
      textTransform: 'uppercase',
    },

    /* Solid, not transparent: the footer sits outside `card`, so it has no
       surface of its own to inherit and the page shows straight through it. */
    footer: {
      background: BRAND.cloudDancer,
      borderTop: `1px solid ${BRAND.hairline}`,
    },
    footerActionText: {
      fontSize: '0.75rem',
      color: BRAND.secondaryText,
    },
    footerActionLink: {
      fontWeight: '500',
      color: BRAND.scarletSmile,
      textDecoration: 'none',
      borderBottom: `1px solid ${BRAND.scarletSmile}`,
      '&:hover': {
        color: BRAND.stretchLimo,
        borderColor: BRAND.stretchLimo,
      },
    },

    /* Same scrim the floor-plan and payment modals use, so whatever opens over
       the page dims it the same way. */
    modalBackdrop: {
      backgroundColor: 'rgba(25, 24, 23, 0.85)',
    },
    modalCloseButton: {
      borderRadius: '0px',
      color: BRAND.secondaryText,
      '&:hover': {
        color: BRAND.scarletSmile,
        backgroundColor: 'transparent',
      },
    },

    userButtonPopoverCard: {
      borderRadius: '0px',
      border: `1px solid ${BRAND.hairline}`,
      backgroundColor: BRAND.cloudDancer,
      boxShadow: '0 18px 40px rgba(25, 24, 23, 0.10)',
      minWidth: '17rem',
    },
    userButtonPopoverMain: {
      backgroundColor: BRAND.cloudDancer,
      borderRadius: '0px',
    },
    userPreview: {
      padding: '1rem 1.15rem',
    },
    userPreviewMainIdentifier: {
      fontFamily: 'var(--font-display)',
      fontSize: '0.95rem',
      fontWeight: '500',
      letterSpacing: '-0.01em',
      color: BRAND.stretchLimo,
    },
    userPreviewSecondaryIdentifier: {
      fontFamily: 'var(--font-body)',
      fontSize: '0.75rem',
      color: BRAND.secondaryText,
    },
    userButtonPopoverActions: {
      borderTop: `1px solid ${BRAND.hairline}`,
      padding: '0.35rem 0',
    },
    userButtonPopoverActionButton: {
      borderRadius: '0px',
      padding: '0.7rem 1.15rem',
      fontFamily: 'var(--font-body)',
      fontSize: '0.7rem',
      fontWeight: '500',
      letterSpacing: '0.12em',
      textTransform: 'uppercase',
      color: BRAND.stretchLimo,
      '&:hover': {
        backgroundColor: 'rgba(25, 24, 23, 0.04)',
        color: BRAND.scarletSmile,
      },
    },
    userButtonPopoverActionButtonIcon: {
      color: BRAND.secondaryText,
      width: '0.9rem',
      height: '0.9rem',
    },
    /* Nothing but the "Secured by" strip lives in this footer, so the whole row
       goes rather than leaving an empty bordered band. The sign-in card's
       footer also holds the sign-up action, so that one is thinned out in
       main.css instead of hidden here. */
    userButtonPopoverFooter: {
      display: 'none',
    },
  },
  variables: {
    colorPrimary: BRAND.scarletSmile,
    colorBackground: BRAND.cloudDancer,
    colorText: BRAND.stretchLimo,
    colorTextSecondary: BRAND.secondaryText,
    colorDanger: BRAND.scarletSmile,
    fontFamily: 'var(--font-inter), Inter, sans-serif',
    borderRadius: '0px',
  },
};

/**
 * Page links are plain <a> on purpose — the motion engine needs a full
 * document load (README, "Motion engine"), so next/link's client-side prefetch
 * does not apply. The browser's own Speculation Rules do the same job for full
 * loads: when a visitor rests on a link (~200ms hover, or pointer-down on
 * touch), the next document is fetched in the background, so the click lands
 * on HTML that is already there. Chromium-based browsers only; everywhere else
 * this is ignored and links behave exactly as before.
 *
 * Prefetch, never prerender: a prerendered page would run Lenis and GSAP while
 * hidden. Staff, account, auth and API paths are left out — no point warming
 * them, and sign-in flows should never be fetched speculatively.
 */
const SPECULATION_RULES = JSON.stringify({
  prefetch: [
    {
      where: {
        and: [
          { href_matches: '/*' },
          { not: { href_matches: '/admin*' } },
          { not: { href_matches: '/account*' } },
          { not: { href_matches: '/api/*' } },
          { not: { href_matches: '/auth/*' } },
          { not: { href_matches: '/sso-callback*' } },
          { not: { selector_matches: '[target=_blank], [download], [rel~=nofollow]' } },
        ],
      },
      eagerness: 'moderate',
    },
  ],
});

export default function RootLayout({ children }) {
  const clerkOrigin = clerkFrontendApiOrigin();

  return (
    <ClerkProvider appearance={clerkAppearance} afterSignOutUrl="/">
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

          <script
            type="speculationrules"
            dangerouslySetInnerHTML={{ __html: SPECULATION_RULES }}
          />
        </head>
        <body>{children}</body>
      </html>
    </ClerkProvider>
  );
}
