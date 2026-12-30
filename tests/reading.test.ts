import { describe, expect, it } from "vitest";
import { readingAt, readingOffsets } from "../src/lib/reading";

const view = { line: 300, land: 120 };

describe("readingOffsets", () => {
  it("counts a section once its heading is a third of the way down the screen", () => {
    expect(readingOffsets([200, 1000, 2000], { ...view, limit: 9000 })).toEqual([0, 700, 1700]);
  });

  it("does not skip a short section after a jump to the one before it", () => {
    // A jump to the heading at 1000 lands the page at 880; the next one is 60px below.
    const [, first, second] = readingOffsets([0, 1000, 1060], { ...view, limit: 9000 });
    expect(first).toBeLessThanOrEqual(880);
    expect(second).toBeGreaterThan(880);
  });

  it("gives every one of the last sections its turn before the page ends", () => {
    const limit = 3000;
    const offsets = readingOffsets([0, 3300, 3400, 3500], { ...view, limit });
    expect(Math.max(...offsets)).toBeLessThan(limit);
    expect([...offsets].sort((a, b) => a - b)).toEqual(offsets);
    expect(new Set(offsets).size).toBe(offsets.length);
  });
});

describe("readingAt", () => {
  const offsets = [0, 700, 1700];

  it("says which section is being read and how much of it is behind", () => {
    expect(readingAt(offsets, 2700, 0)).toEqual({ index: 0, part: 0 });
    expect(readingAt(offsets, 2700, 1200)).toEqual({ index: 1, part: 0.5 });
  });

  it("stays on the last one past the end", () => {
    expect(readingAt(offsets, 2700, 9999)).toEqual({ index: 2, part: 1 });
  });
});
