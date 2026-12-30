"use client";

import { useEffect, useId, useRef, useState } from "react";
import type { TocItem } from "@/lib/markdown";
import type { Direction } from "@/lib/bidi";
import BidiText from "@/components/BidiText";
import { useReadingTrace } from "@/components/useReadingTrace";
import { prefersReducedMotion, revealWithin, scrollBehavior } from "@/lib/motion";

const TITLE = "On this page";

type Props = {
  items: TocItem[];
  /** The article's: the list starts from its side, and a heading in the other language
   *  still reads its own way (BidiText). */
  dir: Direction;
  /** Only for the headings: the labels are in the site's (English) UI language. */
  lang: string;
};

/** The sections as a trace on a board, a pad for each (.onpage in globals.css). */
function Sections({
  items,
  dir,
  lang,
  current,
  onChoose,
}: Props & { current: number; onChoose: (index: number) => void }) {
  return (
    <div className="onpage-track">
      <span aria-hidden className="onpage-pill" />
      <ol className="onpage-list" lang={lang}>
        {items.map((item, i) => (
          <li key={item.id} data-depth={item.depth} data-done={i < current ? "" : undefined}>
            <a
              href={`#${item.id}`}
              aria-current={i === current ? "location" : undefined}
              onClick={(event) => {
                if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
                event.preventDefault();
                onChoose(i);
                document
                  .getElementById(item.id)
                  ?.scrollIntoView({ behavior: scrollBehavior(), block: "start" });
                history.replaceState(null, "", `#${item.id}`);
              }}
            >
              <span className="min-w-0">
                <BidiText text={item.text} dir={dir} />
              </span>
            </a>
          </li>
        ))}
      </ol>
      <span aria-hidden className="onpage-fill" />
      <span aria-hidden className="onpage-spark" />
    </div>
  );
}

function Count({ current, total }: { current: number; total: number }) {
  return (
    <span className="onpage-count" dir="ltr" aria-hidden>
      {current + 1} / {total}
    </span>
  );
}

/** Beside the text, from the width where there is room for a column. */
export function OnThisPageRail(props: Props) {
  const { items, dir } = props;
  const { root, current, choose } = useReadingTrace(items, "(min-width: 1024px)");
  const box = useRef<HTMLDivElement>(null);

  // Keep the section being read in sight in a list longer than the rail.
  useEffect(() => {
    const row = box.current?.querySelectorAll("li")[current];
    if (box.current && row) revealWithin(box.current, row, scrollBehavior());
  }, [current]);

  if (items.length === 0) return null;

  return (
    <nav
      ref={root}
      aria-label={TITLE}
      dir={dir}
      className="onpage card reader-rail flex flex-col overflow-hidden"
      style={{ padding: "0.6rem" }}
    >
      <p className="onpage-head shrink-0">
        {TITLE}
        <Count current={current} total={items.length} />
      </p>
      <div ref={box} className="thin-scroll min-h-0 flex-1 overflow-y-auto py-1.5">
        <Sections {...props} current={current} onChoose={choose} />
      </div>
      <button
        type="button"
        className="onpage-foot shrink-0"
        onClick={() => window.scrollTo({ top: 0, behavior: scrollBehavior() })}
      >
        <svg
          viewBox="0 0 24 24"
          width="14"
          height="14"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden
        >
          <path d="M12 19V5M5 12l7-7 7 7" />
        </svg>
        Back to top
      </button>
    </nav>
  );
}

/**
 * Under the header, where there is no room for a column: how far the reader is, the
 * section being read, and one press for all of them. At the top of the page, before it
 * has anything to say about where the reader is, it says what it is.
 */
export function OnThisPageBar(props: Props) {
  const { items, dir, lang } = props;
  const { root, current, stuck, choose } = useReadingTrace(items, "(max-width: 1023.98px)");
  const [open, setOpen] = useState(false);
  const panelId = useId();
  const panel = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const label = useRef<HTMLSpanElement>(null);

  // The name of the next section comes up from below, the one before it from above.
  const before = useRef(0);
  useEffect(() => {
    const back = current < before.current;
    before.current = current;
    if (!stuck || prefersReducedMotion()) return;
    label.current?.animate(
      [{ transform: `translateY(${back ? "-" : ""}70%)`, opacity: 0 }, { transform: "none", opacity: 1 }],
      { duration: 240, easing: "cubic-bezier(0.22, 0.61, 0.36, 1)" },
    );
  }, [current, stuck]);

  useEffect(() => {
    if (!open) return;
    const row = panel.current?.querySelectorAll("li")[before.current];
    if (panel.current && row) revealWithin(panel.current, row, "auto");

    const outside = (event: Event) => {
      if (!root.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setOpen(false);
      button.current?.focus();
    };
    document.addEventListener("pointerdown", outside);
    document.addEventListener("focusin", outside);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("focusin", outside);
      document.removeEventListener("keydown", onKey);
    };
  }, [open, root]);

  if (items.length === 0) return null;
  const section = items[current].text;

  return (
    <nav
      ref={root}
      aria-label={TITLE}
      className="onpage onpage-bar lg:hidden"
      data-stuck={stuck ? "" : undefined}
      dir={dir}
    >
      <button
        ref={button}
        type="button"
        className="onpage-toggle"
        aria-expanded={open}
        aria-controls={panelId}
        aria-label={stuck ? `${TITLE}, now reading ${section}` : TITLE}
        onClick={() => setOpen((v) => !v)}
      >
        <svg className="onpage-ring" viewBox="0 0 24 24" aria-hidden>
          <circle cx="12" cy="12" r="9.5" />
          <circle cx="12" cy="12" r="9.5" pathLength={1} />
        </svg>
        <span className="onpage-now">
          <span ref={label} lang={stuck ? lang : "en"}>
            {stuck ? <BidiText text={section} dir={dir} /> : TITLE}
          </span>
        </span>
        {stuck ? (
          <Count current={current} total={items.length} />
        ) : (
          <span className="onpage-count" dir="ltr">
            {items.length} {items.length === 1 ? "section" : "sections"}
          </span>
        )}
        <svg
          className="onpage-chevron"
          viewBox="0 0 24 24"
          width="16"
          height="16"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden
        >
          <path d="m6 9 6 6 6-6" />
        </svg>
      </button>
      <div ref={panel} id={panelId} className="panel onpage-panel thin-scroll" data-open={open}>
        <Sections
          {...props}
          current={current}
          onChoose={(index) => {
            setOpen(false);
            choose(index);
          }}
        />
      </div>
    </nav>
  );
}
