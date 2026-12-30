"use client";

import { useIsNavigating } from "./NavigationPending";

/** The line along the foot of the header while a page is on its way. */
export default function NavProgress() {
  return <span aria-hidden className="nav-progress" data-busy={useIsNavigating()} />;
}
