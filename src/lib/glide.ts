import { prefersReducedMotion } from "./motion";

/** A box inside its strip, in the strip's own coordinates. */
export type Spot = { x: number; y: number; w: number; h: number };

export function spotOf(strip: HTMLElement, item: HTMLElement): Spot {
  const outer = strip.getBoundingClientRect();
  const inner = item.getBoundingClientRect();
  return {
    x: inner.left - outer.left - strip.clientLeft + strip.scrollLeft,
    y: inner.top - outer.top - strip.clientTop + strip.scrollTop,
    w: inner.width,
    h: inner.height,
  };
}

/** Quick off the mark, slow to settle: the same curve as --ease, near enough. */
const ease = (t: number) => 1 - (1 - Math.min(1, Math.max(0, t))) ** 3;

/** The part of the way that the edge at the back waits before it follows. */
const LAG = 0.2;
const STEPS = 24;

/**
 * The frames of a highlight on its way from one box to another: the edge in front sets
 * off first and the one behind it a beat later, so it stretches towards the new tab and
 * then catches up.
 *
 * Written as transforms of the box it ends in. Moved by its sides instead, the browser
 * would lay the page out again for every frame.
 */
export function glideFrames(from: Spot, to: Spot): string[] {
  const axis = (a: number, size: number, b: number, sizeTo: number, t: number) => {
    const front = ease(t / (1 - LAG));
    const back = ease((t - LAG) / (1 - LAG));
    const forward = b > a;
    const start = a + (b - a) * (forward ? back : front);
    const end = a + size + (b + sizeTo - a - size) * (forward ? front : back);
    return { shift: start - b, scale: Math.max(0, end - start) / sizeTo };
  };

  return Array.from({ length: STEPS + 1 }, (_, i) => {
    const x = axis(from.x, from.w, to.x, to.w, i / STEPS);
    const y = axis(from.y, from.h, to.y, to.h, i / STEPS);
    return `translate(${x.shift.toFixed(2)}px, ${y.shift.toFixed(2)}px) scale(${x.scale.toFixed(4)}, ${y.scale.toFixed(4)})`;
  });
}

/**
 * Put a highlight on `to`. With somewhere to come from it travels there, and one that is
 * still on its way sets off again from where it is seen.
 */
export function placeMark(mark: HTMLElement, from: Spot | null, to: Spot, ms: number) {
  mark.getAnimations().forEach((move) => move.cancel());
  Object.assign(mark.style, {
    left: `${to.x}px`,
    top: `${to.y}px`,
    width: `${to.w}px`,
    height: `${to.h}px`,
  });
  if (!from || !from.w || !from.h || !to.w || !to.h || prefersReducedMotion()) return;
  if (from.x === to.x && from.y === to.y && from.w === to.w && from.h === to.h) return;
  mark.animate({ transform: glideFrames(from, to) }, { duration: ms, easing: "linear" });
}
