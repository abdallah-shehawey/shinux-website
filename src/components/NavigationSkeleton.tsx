"use client";

import { useLayoutEffect, useRef, useState, type ReactElement } from "react";
import { usePathname } from "next/navigation";
import { prefersReducedMotion } from "@/lib/motion";
import {
  LOADING_SCREEN_AFTER_MS,
  sharesFrame,
  useLoadingScreen,
  useNavigationTarget,
} from "./NavigationPending";

const EASE = "cubic-bezier(0.22, 0.61, 0.36, 1)";

/** How a page comes in. The same every time, the first visit or the tenth, and on Back. */
const RISE: Keyframe[] = [
  { opacity: 0, transform: "translateY(14px)" },
  { opacity: 1, transform: "none" },
];
const RISE_MS = 360;

/** When the page being left starts to go, if the next one is still not here. */
const LEAVE_AFTER_MS = 130;
const COVER_MS = 160;
const DISSOLVE_MS = 260;

/**
 * Everything between a click and the page it opens, as one movement.
 *
 * Usually the page is here in a moment, or was here before, and rises into its place. When
 * it takes longer, the old page fades out, the loading screen of the new one fades in, and
 * when the page itself arrives the two dissolve into each other: the title and whatever
 * else they have in common does not flicker, and the bars turn into words. That is why the
 * loading screen stays for a moment after it is no longer needed, on top of the finished
 * page.
 *
 * Only opacity and transform are animated, so all of it runs outside the main thread,
 * which is busy building the page just then.
 */
export default function NavigationSkeleton({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const target = useNavigationTarget();
  const screen = useLoadingScreen();

  const root = useRef<HTMLDivElement>(null);
  const page = useRef<HTMLDivElement>(null);
  const cover = useRef<HTMLDivElement>(null);

  // Worked out while rendering, not after it: the frame that shows the new page has to
  // show the loading screen over it too.
  const [state, setState] = useState<{
    pathname: string;
    from: string;
    /** Pages opened since the first, which came with the document and is on screen. */
    opened: number;
    screen: ReactElement | null;
    /** The loading screen the new page is dissolving out of. */
    leaving: ReactElement | null;
  }>({ pathname, from: pathname, opened: 0, screen: null, leaving: null });
  if (state.pathname !== pathname) {
    setState({
      pathname,
      from: state.pathname,
      opened: state.opened + 1,
      screen,
      leaving: state.screen,
    });
  } else if (state.screen !== screen) {
    setState({ ...state, screen, leaving: null });
  }
  const { from, opened, leaving } = state;

  /** What moves: the whole page, or only its middle where the rest stays as it is. */
  const moving = (a: string, b: string): Element[] => {
    if (!sharesFrame(a, b)) return page.current ? [page.current] : [];
    return [...(page.current?.querySelectorAll("[data-page-middle]") ?? [])];
  };

  // The page being left goes, unless the next one makes it first.
  const waiting = target !== pathname && screen === null;
  useLayoutEffect(() => {
    if (!waiting || prefersReducedMotion()) return;
    const keepsFrame = sharesFrame(pathname, target);
    const fades = moving(pathname, target).map((el) =>
      el.animate([{ opacity: 1 }, { opacity: keepsFrame ? 0.3 : 0 }], {
        delay: LEAVE_AFTER_MS,
        duration: LOADING_SCREEN_AFTER_MS - LEAVE_AFTER_MS,
        easing: "ease-in",
        fill: "forwards",
      }),
    );
    return () => fades.forEach((fade) => fade.cancel());
    // Another tab pressed on the way does not start it over.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [waiting]);

  const covered = screen !== null;
  useLayoutEffect(() => {
    if (!covered) return;
    document.documentElement.dataset.moved = "";
    cover.current?.style.removeProperty("top");
    if (prefersReducedMotion()) return;
    const fade = cover.current?.animate([{ opacity: 0 }, { opacity: 1 }], {
      duration: COVER_MS,
      easing: "ease-out",
    });
    return () => fade?.cancel();
  }, [covered]);

  useLayoutEffect(() => {
    if (opened === 0) return;
    // What only belongs to arriving on the site (the home page's entrance) is over.
    document.documentElement.dataset.moved = "";

    const over = cover.current;
    const dissolving = over !== null && page.current !== null && !prefersReducedMotion();
    if (!dissolving) {
      if (over !== null) setState((s) => ({ ...s, leaving: null }));
      else if (!prefersReducedMotion()) {
        const rises = moving(from, pathname).map((el) =>
          el.animate(RISE, { duration: RISE_MS, easing: EASE }),
        );
        return () => rises.forEach((rise) => rise.cancel());
      }
      return;
    }

    // The page may open further down, where the reader left it (ScrollMemory). What it
    // comes out of was at the top of the window, and stays there.
    const frame = requestAnimationFrame(() => {
      over.style.top = `${window.scrollY}px`;
    });
    const options: KeyframeAnimationOptions = { duration: DISSOLVE_MS, easing: EASE, fill: "both" };
    const appear = page.current!.animate([{ opacity: 0 }, { opacity: 1 }], options);
    const leave = over.animate([{ opacity: 1 }, { opacity: 0 }], options);
    leave.onfinish = () => {
      appear.cancel();
      setState((s) => ({ ...s, leaving: null }));
    };
    return () => {
      cancelAnimationFrame(frame);
      appear.cancel();
      leave.cancel();
    };
    // Once for every page that opens, from where it was opened.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [opened]);

  const shown = screen ?? leaving;
  return (
    <div ref={root} className="page-frame" data-dissolving={leaving !== null || undefined}>
      <div ref={page} hidden={covered}>
        {children}
      </div>
      {shown && (
        <div ref={cover} aria-hidden inert className="page-cover">
          {shown}
        </div>
      )}
    </div>
  );
}
