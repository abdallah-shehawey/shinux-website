import "server-only";
import { unstable_cache } from "next/cache";

/**
 * unstable_cache for a read the page can live without — bylines, pinned order.
 *
 * `read` throws when it fails and the fallback is applied out here, which is
 * the whole point: returned from inside, "the database did not answer" would be
 * cached as the answer and stay up for an hour. Thrown, it is never stored, and
 * once there has been one good read a failed refresh keeps serving that.
 */
export function cachedRead<T>(
  read: () => Promise<T>,
  fallback: T,
  key: string[],
  options: { revalidate: number; tags: string[] },
): () => Promise<T> {
  const cached = unstable_cache(read, key, options);
  return () =>
    cached().catch((error) => {
      console.warn(`[${key.join("/")}] read failed, using the fallback:`, error);
      return fallback;
    });
}
