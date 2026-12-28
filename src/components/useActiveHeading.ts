"use client";

import { useEffect, useState } from "react";

/** Just under the sticky chrome (see --reader-top), plus the gap a heading is
 *  given when it is jumped to — so the heading that was clicked is the one that
 *  lights up. */
const READING_LINE = 128;

/**
 * The section being read: the last heading to have gone past the top of the
 * page. Used by both the desktop table of contents and the phone's "On this
 * page" button, so the two agree on what "current" means.
 *
 * Measured on scroll instead of by an IntersectionObserver. An observer only
 * speaks when a heading comes into view, so scrolling back UP into a long
 * section — whose heading is still far above — left the next section lit.
 */
export function useActiveHeading(items: { id: string }[]) {
  const [activeId, setActiveId] = useState(items[0]?.id ?? "");

  useEffect(() => {
    const headings = items
      .map((item) => document.getElementById(item.id))
      .filter((el): el is HTMLElement => el !== null);
    if (headings.length === 0) return;

    let frame = 0;
    const measure = () => {
      frame = 0;
      let current = headings[0];
      for (const heading of headings) {
        if (heading.getBoundingClientRect().top > READING_LINE) break;
        current = heading;
      }
      setActiveId(current.id);
    };
    const schedule = () => {
      if (frame === 0) frame = requestAnimationFrame(measure);
    };

    schedule();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      cancelAnimationFrame(frame);
    };
  }, [items]);

  return activeId;
}
