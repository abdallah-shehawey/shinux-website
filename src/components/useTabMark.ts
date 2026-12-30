"use client";

import { useLayoutEffect, useRef } from "react";
import { placeMark, spotOf, type Spot } from "@/lib/glide";

const MOVE_MS = 440;
const FOLLOW_MS = 280;

/** Where each strip's highlight last stood, for a strip that comes back with the next
 *  page (the lessons beside a lesson) and has to carry on from there. */
const lastSpots = new Map<string, Spot>();

/**
 * The highlight of a strip of tabs, and the lighter one that follows the pointer.
 *
 * `current` is whatever changes when another tab is lit; the lit one is the element that
 * matches `lit`. Give the returned refs to the strip and to its two marks:
 *
 *   <div ref={strip} className="tabs">
 *     <span ref={mark} aria-hidden className="tab-mark" />
 *     <span ref={over} aria-hidden className="tab-over" />
 *     …tabs, each with the class "tab"
 *   </div>
 *
 * Nothing here is needed for the strip to work: until it runs, and in a browser that
 * never runs it, each tab carries its own highlight (`.tabs:not([data-live])`).
 */
export function useTabMark(
  current: string,
  { lit = "[aria-current]", remember }: { lit?: string; remember?: string } = {},
) {
  const strip = useRef<HTMLDivElement>(null);
  const mark = useRef<HTMLSpanElement>(null);
  const over = useRef<HTMLSpanElement>(null);

  // Before the browser paints, so the tab that was lit and the one that is are never
  // both dark for a frame.
  useLayoutEffect(() => {
    const host = strip.current;
    const pill = mark.current;
    const item = host?.querySelector<HTMLElement>(`.tab${lit}`);
    if (!host || !pill) return;
    if (!item || item.offsetWidth === 0) {
      pill.style.width = "0px";
      return;
    }

    const wasLive = host.hasAttribute("data-live");
    const from = wasLive
      ? spotOf(host, pill)
      : ((remember !== undefined && lastSpots.get(remember)) || null);
    host.setAttribute("data-live", "");
    const to = spotOf(host, item);
    placeMark(pill, from, to, MOVE_MS);
    if (remember !== undefined) lastSpots.set(remember, to);
  }, [current, lit, remember]);

  // The labels change width when their font arrives, and a tab can join the strip late
  // (Admin). The highlight is put right where it stands; it does not travel for that.
  useLayoutEffect(() => {
    const host = strip.current;
    if (!host) return;
    let first = true;
    const watch = new ResizeObserver(() => {
      if (first) {
        first = false;
        return;
      }
      const pill = mark.current;
      const item = host.querySelector<HTMLElement>(`.tab${lit}`);
      if (!pill || !item) return;
      if (pill.getAnimations().some((move) => move.playState === "running")) return;
      host.setAttribute("data-live", "");
      placeMark(pill, null, spotOf(host, item), 0);
    });
    watch.observe(host);
    return () => watch.disconnect();
  }, [lit]);

  useLayoutEffect(() => {
    const host = strip.current;
    if (!host || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;

    const onOver = (event: PointerEvent) => {
      const light = over.current;
      const tab = event.target instanceof Element ? event.target.closest<HTMLElement>(".tab") : null;
      if (!light || !tab || !host.contains(tab)) return;
      // Coming in from outside, it lights up where the pointer is.
      const from = light.hasAttribute("data-on") ? spotOf(host, light) : null;
      placeMark(light, from, spotOf(host, tab), FOLLOW_MS);
      light.setAttribute("data-on", "");
    };
    const onLeave = () => over.current?.removeAttribute("data-on");

    host.addEventListener("pointerover", onOver);
    host.addEventListener("pointerleave", onLeave);
    return () => {
      host.removeEventListener("pointerover", onOver);
      host.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return { strip, mark, over };
}
