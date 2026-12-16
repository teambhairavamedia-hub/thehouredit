import { clerkMiddleware } from '@clerk/nextjs/server';

/* Middleware stays bare as Clerk v7 recommends: it attaches the Clerk session
   (and Clerk's own request URL header) to every request. Authorization is
   enforced where data is read and mutated — in the /admin layout, every /admin
   page, /account, and every /api/admin handler. */
export default clerkMiddleware();

export const config = {
  matcher: [
    /*
     * Match all request paths except static files and _next internals
     */
    '/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)',
    '/(api|trpc)(.*)',
  ],
};
