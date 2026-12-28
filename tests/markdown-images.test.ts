import { describe, expect, it } from "vitest";
import { renderMarkdown } from "../src/lib/markdown";

const html = async (source: string, sideBySideImages = true) =>
  (await renderMarkdown(source, { sideBySideImages })).html;

describe("pictures in articles", () => {
  it("carry the size of the file, for PNG and for JPEG", async () => {
    expect(await html("![about](/images/whatsapp-desktop-about.png)")).toContain(
      'width="430" height="554" style="--img-w:430;--img-h:554"',
    );
    expect(await html("![phone](/images/android-root-photo.jpg)")).toContain(
      'width="2048" height="1152"',
    );
  });

  it("load lazily, except for the first one", async () => {
    const page = await html(
      "![one](/images/whatsapp-desktop-about.png)\n\n![two](/images/whatsapp-desktop-fonts.png)",
    );
    expect(page.match(/loading="lazy"/g)).toHaveLength(1);
    expect(page.indexOf('alt="one"')).toBeLessThan(page.indexOf('loading="lazy"'));
  });

  it("are left alone when their size is unknown", async () => {
    for (const src of ["https://example.com/a.png", "/images/missing.png", "/images/../package.json"]) {
      expect(await html(`![x](${src})`)).not.toContain("width=");
    }
  });

  it("are left alone outside the readers", async () => {
    expect(await html("![about](/images/whatsapp-desktop-about.png)", false)).not.toContain("width=");
  });
});
