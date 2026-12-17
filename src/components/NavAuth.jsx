'use client';

import { useEffect, useState } from 'react';
import { useAuth, useClerk, useUser, UserButton } from '@clerk/nextjs';
import { sanitizeInternalPath } from '@/lib/auth-helpers';
import { ROUTES } from '@/lib/routes';

const AVATAR_CACHE_KEY = 'the-hour-edit:nav-avatar';
const AUTH_RESUME_KEY = 'the-hour-edit:auth-resume-once';
const AUTH_RESUME_COOLDOWN_MS = 10_000;

function shouldResumeDestination(destination) {
  try {
    const raw = window.sessionStorage.getItem(AUTH_RESUME_KEY);
    if (raw) {
      const prev = JSON.parse(raw);
      if (
        prev &&
        prev.destination === destination &&
        typeof prev.at === 'number' &&
        Date.now() - prev.at < AUTH_RESUME_COOLDOWN_MS
      ) {
        return false;
      }
    }
    window.sessionStorage.setItem(
      AUTH_RESUME_KEY,
      JSON.stringify({ destination, at: Date.now() }),
    );
    return true;
  } catch {
    return false;
  }
}

/**
 * Clerk's "user authenticated at" cookie: "0" when signed out, a timestamp
 * otherwise. Clerk's own middleware treats it as the signed-in signal, and it is
 * readable from JS — which matters here because it is already in the document
 * before Clerk.js has finished loading. Production instances may suffix the
 * name, so match on the prefix.
 */
function readClientUat() {
  if (typeof document === 'undefined') return null;
  const match = document.cookie.match(/(?:^|;\s*)__client_uat[^=]*=([^;]*)/);
  if (!match) return null;
  return decodeURIComponent(match[1]) !== '0';
}

function readCachedAvatar() {
  try {
    return window.localStorage.getItem(AVATAR_CACHE_KEY);
  } catch {
    return null;
  }
}

function writeCachedAvatar(url) {
  try {
    if (url) window.localStorage.setItem(AVATAR_CACHE_KEY, url);
    else window.localStorage.removeItem(AVATAR_CACHE_KEY);
  } catch {
    /* private mode / storage disabled — the cache is an optimisation, not a
       dependency, so losing it is fine */
  }
}

/**
 * The right-hand side of the nav: auth state + the Book CTA.
 *
 * Every link on this site is a plain <a>, so each navigation is a full document
 * load and Clerk.js boots from scratch (see README — the motion engine needs
 * that lifecycle). Until it finishes, React genuinely does not know who you are,
 * which is what made the avatar blank out on every page change.
 *
 * Two things the document already carries let us paint the right answer
 * immediately instead of waiting on that round trip:
 *
 *   - the __client_uat cookie, which says whether a session exists
 *   - the last avatar URL, cached in localStorage
 *
 * So a signed-in visitor gets their photo straight away and it is swapped for
 * the real <UserButton> once Clerk is ready — same 28px circle, same image, so
 * the handover is invisible. A signed-out visitor gets "Log in" with no wait at
 * all. Only a visitor we know nothing about sees the neutral placeholder.
 *
 * Also note `treatPendingAsSignedOut: false`: it defaults to true in Clerk v7,
 * so a session in the pending state reports isSignedIn: false even though the
 * person is authenticated — which showed a signed-in member the "Log in" button.
 */
