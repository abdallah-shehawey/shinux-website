"use client";

import Link from "./Link";
import { useNavigationTarget } from "./NavigationPending";
import { useTabMark } from "./useTabMark";

/**
 * The admin area's own tab bar.
 *
 * It is rendered by each admin page AND by its loading screen, rather than hoisted into
 * an `admin/layout.tsx`. A layout would be the obvious home for it, but NavigationSkeleton
 * swaps the entire page area for the loading screen: a layout's tabs would blink out for
 * the length of every admin-to-admin hop and come back. Living inside the loading screens
 * too, they stay where they are, and the tab being opened is already lit
 * (useNavigationTarget) before its page lands.
 */

const TABS = [
  { href: "/admin/questions", label: "Questions" },
  { href: "/admin/users", label: "Users" },
] as const;

export default function AdminTabs() {
  const pathname = useNavigationTarget();
  const { strip, mark, over } = useTabMark(pathname, { remember: "admin" });

  return (
    <nav aria-label="Admin sections" className="mb-6 flex">
      <div ref={strip} className="tabs tab-frame">
        <span ref={mark} aria-hidden className="tab-mark" />
        <span ref={over} aria-hidden className="tab-over" />
        {TABS.map((tab) => (
          <Link
            key={tab.href}
            href={tab.href}
            scroll={false}
            aria-current={pathname === tab.href ? "page" : undefined}
            className="tab inline-flex items-center"
          >
            {tab.label}
          </Link>
        ))}
      </div>
    </nav>
  );
}
