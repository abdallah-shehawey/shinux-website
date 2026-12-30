"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { revealWithin } from "@/lib/motion";
import type { LessonMeta } from "@/lib/tutorials";
import Link from "./Link";
import { useTabMark } from "./useTabMark";

/** How far the list was scrolled: every lesson is a page of its own, with its own list. */
let place = { track: "", top: 0 };

type Tooltip = { title: string; index: number; top: number; left: number };

export default function TutorialSidebar({
  track,
  lessons,
  currentSlug,
  collapsedOnMobile = false,
}: {
  track: string;
  lessons: LessonMeta[];
  currentSlug: string;
  collapsedOnMobile?: boolean;
}) {
  const listRef = useRef<HTMLDivElement>(null);
  const [tooltip, setTooltip] = useState<Tooltip | null>(null);

  // Open on the lesson being read, already in place, before it is painted: it is where
  // the reader is, not something to be scrolled past to on every page. Coming from
  // another lesson the list stays exactly as it was, unless this one is out of sight.
  useLayoutEffect(() => {
    const list = listRef.current;
    if (!list) return;
    if (place.track === track) list.scrollTop = place.top;
    const active = list.querySelector<HTMLElement>(`a[aria-current="page"]`);
    if (active) revealWithin(list, active, "auto");
    place = { track, top: list.scrollTop };
  }, [currentSlug, track]);

  // It is pinned to the viewport, so it goes as soon as the page moves under it.
  useEffect(() => {
    const hide = () => setTooltip(null);
    window.addEventListener("scroll", hide, { passive: true });
    return () => window.removeEventListener("scroll", hide);
  }, []);

  // The full title, but only for one the rail had to cut short.
  function showTitle(link: HTMLElement, lesson: LessonMeta, index: number) {
    const label = link.querySelector<HTMLElement>("[data-title]");
    if (!label || label.scrollWidth <= label.clientWidth) return;
    const rect = link.getBoundingClientRect();
    setTooltip({
      title: lesson.title,
      index,
      top: rect.bottom + 6,
      left: Math.max(12, Math.min(rect.left, window.innerWidth - 332)),
    });
  }

  // The page changes with the lesson, and the list with it: the highlight remembers
  // where it was and slides on from there.
  const { strip, mark, over } = useTabMark(currentSlug, {
    remember: collapsedOnMobile ? undefined : `lessons:${track}`,
  });

  if (lessons.length === 0) return null;

  const list = (
    <div ref={strip} className="tabs">
      <span ref={mark} aria-hidden className="tab-mark" />
      <span ref={over} aria-hidden className="tab-over" />
      <ul className="space-y-0.5 text-sm">
        {lessons.map((l, i) => {
          const active = l.slug === currentSlug;
          return (
            <li key={l.slug}>
              <Link
                href={`/tutorials/${track}/${l.slug}`}
                aria-current={active ? "page" : undefined}
                page={{ title: l.title, note: `${l.readingMinutes} min read`, tags: l.tags }}
                onMouseEnter={(e) => showTitle(e.currentTarget, l, i + 1)}
                onMouseLeave={() => setTooltip(null)}
                onFocus={(e) => showTitle(e.currentTarget, l, i + 1)}
                onBlur={() => setTooltip(null)}
                className={`tab flex min-w-0 items-center gap-2.5 px-2.5 py-2 ${active ? "font-semibold" : ""}`}
              >
                <span className="w-5 shrink-0 text-end font-mono text-xs tabular-nums opacity-80">{i + 1}</span>
                <span data-title className="truncate">
                  {l.title}
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );

  // Hidden from assistive tech: the link it belongs to already says all of it.
  const tooltipElement = tooltip && (
    <div
      aria-hidden
      style={{ top: tooltip.top, left: tooltip.left }}
      className="dropdown-panel pointer-events-none fixed z-50 max-w-xs rounded-[var(--radius)] border border-border bg-card p-3 text-xs shadow-[var(--shadow-up)]"
    >
      <div className="mb-1 font-mono text-[10px] font-bold uppercase tracking-wider text-accent">
        Lesson {tooltip.index}
      </div>
      <div className="font-medium leading-relaxed text-fg">{tooltip.title}</div>
    </div>
  );

  if (collapsedOnMobile) {
    const currentIndex = lessons.findIndex((l) => l.slug === currentSlug);
    return (
      <details className="fold group rounded-[var(--radius)] border border-border bg-card">
        <summary className="flex cursor-pointer select-none list-none items-center justify-between gap-3 rounded-[var(--radius)] px-4 py-3 text-sm font-semibold text-fg [&::-webkit-details-marker]:hidden">
          {currentIndex === -1 ? "All lessons" : `Lesson ${currentIndex + 1} of ${lessons.length}`}
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden
            className="h-4 w-4 text-accent transition-transform duration-300 group-open:rotate-180"
          >
            <polyline points="6 9 12 15 18 9" />
          </svg>
        </summary>
        <nav
          aria-label="Lessons in this track"
          className="thin-scroll max-h-[60vh] overflow-y-auto border-t border-border p-2"
        >
          {list}
        </nav>
      </details>
    );
  }

  return (
    <>
      <nav
        aria-label="Lessons in this track"
        className="onpage card reader-rail flex flex-col overflow-hidden"
        style={{ padding: "0.6rem" }}
      >
        <p className="onpage-head mb-1.5 shrink-0">
          Lessons
          <span className="onpage-count" dir="ltr">
            {lessons.findIndex((l) => l.slug === currentSlug) + 1} / {lessons.length}
          </span>
        </p>
        <div
          ref={listRef}
          className="thin-scroll min-h-0 flex-1 overflow-y-auto"
          onScroll={(event) => {
            setTooltip(null);
            place = { track, top: event.currentTarget.scrollTop };
          }}
        >
          {list}
        </div>
      </nav>
      {tooltipElement}
    </>
  );
}

