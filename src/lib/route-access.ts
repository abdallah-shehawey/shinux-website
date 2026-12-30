import { mayBeSignedIn } from "./supabase/lazy";

/**
 * Where a link really leads. Asking takes an account, and the server would send anyone
 * without one on to sign in: a second trip, for something the browser knows already.
 */
export function throughLogin(href: string): string {
  return href === "/ask" && !mayBeSignedIn() ? "/login?next=/ask" : href;
}

/** One person's own pages. They are read when they are opened, never ahead of it. */
export const isPrivate = (path: string) => /^\/(?:me|admin|welcome)(?:\/|$)/.test(path);
