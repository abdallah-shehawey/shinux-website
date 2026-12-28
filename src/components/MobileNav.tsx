"use client";

import { useId, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { useDismissOnOutsideOrBack } from "@/hooks/useDismissOnOutsideOrBack";
import { currentSection, type NavLinkItem } from "@/lib/nav-links";
import { useSession } from "@/lib/use-session";
import { useNavigationTarget } from "./NavigationPending";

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

// Header's primary nav is `hidden sm:flex`, so below 640px there's otherwise
// no way to reach Articles/Tutorials/Questions/About except the home page.
// Reuses the same link array as the desktop nav so the two never drift.
// The trigger shows the current section's name (not a generic hamburger) so
// where you are is visible at a glance; tapping it opens the rest.
//
// A disclosure, not an ARIA menu: these are ordinary links, read and tabbed
// through as links, and role="menu" would promise arrow keys nobody wired up.
export default function MobileNav({ links }: { links: readonly NavLinkItem[] }) {
  const pathname = usePathname();
  const rootRef = useRef<HTMLDivElement>(null);
  const panelId = useId();
  const isAdmin = useSession()?.isAdmin ?? false;

  // The trigger names the section being opened the moment its skeleton goes
  // up, rather than lagging a round trip behind on the section just left.
  const target = useNavigationTarget();
  const inAdmin = target.startsWith("/admin");
  const current = inAdmin ? adminLink : links.find((l) => currentSection(l.href, target));

  // Tapping a row closes the menu straight away — with every tab prefetched
  // the new page (or its skeleton) is already on screen by then, so the menu
  // snapping shut IS the acknowledgement.
  //
  // Open state is derived rather than set from an effect: the menu is open
  // only while we are still on the page it was opened from, so arriving
  // anywhere else closes it in the same render that swaps the page in — which
  // also covers back/forward navigation.
  const [openedFrom, setOpenedFrom] = useState<string | null>(null);
  const open = openedFrom === pathname;

  const dismiss = useDismissOnOutsideOrBack(open, () => setOpenedFrom(null), rootRef);

  return (
    <div ref={rootRef} className="relative sm:hidden">
      <button
        type="button"
        aria-label={`Sections, currently ${current?.label ?? "none"}`}
        aria-expanded={open}
        aria-controls={open ? panelId : undefined}
        onClick={() => setOpenedFrom((v) => (v === pathname ? null : pathname))}
        className="inline-flex h-10 min-w-[7.5rem] items-center justify-between gap-1.5 rounded-lg border border-border px-3 text-sm font-medium text-fg active:scale-95"
      >
        {current?.label ?? "Menu"}
        <ChevronIcon
          className={`h-4 w-4 text-muted transition-transform ${open ? "rotate-180" : ""}`}
        />
      </button>

      {open && (
        <nav
          id={panelId}
          aria-label="Main"
          className="dropdown-panel absolute start-0 top-full z-30 mt-2 min-w-[7.5rem] rounded-lg border border-border bg-card p-1.5 shadow-lg"
        >
          {[...links, ...(isAdmin ? [adminLink] : [])].map((l) => (
            <Link
              key={l.href}
              href={l.href}
              prefetch={true}
              scroll={false}
              aria-current={l === adminLink && inAdmin ? "true" : currentSection(l.href, target)}
              onClick={dismiss}
              className={`flex items-center justify-between rounded-md px-3 py-2.5 text-sm transition-colors active:scale-[0.98] ${
                l.href === current?.href
                  ? "bg-accent/10 font-semibold text-accent"
                  : "text-muted hover:bg-accent/10 hover:text-accent"
              }`}
            >
              {l.label}
            </Link>
          ))}
        </nav>
      )}
    </div>
  );
}