export default function NavAuth({ showBookCta = true }) {
  const { isSignedIn, isLoaded, sessionStatus } = useAuth({ treatPendingAsSignedOut: false });
  const { user } = useUser();
  const { openSignIn, redirectToTasks } = useClerk();
  const isPendingSession = sessionStatus === 'pending';

  /* Starts null so the first client render matches the prerendered HTML, then
     resolves during the same tick — far sooner than Clerk can answer. */
  const [hint, setHint] = useState({ signedIn: null, avatar: null });

  useEffect(() => {
    setHint({ signedIn: readClientUat(), avatar: readCachedAvatar() });
  }, []);

  /* Keep the cache honest: store the photo once Clerk confirms who this is, and
     drop it the moment it confirms nobody is signed in, so a stale avatar can't
     outlive a sign-out. */
  useEffect(() => {
    if (!isLoaded) return;
    if (isSignedIn) {
      if (user?.imageUrl) writeCachedAvatar(user.imageUrl);
    } else {
      writeCachedAvatar(null);
    }
  }, [isLoaded, isSignedIn, user?.imageUrl]);

  const signIn = () =>
    openSignIn({
      fallbackRedirectUrl: '/auth/after-sign-in',
      signUpFallbackRedirectUrl: '/auth/after-sign-in',
    });

  /* Clerk's sign-in URL is configured as `/?auth=true`, so a visitor bounced off
     a protected route lands back here with that flag (or `auth=true/tasks` when
     Clerk's own redirectToTasks appends `/tasks`), plus `?redirect_url=…` naming
     where they were headed. Open the modal or redirect to pending Clerk session
     tasks, send them onward afterwards, and strip auth params so a back-nav
     doesn't re-open it. */
  useEffect(() => {
    if (!isLoaded) return;

    const params = new URLSearchParams(window.location.search);
    const authParam = params.get('auth');
    const isAuthRedirect = authParam === 'true' || authParam === 'true/tasks';
    if (!isAuthRedirect) return;

    const requested = params.get('redirect_url');
    const safeRequested = sanitizeInternalPath(requested, window.location.origin);
    const destination = safeRequested || '/auth/after-sign-in';

    params.delete('auth');
    params.delete('redirect_url');
    params.delete('session_task');
    const query = params.toString();
    window.history.replaceState(
      null,
      '',
      window.location.pathname + (query ? `?${query}` : '') + window.location.hash,
    );

    if (isPendingSession) {
      if (typeof redirectToTasks === 'function') {
        redirectToTasks({ redirectUrl: destination });
      } else {
        openSignIn({
          fallbackRedirectUrl: destination,
          signUpFallbackRedirectUrl: destination,
        });
      }
      return;
    }

    if (isSignedIn) {
      /* If the server bounced an expired JWT to `/?auth=true&redirect_url=...`
         and Clerk.js just refreshed the session on load, continue onward once
         (guarded against redirect loops if the server still rejects it). */
      if (safeRequested && safeRequested !== '/' && shouldResumeDestination(safeRequested)) {
        window.location.assign(safeRequested);
      }
      return;
    }

    openSignIn({
      fallbackRedirectUrl: destination,
      signUpFallbackRedirectUrl: destination,
    });
  }, [isLoaded, isSignedIn, isPendingSession, openSignIn, redirectToTasks]);

  const logIn = (
    <button type="button" className="nav-link nav-auth-link" onClick={signIn}>
      Log in
    </button>
  );

  function authSlot() {
    if (isLoaded) {
      return isSignedIn ? (
        <UserButton
          userProfileMode="navigation"
          userProfileUrl="/account"
        />
      ) : (
        logIn
      );
    }

    /* Clerk still booting — go on what the document already told us */
    if (hint.signedIn === false) return logIn;

    if (hint.signedIn && hint.avatar) {
      return (
        <img
          src={hint.avatar}
          alt=""
          className="nav-auth-avatar"
          aria-hidden="true"
          decoding="async"
        />
      );
    }

    return <span className="nav-auth-placeholder" aria-hidden="true" />;
  }

  return (
    <>
      {authSlot()}

      {showBookCta ? (
        /* Book opens Our Calendar, where each listing is booked. Hiring the
           whole space still goes through /booking — Host With Us, the footer's
           "Plan Your Experience" and Contact all link there. */
        <a href={ROUTES.calendar} className="btn btn-primary">Book</a>
      ) : null}
    </>
  );
}
