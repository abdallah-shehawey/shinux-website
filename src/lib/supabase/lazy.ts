/**
 * The Supabase client, downloaded the first time something needs it.
 *
 * It is the largest script on the site after React, and somebody reading an article
 * without an account needs none of it until they reach the comments. Everything on a
 * public page takes it from here; a page that is only for signed-in people can import
 * "./client" as it is.
 */
export const loadClient = () => import("./client").then(({ createClient }) => createClient());

/**
 * Whether this browser is signed in at all, from the cookie the client keeps its
 * session in (`sb-<project>-auth-token`, in numbered parts when it is long). Only
 * says whether the client is worth downloading: who the reader is, and whether the
 * session still counts, is the client's answer.
 */
export const mayBeSignedIn = () => /(?:^|;\s*)sb-[^=;]+-auth-token(?:\.\d+)?=/.test(document.cookie);
