"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { revealWithin } from "@/lib/motion";
import type { LessonMeta } from "@/lib/tutorials";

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

  // Open on the lesson being read, already in place: it is where the reader is,
  // not something to be scrolled past to on every page.
  useEffect(() => {
    const list = listRef.current;
    const active = list?.querySelector<HTMLElement>(`a[aria-current="page"]`);
    if (list && active) revealWithin(list, active, "auto");
  }, [currentSlug]);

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

  if (lessons.length === 0) return null;

  const list = (
    <ul className="space-y-1 text-sm">
      {lessons.map((l, i) => {
        const active = l.slug === currentSlug;
        return (
          <li key={l.slug}>
            <Link
              href={`/tutorials/${track}/${l.slug}`}
              aria-current={active ? "page" : undefined}
              onMouseEnter={(e) => showTitle(e.currentTarget, l, i + 1)}
              onMouseLeave={() => setTooltip(null)}
              onFocus={(e) => showTitle(e.currentTarget, l, i + 1)}
              onBlur={() => setTooltip(null)}
              className={`flex min-w-0 items-center gap-2 rounded-md border-s-2 px-2.5 py-2 outline-offset-[-2px] transition-all active:scale-[0.98] ${
                active
                  ? "border-accent bg-accent/10 font-semibold text-accent"
                  : "border-transparent text-muted hover:bg-accent/10 hover:text-accent"
              }`}
            >
              <span className={`font-mono text-xs ${active ? "font-bold" : ""}`}>{i + 1}.</span>
              <span data-title className="truncate">
                {l.title}
              </span>
            </Link>
          </li>
        );
      })}
    </ul>
  );

  // Hidden from assistive tech: the link it belongs to already says all of it.
  const tooltipElement = tooltip && (
    <div
      aria-hidden
      style={{ top: tooltip.top, left: tooltip.left }}
      className="dropdown-panel pointer-events-none fixed z-50 max-w-xs rounded-lg border border-border bg-card p-3 text-xs shadow-xl"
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
      <details className="group rounded-xl border border-border bg-card">
        <summary className="flex cursor-pointer select-none list-none items-center justify-between gap-3 rounded-xl px-4 py-3 text-sm font-semibold text-fg [&::-webkit-details-marker]:hidden">
          {currentIndex === -1 ? "All lessons" : `Lesson ${currentIndex + 1} of ${lessons.length}`}
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden
            className="h-4 w-4 text-muted transition-transform group-open:rotate-180"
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
      <nav aria-label="Lessons in this track" className="card reader-rail flex flex-col overflow-hidden">
        <p className="mb-3 shrink-0 text-xs font-semibold uppercase tracking-wide text-muted">Lessons</p>
        <div
          ref={listRef}
          className="thin-scroll min-h-0 flex-1 overflow-y-auto"
          onScroll={() => setTooltip(null)}
        >
          {list}
        </div>
      </nav>
      {tooltipElement}
    </>
  );
}

