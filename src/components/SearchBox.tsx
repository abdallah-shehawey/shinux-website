import type { ComponentProps } from "react";

/** The search field of the list pages: a pill with a glass in it. */
export default function SearchBox({ className = "", ...input }: ComponentProps<"input">) {
  return (
    <div className={`search-box ${className}`}>
      <input type="search" {...input} className="field field-search w-full" />
      <svg
        viewBox="0 0 24 24"
        width="17"
        height="17"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        aria-hidden
      >
        <circle cx="11" cy="11" r="7" />
        <path d="m20 20-3.8-3.8" />
      </svg>
    </div>
  );
}
