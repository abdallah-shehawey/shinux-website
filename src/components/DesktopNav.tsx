"use client";

import Link from "./Link";
import AdminNavLink from "./AdminNavLink";
import { useNavigationTarget } from "./NavigationPending";
import { useTabMark } from "./useTabMark";
import { currentSection, type NavLinkItem } from "@/lib/nav-links";

export default function DesktopNav({
  links,
}: {
  links: readonly NavLinkItem[];
}) {
  // The tab being opened, not the one we're still technically on: a click has
  // to light its tab up immediately, even while the page behind it is still a
  // skeleton.
  const pathname = useNavigationTarget();
  const { strip, mark, over } = useTabMark(pathname);

  return (
    <nav aria-label="Main" className="ms-auto hidden shrink-0 text-[0.9rem] md:block">
      <div ref={strip} className="tabs tabs-lined flex items-center gap-0.5 lg:gap-1">
        <span ref={mark} aria-hidden className="tab-mark" />
        <span ref={over} aria-hidden className="tab-over" />
        {links.map((l) => (
          <Link
            key={l.href}
            href={l.href}
            scroll={false}
            aria-current={currentSection(l.href, pathname)}
            className="tab px-2.5 py-2 font-semibold lg:px-3.5"
          >
            {l.label}
          </Link>
        ))}
        <AdminNavLink />
      </div>
    </nav>
  );
}
