/**
 * How a scroll we start ourselves should move. An explicit `behavior: "smooth"`
 * overrules the reader's reduced-motion setting, so it has to be asked for.
 */
export function scrollBehavior(): ScrollBehavior {
  return prefersReducedMotion() ? "auto" : "smooth";
}

export function prefersReducedMotion(): boolean {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/**
 * Bring `item` into view inside its own scrolling box, and move nothing else.
 *
 * Not scrollIntoView(): that scrolls every scrollable ancestor, the page
 * included, so a sidebar keeping its current entry visible could nudge the
 * article out from under the reader.
 */
export function revealWithin(box: HTMLElement, item: HTMLElement, behavior: ScrollBehavior) {
  const outer = box.getBoundingClientRect();
  const inner = item.getBoundingClientRect();
  if (inner.top >= outer.top && inner.bottom <= outer.bottom) return;
  // Centred rather than flush with the edge, so what comes next is visible too.
  box.scrollBy({
    top: inner.top - outer.top - (outer.height - inner.height) / 2,
    behavior,
  });
}
