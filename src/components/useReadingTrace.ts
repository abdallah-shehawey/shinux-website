"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { readingAt, readingOffsets } from "@/lib/reading";

/** Long enough for the scroll of a jump to have started, and to have come to rest. */
const REST_MS = 150;
const START_MS = 400;

/**
 * Follows the reader through the sections of a page, for the "On this page" list.
 *
 * The section being read is React's (`current`, which only changes a few times on a
 * page). What moves with every frame of the scroll is not: the trace, its spark and the
 * ring are drawn straight on their elements, by transform. Nothing is measured while
 * scrolling either: the headings are measured once, and again when the text changes
 * height (a picture arriving, a diagram being drawn).
 *
 * The parts are found by their class names inside `root` (see OnThisPage).
 * `media` says on which screens this list is the one in use; on the others it rests.
 */
export function useReadingTrace(items: { id: string }[], media: string) {
  const root = useRef<HTMLElement>(null);

  const [current, setCurrent] = useState(0);
  const [stuck, setStuck] = useState(false);

  // A section that was just chosen from the list stays the current one until the reader
  // scrolls again, instead of every section on the way to it lighting up in turn.
  const held = useRef<{ index: number; y: number | null } | null>(null);
  const settle = useRef(0);
  const redraw = useRef<() => void>(() => {});

  /** The jump is over once the page has not moved for `ms`. */
  const settleIn = useCallback((ms: number) => {
    clearTimeout(settle.current);
    settle.current = window.setTimeout(() => {
      if (held.current) held.current.y = window.scrollY;
    }, ms);
  }, []);

  useEffect(() => {
    const query = window.matchMedia(media);
    let stop: (() => void) | undefined;

    const start = () => {
      stop?.();
      stop = undefined;
      const host = root.current;
      const list = host?.querySelector<HTMLElement>(".onpage-track");
      const headings = items.flatMap((item) => document.getElementById(item.id) ?? []);
      if (!query.matches || !host || !list || headings.length !== items.length || headings.length === 0)
        return;

      const fill = list.querySelector<HTMLElement>(".onpage-fill")!;
      const spark = list.querySelector<HTMLElement>(".onpage-spark")!;
      const pill = list.querySelector<HTMLElement>(".onpage-pill")!;
      const ring = host.querySelector<SVGCircleElement>(".onpage-ring circle:last-of-type");
      const text = headings[0].closest<HTMLElement>(".prose") ?? headings[0].parentElement!;
      let offsets: number[] = [];
      let pads: { top: number; size: number }[] = [];
      let end = 0;
      let stickAt = 0;
      let frame = 0;

      const draw = () => {
        frame = 0;
        const y = window.scrollY;
        const { index, part } = readingAt(offsets, end, y);
        const from = pads[index].top - pads[0].top;
        const next = index < pads.length - 1 ? pads[index + 1].top - pads[index].top : 0;
        const reach = from + part * next;
        const whole = Math.max(1, pads[pads.length - 1].top - pads[0].top);

        fill.style.transform = `scaleY(${(reach / whole).toFixed(4)})`;
        spark.style.transform = `translateY(${reach.toFixed(1)}px)`;
        if (ring) ring.style.strokeDashoffset = (1 - (index + part) / pads.length).toFixed(4);

        const shown = held.current?.index ?? index;
        pill.style.transform = `translateY(${pads[shown].top}px)`;
        pill.style.height = `${pads[shown].size}px`;
        setCurrent(shown);
        setStuck(y > stickAt + 1);
      };
      redraw.current = draw;

      const measure = () => {
        const y = window.scrollY;
        const view = window.innerHeight;
        const limit = Math.max(0, document.documentElement.scrollHeight - view);
        const land = parseFloat(getComputedStyle(headings[0]).scrollMarginTop) || 0;
        offsets = readingOffsets(
          headings.map((h) => h.getBoundingClientRect().top + y),
          { line: Math.max(land + 24, view * 0.34), land, limit },
        );
        const last = offsets[offsets.length - 1];
        end = Math.max(last + 1, Math.min(limit, text.getBoundingClientRect().bottom + y - view * 0.75));

        const rows = [...list.querySelectorAll<HTMLElement>("li")];
        pads = rows.map((row) => ({ top: row.offsetTop, size: row.offsetHeight }));
        fill.style.height = `${pads[pads.length - 1].top - pads[0].top}px`;

        const frameTop = host.parentElement!.getBoundingClientRect().top + y;
        stickAt = frameTop + (parseFloat(getComputedStyle(host).marginTop) || 0) - (parseFloat(getComputedStyle(host).top) || 0);
        list.setAttribute("data-live", "");
        draw();
      };

      const plan = () => {
        if (frame === 0) frame = requestAnimationFrame(draw);
      };
      const onScroll = () => {
        const hold = held.current;
        if (hold) {
          if (hold.y !== null && Math.abs(window.scrollY - hold.y) > 2) held.current = null;
          else if (hold.y === null) settleIn(REST_MS);
        }
        plan();
      };
      // The reader has taken over from the jump.
      const release = () => {
        if (!held.current) return;
        held.current = null;
        plan();
      };

      measure();
      const resized = new ResizeObserver(measure);
      resized.observe(text);
      resized.observe(list);
      window.addEventListener("resize", measure);
      window.addEventListener("scroll", onScroll, { passive: true });
      window.addEventListener("wheel", release, { passive: true });
      window.addEventListener("touchmove", release, { passive: true });

      stop = () => {
        cancelAnimationFrame(frame);
        clearTimeout(settle.current);
        resized.disconnect();
        window.removeEventListener("resize", measure);
        window.removeEventListener("scroll", onScroll);
        window.removeEventListener("wheel", release);
        window.removeEventListener("touchmove", release);
        redraw.current = () => {};
      };
    };

    start();
    query.addEventListener("change", start);
    return () => {
      stop?.();
      query.removeEventListener("change", start);
    };
  }, [items, media, settleIn]);

  // The other language of an article has other sections; it starts from its own first one.
  useLayoutEffect(() => {
    held.current = null;
  }, [items]);

  const choose = useCallback(
    (index: number) => {
      held.current = { index, y: null };
      settleIn(START_MS);
      redraw.current();
    },
    [settleIn],
  );

  return {
    root,
    current: Math.min(current, Math.max(0, items.length - 1)),
    stuck,
    choose,
  };
}
