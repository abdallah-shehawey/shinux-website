import { mayBeSignedIn } from "./supabase/lazy";

/**
 * Where a link really leads. Asking takes an account, and the server would send anyone
 * without one on to sign in: a second trip, for something the browser knows already.
 */
export function throughLogin(href: string): string {
  return href === "/ask" && !mayBeSignedIn() ? "/login?next=/ask" : href;
}

export function profileHandleFromPath(path: string): string | undefined {
  const segment = /^\/u\/([^/]+)\/?$/.exec(path)?.[1];
  if (!segment) return;
  try {
    return decodeURIComponent(segment);
  } catch {
    return;
  }
}

/** A signed-in reader's own profile URL may redirect to their private account. */
export function shouldReadOnOpen(path: string): boolean {
  return /^\/(?:me|admin|welcome)(?:\/|$)/.test(path) ||
    (profileHandleFromPath(path) !== undefined && mayBeSignedIn());
}
