import { describe, it, expect } from "vitest";
import { renderMarkdown } from "../src/lib/markdown";

// Which way each block of a post runs, when Arabic and English share one body.

const LRM = "\u200e";
const html = async (markdown: string) => (await renderMarkdown(markdown)).html;

describe("renderMarkdown text direction", () => {
  it("lets every paragraph choose its own side", async () => {
    const out = await html("دي فقرة عربي.\n\nAnd an English one.");
    expect(out).toContain('<p dir="rtl">');
    expect(out).toContain('<p dir="ltr">');
  });

  it("keeps an Arabic list on one side when an item opens in English", async () => {
    const out = await html(
      "المسار:\n\n1. أساسيات لينكس والترمينال\n2. Bash scripting: عشان تعمل automation\n3. شبكات",
    );
    expect(out).toContain('<ol dir="rtl">');
    expect(out).not.toMatch(/<li[^>]*dir=/);
  });

  it("leaves a list of English names on the side of the Arabic page around it", async () => {
    const out = await html("أشهر التوزيعات اللي بنرشحها للمبتدئين دلوقتي:\n\n- Ubuntu\n- Linux Mint");
    expect(out).toContain("<ul>");
    expect(out).not.toMatch(/<li[^>]*dir=/);
    expect(out).not.toContain(LRM);
  });

  it("turns an Arabic list on an English page as a whole", async () => {
    const out = await html(
      "A long English introduction to the list that follows it, in several words.\n\n- افتح الترمينال\n- اكتب الأمر",
    );
    expect(out).toContain('<ul dir="rtl">');
  });

  it("keeps the full stop of an English item with its sentence on an Arabic page", async () => {
    const out = await html(
      "الخطوات بالترتيب زي ما هي مكتوبة في التوثيق الرسمي للمشروع:\n\n1. Open the **terminal.**\n2. Run `ls .`\n3. Read the output.\n   - nested name",
    );
    expect(out).toContain(`terminal.${LRM}</strong>`);
    expect(out).toContain(`Read the output.${LRM}`);
    expect(out).not.toContain(`</code>${LRM}`);
  });

  it("adds nothing to an English page", async () => {
    const out = await html("Steps:\n\n1. Open the terminal.\n2. Read the output.");
    expect(out).toContain("<ol>");
    expect(out).not.toContain(LRM);
  });
});
