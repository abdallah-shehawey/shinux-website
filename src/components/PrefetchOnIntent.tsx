"use client";

import { useEffect, useRef } from "react";
import { usePathname, useRouter } from "next/navigation";
import { shouldReadOnOpen, throughLogin } from "@/lib/route-access";
import { mayWarm, whenIdle } from "@/lib/warm";

/**
 * How long a pointer has to rest on a link before we believe it. A mouse
 * crossing a grid of cards on its way somewhere else passes over each one in
 * well under this; someone reading a card's title is already past it.
 */
const DWELL_MS = 60;
/** A finger on a tab is a tap; on a card it can be the start of a scroll. */
const TOUCH_DWELL_MS = 80;

/**
 * Warms the route behind a link as soon as the reader shows they want it —
 * hovering it, touching it, or tabbing to it — but not before.
 *
 * No link on the site is prefetched for being on screen (see Link): a page full
 * of links would download every page behind them, and the page the reader
 * actually asked for would queue behind that. But `prefetch={false}` means no
 * prefetch at all, hover included, so on its own **every** click would be a full
 * cold round trip.
 *
 * Intent is the middle ground: one route, only once the reader has singled it
 * out, so a click has a head start and often lands on a warm cache.
 * Delegated from the document rather than wired into Link, so that one listener
 * covers all of them.
 *
 * The page that was just left is warmed as well. The router only keeps a page it
 * prefetched, not one it navigated to, so without this going back to the tab you came
 * from would ask the server for it again, every time.
 */
export default function PrefetchOnIntent() {
  const router = useRouter();
  const pathname = usePathname();

  const left = useRef(pathname);
  useEffect(() => {
    const from = left.current;
    left.current = pathname;
    if (from === pathname || shouldReadOnOpen(from) || !mayWarm()) return;
    return whenIdle(() => router.prefetch(from));
  }, [pathname, router]);

  useEffect(() => {
    if (!mayWarm()) return;

    let timer: number | null = null;
    const cancel = () => {
      if (timer !== null) {
        clearTimeout(timer);
        timer = null;
      }
    };

    /** The link this event points at, or null if it isn't worth warming. */
    const linkFor = (target: EventTarget | null): HTMLAnchorElement | null => {
      const anchor = target instanceof Element ? target.closest("a") : null;
      if (!anchor || anchor.target || anchor.hasAttribute("download")) return null;
      // Covers hrefless anchors, mailto:, and everything off-site at once.
      if (anchor.origin !== window.location.origin) return null;
      if (shouldReadOnOpen(anchor.pathname)) return null;
      // An in-page fragment, or a query the page handles for itself.
      return anchor.pathname === window.location.pathname ? null : anchor;
    };

    // The router keeps what it has: asking again for a warm page costs nothing. "full",
    // because a page the server puts together for each visitor (a question) is otherwise
    // left out, and it is the slowest one to open.
    const warm = (link: HTMLAnchorElement) =>
      router.prefetch(throughLogin(link.pathname + link.search), { kind: "full" });
    const warmAfter = (link: HTMLAnchorElement, ms: number) => {
      cancel();
      if (link.matches(".tab")) warm(link);
      else timer = window.setTimeout(() => warm(link), ms);
    };

    const onHover = (event: PointerEvent) => {
      // Touch reaches us through touchstart below, where a tap and a scroll can
      // still be told apart; a synthesised hover cannot.
      if (event.pointerType === "touch") return;
      const link = linkFor(event.target);
      if (link) warmAfter(link, DWELL_MS);
      else cancel();
    };

    // The button is down: a tenth of a second before the click it ends in.
    const onPress = (event: PointerEvent) => {
      if (event.pointerType === "touch" || event.button !== 0) return;
      const link = linkFor(event.target);
      if (link) warm(link);
    };

    const onTouchStart = (event: TouchEvent) => {
      const link = linkFor(event.target);
      if (link) warmAfter(link, TOUCH_DWELL_MS);
      else cancel();
    };

    // Tabbing through gets the same treatment, without the dwell: keyboard
    // focus is deliberate by definition.
    const onFocus = (event: FocusEvent) => {
      const link = linkFor(event.target);
      if (link) warm(link);
    };

    document.addEventListener("pointerover", onHover, { passive: true });
    document.addEventListener("pointerout", cancel, { passive: true });
    document.addEventListener("pointerdown", onPress, { passive: true });
    document.addEventListener("touchstart", onTouchStart, { passive: true });
    document.addEventListener("touchmove", cancel, { passive: true });
    document.addEventListener("focusin", onFocus, { passive: true });

    return () => {
      document.removeEventListener("pointerover", onHover);
      document.removeEventListener("pointerout", cancel);
      document.removeEventListener("pointerdown", onPress);
      document.removeEventListener("touchstart", onTouchStart);
      document.removeEventListener("touchmove", cancel);
      document.removeEventListener("focusin", onFocus);
      cancel();
    };
  }, [router]);

  return null;
}
