"use client";

import { useSession } from "@/lib/use-session";

/**
 * Switches a list into the state where an admin can move its cards. Nobody else sees
 * it. It stands at the end of the search row, so that nothing on the page moves when it
 * comes in: who is reading is known a moment later than the page itself.
 */
export default function ReorderButton({ on, onToggle }: { on: boolean; onToggle: () => void }) {
  const isAdmin = useSession()?.isAdmin ?? false;
  if (!isAdmin) return null;
  return (
    <button
      type="button"
      onClick={onToggle}
      className={`${on ? "btn-primary" : "btn-ghost"} ms-auto shrink-0 gap-2 max-sm:px-3.5!`}
    >
      {!on && (
        <svg
          viewBox="0 0 24 24"
          width="16"
          height="16"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden
        >
          <path d="M8 20V4M4 8l4-4 4 4M16 4v16M12 16l4 4 4-4" />
        </svg>
      )}
      {on ? "Done" : <span className="max-sm:sr-only">Reorder</span>}
    </button>
  );
}
