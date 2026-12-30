"use client";

import { useState } from "react";
import { flushSync } from "react-dom";
import type { TocItem } from "@/lib/markdown";
import BidiText from "@/components/BidiText";
import Modal from "@/components/Modal";
import { useActiveHeading } from "@/components/useActiveHeading";
import { scrollBehavior } from "@/lib/motion";

function ListIcon({ className }: { className?: string }) {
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
      <line x1="8" y1="6" x2="21" y2="6" />
      <line x1="8" y1="12" x2="21" y2="12" />
      <line x1="8" y1="18" x2="21" y2="18" />
      <line x1="3" y1="6" x2="3.01" y2="6" />
      <line x1="3" y1="12" x2="3.01" y2="12" />
      <line x1="3" y1="18" x2="3.01" y2="18" />
    </svg>
  );
}

// Mobile-only ("On this page" hidden `lg:block` sidebar substitute): a
// floating pill showing the current section that opens a bottom sheet with
// the full TOC. Shares the same active-heading tracking as the desktop
// TableOfContents via useActiveHeading, so both agree on "current section".
export default function OnThisPageFab({
  items,
  isRtl,
  lang,
}: {
  items: TocItem[];
  isRtl: boolean;
  lang: string;
}) {
  const [open, setOpen] = useState(false);
  const dir = isRtl ? "rtl" : "ltr";
  const activeId = useActiveHeading(items);

  if (items.length === 0) return null;

  const activeItem = items.find((item) => item.id === activeId);
  const activeText = activeItem?.text ?? "On this page";

  function goTo(id: string) {
    // The sheet locks the page's scroll, so it has to be gone before we move.
    flushSync(() => setOpen(false));
    document.getElementById(id)?.scrollIntoView({ behavior: scrollBehavior(), block: "start" });
    history.replaceState(null, "", `#${id}`);
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-haspopup="dialog"
        aria-label={`On this page, currently ${activeText}`}
        className="fixed z-30 flex items-center gap-2 rounded-full border border-border bg-card/95 px-4 py-3 text-sm shadow-lg backdrop-blur lg:hidden"
        style={{
          // owner spec: bottom-start in Arabic (RTL⇒right), bottom-end in English (LTR⇒right)
          insetInlineStart: isRtl ? "1rem" : undefined,
          insetInlineEnd: isRtl ? undefined : "1rem",
          bottom: "calc(1rem + env(safe-area-inset-bottom))", // iOS safe area
          maxWidth: "min(70vw, 22rem)",
        }}
      >
        <ListIcon className="h-4 w-4 flex-none" />
        <span className="truncate" dir={dir} lang={lang}>
          <BidiText text={activeText} dir={dir} />
        </span>
      </button>

      {open && (
        <Modal
          label="On this page"
          onClose={() => setOpen(false)}
          initialFocus='[aria-current="location"]'
          className="modal modal-sheet"
        >
          <div className="flex items-center justify-between gap-4 border-b border-border px-4 py-2">
            <p className="text-xs font-semibold uppercase tracking-wide text-muted">
              On this page
            </p>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="-me-2 rounded-lg px-3 py-2 text-sm font-medium text-muted transition hover:text-fg"
            >
              Close
            </button>
          </div>
          <nav
            aria-label="On this page"
            dir={dir}
            lang={lang}
            className="thin-scroll min-h-0 flex-1 overflow-y-auto p-3"
          >
            <ul className="space-y-1 text-sm">
              {items.map((item) => (
                <li
                  key={item.id}
                  style={item.depth === 3 ? { paddingInlineStart: "1rem" } : undefined}
                >
                  <a
                    href={`#${item.id}`}
                    aria-current={item.id === activeId ? "location" : undefined}
                    onClick={(e) => {
                      e.preventDefault();
                      goTo(item.id);
                    }}
                    className={`block rounded-md border-s-2 px-3 py-2 outline-offset-[-2px] ${
                      item.id === activeId
                        ? "border-accent bg-accent/10 font-medium text-accent"
                        : "border-transparent text-muted"
                    }`}
                  >
                    <BidiText text={item.text} dir={dir} />
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </Modal>
      )}
    </>
  );
}
