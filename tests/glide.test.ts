import { describe, expect, it } from "vitest";
import { glideFrames } from "../src/lib/glide";

const parse = (frame: string) => {
  const [x, y, sx, sy] = frame.match(/-?[\d.]+/g)!.map(Number);
  return { x, y, sx, sy };
};

describe("glideFrames", () => {
  const home = { x: 0, y: 0, w: 80, h: 36 };
  const about = { x: 400, y: 0, w: 100, h: 36 };

  it("starts on the tab it left and ends exactly on the one it goes to", () => {
    const frames = glideFrames(home, about).map(parse);
    expect(frames[0]).toEqual({ x: -400, y: 0, sx: 0.8, sy: 1 });
    expect(frames.at(-1)).toEqual({ x: 0, y: 0, sx: 1, sy: 1 });
  });

  it("stretches towards the new tab on the way, whichever side it is on", () => {
    for (const [from, to] of [
      [home, about],
      [about, home],
    ]) {
      const widths = glideFrames(from, to).map((f) => parse(f).sx * to.w);
      expect(Math.max(...widths)).toBeGreaterThan(Math.max(from.w, to.w) * 1.5);
    }
  });
});
