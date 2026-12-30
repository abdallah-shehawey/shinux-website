"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

/** How old a discussion may be before it is asked for again. */
const FRESH_FOR_MS = 60_000;

/**
 * For a page people write on while others have it open. The router keeps a page it has
 * fetched for half an hour, which makes coming back to it instant; this has the server
 * look again behind it, and what was written since comes in by itself.
 */
export default function KeepFresh({ renderedAt }: { renderedAt: number }) {
  const router = useRouter();
  useEffect(() => {
    if (Date.now() - renderedAt > FRESH_FOR_MS) router.refresh();
    // On the way in only: a refresh hands down a new time.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return null;
}
