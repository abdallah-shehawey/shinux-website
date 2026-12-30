"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { prefersReducedMotion } from "@/lib/motion";
import { useLoadingScreen } from "./NavigationPending";

/** Returned to a place further down, the page has its cards there already. */
const SETTLED_AFTER_MS = 350;
/** The last card of a long row does not wait for all the ones before it. */
const LONGEST_WAIT = 5;

/**
 * Whatever is inside a `.reveal` and still below the screen comes up as it is reached,
 * one after another (see [data-reveal] in globals.css).
 *
 * The hiding is done here and nowhere else, so where this does not run nothing is ever
 * hidden. What is on the screen already is left alone: hidden now and shown a frame
 * later it would be a flash. The mark is an attribute and not a class because React
 * owns the cards' className.
 */
export default function ScrollReveal() {
  const pathname = usePathname();
  const waiting = useLoadingScreen() !== null;

  useEffect(() => {
    if (waiting || prefersReducedMotion()) return;

    const fold = window.innerHeight;
    const items = [...document.querySelectorAll<HTMLElement>("main .reveal > *")].filter(
      (el) => !el.dataset.reveal && el.getBoundingClientRect().top >= fold,
    );
    if (items.length === 0) return;

    const start = performance.now();
    const seen = new IntersectionObserver(
      (entries) => {
        let shown = 0;
        for (const entry of entries) {
          const el = entry.target as HTMLElement;
          const passed = !entry.isIntersecting && entry.boundingClientRect.bottom <= 0;
          if (!entry.isIntersecting && !passed) continue;
          seen.unobserve(el);
          if (passed || performance.now() - start < SETTLED_AFTER_MS) {
            el.dataset.reveal = "still";
            continue;
          }
          el.style.setProperty("--reveal-i", String(Math.min(shown++, LONGEST_WAIT)));
          el.dataset.reveal = "in";
        }
      },
      { rootMargin: "0px 0px -5% 0px", threshold: 0.05 },
    );
    // Reached with the Tab key before the scroll got there.
    const onFocus = (event: FocusEvent) => {
      const el = (event.target as Element).closest<HTMLElement>('[data-reveal="wait"]');
      if (el) el.dataset.reveal = "still";
    };

    for (const el of items) {
      el.dataset.reveal = "wait";
      seen.observe(el);
    }
    document.addEventListener("focusin", onFocus);
    return () => {
      seen.disconnect();
      document.removeEventListener("focusin", onFocus);
      for (const el of items) if (el.dataset.reveal === "wait") delete el.dataset.reveal;
    };
  }, [pathname, waiting]);

  return null;
}
