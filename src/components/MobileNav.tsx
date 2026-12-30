"use client";

import { useId, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useDismissOnOutsideOrBack } from "@/hooks/useDismissOnOutsideOrBack";
import { currentSection, type NavLinkItem } from "@/lib/nav-links";
import { useSession } from "@/lib/use-session";
import { mayWarm } from "@/lib/warm";
import Link from "./Link";
import { useNavigationTarget } from "./NavigationPending";
import { useTabMark } from "./useTabMark";

function ChevronIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      className={className}
    >
      <polyline points="6 9 12 15 18 9" />
    </svg>
  );
}

const adminLink: NavLinkItem = { href: "/admin/questions", label: "Admin" };

// Header's primary nav is `hidden md:block`, so below 768px there's otherwise
// no way to reach Articles/Tutorials/Questions/About except the home page.
// Reuses the same link array as the desktop nav so the two never drift.
// The trigger shows the current section's name (not a generic hamburger) so
// where you are is visible at a glance; tapping it opens the rest.
//
// A disclosure, not an ARIA menu: these are ordinary links, read and tabbed
// through as links, and role="menu" would promise arrow keys nobody wired up.
export default function MobileNav({ links }: { links: readonly NavLinkItem[] }) {
  const pathname = usePathname();
  const router = useRouter();
  const rootRef = useRef<HTMLDivElement>(null);
  const panelId = useId();
  const isAdmin = useSession()?.isAdmin ?? false;

  // The trigger names the section being opened the moment its skeleton goes
  // up, rather than lagging a round trip behind on the section just left.
  const target = useNavigationTarget();
  const inAdmin = target.startsWith("/admin");
  const current = inAdmin ? adminLink : links.find((l) => currentSection(l.href, target));

  // Tapping a row closes the menu straight away, and the trigger names the new
  // section in the same frame.
  //
  // Open state is derived rather than set from an effect: the menu is open
  // only while we are still on the page it was opened from, so arriving
  // anywhere else closes it in the same render that swaps the page in — which
  // also covers back/forward navigation.
  const [openedFrom, setOpenedFrom] = useState<string | null>(null);
  const open = openedFrom === pathname;

  const { strip, mark } = useTabMark(`${target} ${isAdmin}`);

  const dismiss = useDismissOnOutsideOrBack(open, () => setOpenedFrom(null), rootRef);

  return (
    <div ref={rootRef} className="relative md:hidden">
      <button
        type="button"
        aria-label={`Sections, currently ${current?.label ?? "none"}`}
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => {
          setOpenedFrom(open ? null : pathname);
          // One of these is about to be tapped, and a finger gives no warning of which.
          if (!open && mayWarm()) links.forEach((l) => router.prefetch(l.href));
        }}
        className="nav-trigger icon-btn text-sm font-semibold"
      >
        {current?.label ?? "Menu"}
        <ChevronIcon
          className={`h-4 w-4 text-accent transition-transform duration-300 ${open ? "rotate-180" : ""}`}
        />
      </button>

      <nav
        id={panelId}
        aria-label="Main"
        data-open={open}
        className="panel absolute end-0 top-full z-30 mt-2 min-w-[11rem] p-1.5"
      >
        <div ref={strip} className="tabs flex flex-col gap-0.5">
          <span ref={mark} aria-hidden className="tab-mark" />
          {[...links, ...(isAdmin ? [adminLink] : [])].map((l) => (
            <Link
              key={l.href}
              href={l.href}
              scroll={false}
              aria-current={l === adminLink && inAdmin ? "true" : currentSection(l.href, target)}
              onClick={dismiss}
              className="tab flex items-center px-3.5 py-2.5 text-[0.95rem] font-semibold"
            >
              {l.label}
            </Link>
          ))}
        </div>
      </nav>
    </div>
  );
}
