"use client";

import { useRef, useState } from "react";
import { useDismissOnOutsideOrBack } from "@/hooks/useDismissOnOutsideOrBack";
import Modal from "./Modal";

export interface ThreadMenuItem {
  label: string;
  onSelect: () => void;
  /** Asked before it is done, for what cannot be undone. Paints the item red. */
  confirm?: { question: string; note: string };
}

/**
 * The "⋯" menu on a question, an answer or a reply. Edit and Delete used to be
 * plain words in the byline, which made every post read as a row of controls
 * with a name in it; tucking them behind one button leaves the byline saying
 * who wrote it and when, and nothing else.
 *
 * Rendered only when there is something in it — the caller passes an empty
 * list for a visitor who owns neither.
 */
export default function ThreadMenu({
  items,
  label = "More options",
}: {
  items: ThreadMenuItem[];
  label?: string;
}) {
  const [open, setOpen] = useState(false);
  const [asking, setAsking] = useState<ThreadMenuItem | null>(null);
  const ref = useRef<HTMLDivElement>(null);
  const dismiss = useDismissOnOutsideOrBack(open, () => setOpen(false), ref);

  if (items.length === 0) return null;

  return (
    <div ref={ref} className="relative shrink-0">
      <button
        type="button"
        onClick={() => (open ? dismiss() : setOpen(true))}
        aria-label={label}
        aria-haspopup="menu"
        aria-expanded={open}
        className="flex h-8 w-8 items-center justify-center rounded-full text-muted transition hover:bg-card hover:text-fg active:scale-90"
        data-active={open}
      >
        <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
          <circle cx="3" cy="8" r="1.5" />
          <circle cx="8" cy="8" r="1.5" />
          <circle cx="13" cy="8" r="1.5" />
        </svg>
      </button>

      {open && (
        <div
          role="menu"
          className="dropdown-panel absolute end-0 top-full z-30 mt-1 w-40 overflow-hidden rounded-[var(--radius)] border border-border bg-card p-1.5 shadow-[var(--shadow-up)]"
        >
          {items.map((item) => (
            <button
              key={item.label}
              type="button"
              role="menuitem"
              onClick={() => {
                dismiss();
                if (item.confirm) setAsking(item);
                else item.onSelect();
              }}
              className={`block w-full rounded-lg px-3 py-2 text-start text-sm font-medium transition hover:bg-bg ${
                item.confirm ? "text-danger" : "text-fg"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      )}

      {asking?.confirm && (
        <Modal
          label={asking.confirm.question}
          onClose={() => setAsking(null)}
          dir="ltr"
          className="modal modal-ask"
        >
          <h2 className="font-display text-xl font-bold leading-snug text-fg">
            {asking.confirm.question}
          </h2>
          <p className="mt-1.5 text-sm text-muted">{asking.confirm.note}</p>
          {/* The first button takes the focus, and it is the one that changes nothing. */}
          <div className="mt-6 flex justify-end gap-2">
            <button type="button" onClick={() => setAsking(null)} className="btn-ghost">
              Cancel
            </button>
            <button
              type="button"
              onClick={() => {
                setAsking(null);
                asking.onSelect();
              }}
              className="btn-ghost btn-danger"
            >
              Delete
            </button>
          </div>
        </Modal>
      )}
    </div>
  );
}
