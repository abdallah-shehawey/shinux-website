"use client";

import { usePathname, useRouter } from "next/navigation";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  useTransition,
  type ReactElement,
} from "react";

import type { PagePreview } from "@/lib/page-preview";
import { throughLogin } from "@/lib/route-access";
import { getScroll, resumeTracking, samePath, suppressTracking } from "@/lib/scroll-memory";
import { whenIdle } from "@/lib/warm";

/**
 * How long a page may take before its loading screen comes up.
 *
 * The click is answered at once either way: the tab lights up and a line runs along the
 * header (useNavigationTarget, NavProgress). A loading screen on top of that is only
 * worth it for a wait. Shown for less than that, it is one more thing that changes on
 * the way, and the page seems to stutter in.
 */
export const LOADING_SCREEN_AFTER_MS = 280;

export type NavigateOptions = {
  replace?: boolean;
  scroll?: boolean;
  /** What is known of the page already, for its loading screen. */
  page?: PagePreview;
};

type Destination = { path: string; page: PagePreview };

type Pending = {
  /** Where the visitor is on the way to, from the click on. */
  target: string | null;
  /** The loading screen of that page, once it has taken long enough to need one. */
  screen: ReactElement | null;
};

const PendingContext = createContext<Pending>({ target: null, screen: null });
const NavigateContext = createContext<(href: string, options?: NavigateOptions) => void>(() => {});

/** Opens a page of the site. Every Link goes through here. */
export function useNavigate() {
  return useContext(NavigateContext);
}

/** The loading screen that is up, or null if there is none. */
export function useLoadingScreen(): ReactElement | null {
  return useContext(PendingContext).screen;
}

/** Whether a page is on its way, from the click until it is on screen. */
export function useIsNavigating(): boolean {
  return useContext(PendingContext).target !== null;
}

/**
 * The path the whole UI should present as current — the destination of an
 * in-flight navigation if there is one, otherwise where we actually are.
 *
 * The nav bars highlight this rather than the committed pathname so the tab
 * you clicked answers in the frame of the click, whatever its page then takes.
 */
export function useNavigationTarget(): string {
  const pathname = usePathname();
  return useContext(PendingContext).target ?? pathname;
}

/**
 * Whether going from one page to the other only changes the text in the middle: two
 * lessons of the same track, with the same list of lessons beside them.
 */
export function sharesFrame(from: string, to: string): boolean {
  const track = /^\/tutorials\/[^/]+\/(?=[^/]+$)/;
  const here = track.exec(from)?.[0];
  return here !== undefined && here === track.exec(to)?.[0];
}

/**
 * Opens the site's pages, and knows when one is on its way.
 *
 * The App Router does not show that gap on its own: when a route isn't in the client
 * cache it awaits the server's response before it touches the UI, and the visitor gets
 * a dead page. So the links hand their navigation to `navigate` here, and what is on
 * screen meanwhile is decided without the server (see NavigationSkeleton).
 *
 * The navigation runs inside this component's own transition, which makes React the one
 * that says when it is over. That matters because a navigation does not have to end
 * where it was going: another tab pressed before the first has opened, the tab you are
 * still on, Back, a menu that closes through the history. This used to be guessed from
 * the click and the pathname, and every one of those left the skeleton of a page that
 * was never going to come on screen, for ten seconds, over a page that was fine.
 */
export default function NavigationPendingProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const [isPending, startTransition] = useTransition();
  const [destination, setDestination] = useState<Destination | null>(null);

  const going =
    isPending && destination !== null && !samePath(destination.path, pathname) ? destination : null;

  const navigate = useCallback(
    (to: string, { replace = false, scroll = true, page = {} }: NavigateOptions = {}) => {
      const href = throughLogin(to);
      // Not part of the transition: the tab lights up now, the page when it is here.
      setDestination({ path: new URL(href, window.location.href).pathname, page });
      startTransition(() => {
        // An open menu holds a history entry of its own, for the Back button to close
        // (useDismissOnOutsideOrBack). The page takes that entry over; pushed after it,
        // Back would first have to go through a second copy of the page it left.
        const spare = window.history.state?.dismissable === true;
        if (replace || spare) router.replace(href, { scroll });
        else router.push(href, { scroll });
      });
    },
    [router],
  );

  // The loading screens are a script of their own, and wait for the page to settle.
  const [screens, setScreens] = useState<typeof import("./skeletons") | null>(null);
  useEffect(
    () =>
      whenIdle(() => {
        import("./skeletons").then(setScreens, () => {});
      }),
    [],
  );

  // Once the wait is long enough to show. It stays shown when the visitor changes to
  // another tab meanwhile, rather than going back to the old page for a moment.
  const waiting = going !== null;
  const [slow, setSlow] = useState(false);
  useEffect(() => {
    if (!waiting) return;
    const timer = window.setTimeout(() => setSlow(true), LOADING_SCREEN_AFTER_MS);
    return () => {
      clearTimeout(timer);
      setSlow(false);
    };
  }, [waiting]);

  const screen = useMemo(
    () =>
      slow && going !== null && !sharesFrame(pathname, going.path)
        ? (screens?.loadingScreen(going.path, going.page) ?? null)
        : null,
    [slow, going, screens, pathname],
  );

  const currentPath = useRef(pathname);
  useLayoutEffect(() => {
    currentPath.current = pathname;
  }, [pathname]);

  const covered = screen !== null;
  const coveredPath = useRef<string | null>(null);
  useLayoutEffect(() => {
    if (covered) {
      // Come up in the middle of a scroll, it would show its own middle, as if the old
      // page had jumped. ScrollMemory must not see this: it would take the 0 for the
      // place the reader left the old page at, and Back would open it at the top.
      coveredPath.current = currentPath.current;
      suppressTracking();
      window.scrollTo(0, 0);
      return;
    }
    const from = coveredPath.current;
    coveredPath.current = null;
    // It opened: ScrollMemory puts the new page where it belongs.
    if (from === null || currentPath.current !== from) return;
    // It did not, and the page underneath is back. So is the reader's place in it.
    window.scrollTo(0, getScroll(from) ?? 0);
    resumeTracking();
  }, [covered]);

  const target = going?.path ?? null;
  const pending = useMemo(() => ({ target, screen }), [target, screen]);
  return (
    <NavigateContext.Provider value={navigate}>
      <PendingContext.Provider value={pending}>{children}</PendingContext.Provider>
    </NavigateContext.Provider>
  );
}
