"use client";

import { useSyncExternalStore } from "react";
import { fullTimestamp, relativeTime } from "@/lib/time";

const subscribe = () => () => {};

/**
 * "3h", "2d", "14 Mar" — how long ago something was posted.
 *
 * The server never writes the relative form. Its clock is not the reader's: a
 * question card is prerendered, so an age worked out at build time would still
 * be on screen days later, and would disagree with what the browser works out
 * while hydrating. The markup carries the plain date, which is always true, and
 * the browser shortens it (and moves the tooltip into the reader's own time
 * zone) as soon as it takes over.
 */
export default function TimeAgo({ iso, className }: { iso: string; className?: string }) {
  const inBrowser = useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );

  return (
    <time
      dateTime={iso}
      // "14 Mar" in an Arabic post would be printed as "Mar 14".
      dir="ltr"
      title={inBrowser ? fullTimestamp(iso) : undefined}
      className={className}
    >
      {inBrowser ? relativeTime(iso) : iso.slice(0, 10)}
    </time>
  );
}
