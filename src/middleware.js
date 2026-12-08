import { clerkMiddleware } from '@clerk/nextjs/server';

/* Middleware only attaches the Clerk session. Access is checked where the data
   is read — requireUser() in /account, requireAdmin() in the /admin layout and
   in every /api/admin handler — as Clerk now recommends instead of path
   matching (createRouteMatcher is deprecated). */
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
