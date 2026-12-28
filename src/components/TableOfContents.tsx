"use client";

import { useEffect, useRef } from "react";
import type { TocItem } from "@/lib/markdown";
import { useActiveHeading } from "@/components/useActiveHeading";
import { revealWithin, scrollBehavior } from "@/lib/motion";

// Generic table-of-contents renderer — takes plain TocItem[] as props, no
// coupling to how the Markdown was sourced (spec §12: reusable pieces).
// `dir`/`lang` apply only to the heading list, since those items come from
// the article's own content language while the "On this page" label stays
// in the site's (English) UI language.
//
// Highlights the section being read (see useActiveHeading), with the same accent
// rail and tint as the current lesson in the Lessons sidebar.
export default function TableOfContents({
  items,
  title,
  dir = "ltr",
  lang = "en",
}: {
  items: TocItem[];
  title: string;
  dir?: "ltr" | "rtl";
  lang?: string;
}) {
  const activeId = useActiveHeading(items);
  const listRef = useRef<HTMLDivElement>(null);

  // Keep the current entry visible in a list longer than the rail.
  useEffect(() => {
    const list = listRef.current;
    const active = list?.querySelector<HTMLElement>(`a[aria-current="location"]`);
    if (list && active) revealWithin(list, active, scrollBehavior());
  }, [activeId]);

  if (items.length === 0) return null;

  return (
    <nav aria-label={title} className="card reader-rail flex flex-col overflow-hidden">
      <p className="mb-3 shrink-0 text-xs font-semibold uppercase tracking-wide text-muted">
        {title}
      </p>
      <div ref={listRef} className="thin-scroll min-h-0 flex-1 overflow-y-auto">
        <ul className="space-y-1 text-sm" dir={dir} lang={lang}>
          {items.map((item) => {
            const active = item.id === activeId;
            return (
              <li key={item.id} style={item.depth === 3 ? { paddingInlineStart: "1rem" } : undefined}>
                <a
                  href={`#${item.id}`}
                  aria-current={active ? "location" : undefined}
                  className={`block rounded-md border-s-2 px-2 py-1 outline-offset-[-2px] transition-colors hover:bg-accent/10 hover:text-accent ${
                    active
                      ? "border-accent bg-accent/10 font-medium text-accent"
                      : "border-transparent text-muted"
                  }`}
                >
                  {item.text}
                </a>
              </li>
            );
          })}
        </ul>
      </div>
    </nav>
  );
}
