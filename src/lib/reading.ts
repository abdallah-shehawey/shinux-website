/** One section of a page being read, measured in scroll offsets. */
export type Stop = {
  /** The scroll offset at which it becomes the section being read. */
  at: number;
  /** Where its pad stands along the trace. */
  pad: number;
};

/** A section shorter than this still gets its turn, however close the next one is. */
const LEAST = 48;
/** What the last sections of a page are given each, when the page ends right after them. */
const LAST = 40;

/**
 * When each section becomes the one being read, from where its heading stands on the page.
 *
 * A heading counts once it is past `line` (a third of the way down the screen), which is
 * where the eyes are; waiting for it to reach the top would leave the section before it
 * lit while the new one is being read. A jump lands with the heading at `land`, higher
 * than the line, so a short section after it must not be past its own line there. And
 * near the end the page stops scrolling before the last headings get up to it: those
 * share what is left.
 */
export function readingOffsets(
  tops: number[],
  { line, land, limit }: { line: number; land: number; limit: number },
): number[] {
  let before = -Infinity;
  return tops.map((top, i) => {
    const at = Math.max(top - line, before + LEAST);
    before = top - land;
    return Math.max(0, Math.min(at, limit - (tops.length - 1 - i) * LAST - 1));
  });
}

/** Which section is being read at scroll offset `y`, and how much of it is behind. */
export function readingAt(offsets: number[], end: number, y: number): { index: number; part: number } {
  let index = 0;
  while (index < offsets.length - 1 && y >= offsets[index + 1]) index++;
  const from = offsets[index];
  const to = index < offsets.length - 1 ? offsets[index + 1] : end;
  return { index, part: Math.min(1, Math.max(0, (y - from) / Math.max(1, to - from))) };
}
