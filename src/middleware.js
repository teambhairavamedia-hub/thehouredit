import { clerkMiddleware } from '@clerk/nextjs/server';

/* Middleware stays bare as Clerk v7 recommends: it attaches the Clerk session
   (and Clerk's own request URL header) to requests that read it. Authorization
   is enforced where data is read and mutated — in the /admin layout, every
   /admin page, /account, and every /api/admin handler. */
export default clerkMiddleware();

/* Public marketing pages never read the session on the server, so they skip
   the middleware: a signed-in visitor whose short-lived session token has
   expired would otherwise be bounced through Clerk's handshake redirect before
   the page — on the header's Book button, the calendar — even starts loading.
   The browser's Clerk.js still shows the signed-in nav on those pages.

   Skipped: /, /whats-happening, /host, /about, /contact, /faqs, /privacy,
   /terms, /refund-policy.

   A denylist, not an allowlist: a new page gets the middleware by default, so
   a page that starts calling auth() can never silently lose it. Everything
   that reads auth — /account, /admin, /booking, /events/*, /auth/*,
   /sso-callback, every API route — stays matched. If a skipped page ever
   needs the session on the server, take it out of the pattern below. */
export const config = {
  matcher: [
    /*
     * Every path except: the homepage (the pattern needs at least one
     * character after "/"), the public pages above, _next internals and static
     * files. Must stay a plain string literal — Next.js reads it at build time.
     */
    '/((?!_next|(?:whats-happening|host|about|contact|faqs|privacy|terms|refund-policy)(?:/|$)|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).+)',
    '/(api|trpc)(.*)',
  ],
};
