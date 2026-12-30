import { readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { loadingScreen } from "../src/components/skeletons";

/** Every page of the site, as `app/` spells it. */
function pages(dir: string, path = ""): string[] {
  return readdirSync(dir).flatMap((name) => {
    const full = join(dir, name);
    if (statSync(full).isDirectory()) return pages(full, `${path}/${name}`);
    return name === "page.tsx" ? [path || "/"] : [];
  });
}

describe("loadingScreen", () => {
  const all = pages(join(process.cwd(), "src/app"));

  it("has one for every page", () => {
    expect(all.length).toBeGreaterThan(10);
    const without = all.filter((path) => {
      const address = path.replace(/\[[^\]]+\]/g, "something");
      return loadingScreen(address, {}) === null;
    });
    expect(without).toEqual([]);
  });

  it("has none for an address that is not a page", () => {
    expect(loadingScreen("/no/such/page/at/all/here", {})).toBeNull();
  });
});
