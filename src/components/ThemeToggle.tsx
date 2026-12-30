"use client";

import { prefersReducedMotion } from "@/lib/motion";

// The visible icon is driven purely by CSS off the `data-theme` attribute (no
// React state), so there is never a hydration mismatch. Clicking flips the
// attribute and persists the choice in a long-lived cookie so ThemeScript can
// restore it. Dark is the default and carries no attribute — see ThemeScript
// for why this must not be a class.
export default function ThemeToggle() {
  function toggle() {
    const d = document.documentElement;
    const next = d.getAttribute("data-theme") === "light" ? "dark" : "light";
    // Write the cookie FIRST: ThemeScript's observer re-reads it as the source
    // of truth, so flipping the DOM first would just get reverted.
    document.cookie = `theme=${next}; path=/; max-age=31536000; SameSite=Lax`;
    const apply = () => (window as unknown as { __applyTheme?: () => void }).__applyTheme?.();
    // The page dissolves from one to the other where the browser can do that.
    if (document.startViewTransition && !prefersReducedMotion()) document.startViewTransition(apply);
    else apply();
  }

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label="Toggle theme"
      title="Toggle theme"
      className="icon-btn"
    >
      {/* Sun shown in dark mode (click -> light) */}
      <svg
        className="hidden h-4 w-4 dark:block"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <circle cx="12" cy="12" r="4" />
        <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
      </svg>
      {/* Moon shown in light mode (click -> dark) */}
      <svg
        className="block h-4 w-4 dark:hidden"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
      </svg>
    </button>
  );
}
