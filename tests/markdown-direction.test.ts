import { describe, it, expect } from "vitest";
import { renderMarkdown, type RenderOptions } from "../src/lib/markdown";

// Which way each block of a post runs, when Arabic and English share one body.

const html = async (markdown: string, options?: RenderOptions) =>
  (await renderMarkdown(markdown, options)).html;

/** Enough Arabic around a block to make the page it is on an Arabic one. */
const ARABIC = "الخطوات بالترتيب زي ما هي مكتوبة في التوثيق الرسمي للمشروع:\n\n";

describe("paragraphs", () => {
  it("lets every paragraph choose its own side", async () => {
    const out = await html("دي فقرة عربي.\n\nAnd an English one.");
    expect(out).toContain('<p dir="rtl">دي فقرة عربي.</p>');
    expect(out).toContain('<p dir="ltr">And an English one.</p>');
  });

  it("reads an Arabic sentence that opens with an English name as Arabic", async () => {
    const out = await html(`${ARABIC}Docker و Podman`);
    expect(out).toContain('<p dir="rtl">Docker و Podman</p>');
  });

  it("does not count code, a mention or a link's address as words", async () => {
    const out = await html(
      "`ls -la` بيعمل إيه؟\n\n@shehawey شكرا يا هندسة\n\nhttps://example.com/some/long/path شوف ده",
      { mentions: ["shehawey"] },
    );
    expect(out.match(/<p dir="rtl">/g)).toHaveLength(3);
    expect(out).not.toContain('<p dir="ltr">');
  });

  it("leaves a paragraph with no words of its own on the page's side", async () => {
    const out = await html(`${ARABIC}\`sudo apt update\`\n\n🔥🔥`);
    expect(out).toContain("<p><code>sudo apt update</code></p>");
    expect(out).toContain("<p>🔥🔥</p>");
  });

  it("gives each line its own side where Enter starts a new one", async () => {
    const out = await html("أنا بشغّل الأمر ده\nIt prints an error\nأعمل إيه؟", { breaks: true });
    expect(out).toContain('<span class="bidi-line" dir="rtl">أنا بشغّل الأمر ده</span>');
    expect(out).toContain('<span class="bidi-line" dir="ltr">It prints an error</span>');
    expect(out).toContain('<span class="bidi-line" dir="rtl">أعمل إيه؟</span>');
    expect(out).not.toContain("<br>");
  });

  it("keeps lines of one language in one paragraph", async () => {
    const out = await html("سطر أول\nسطر تاني", { breaks: true });
    expect(out).toMatch(/<p dir="rtl">سطر أول<br>\s*سطر تاني<\/p>/);
  });
});

describe("headings and labels", () => {
  it("reads a heading that opens in Arabic as Arabic, however long its English part", async () => {
    const out = await html(`${ARABIC}## الحل السحري: Git LFS (Large File Storage)`);
    expect(out).toMatch(/<h2 [^>]*dir="rtl"/);
    expect(out).not.toContain("<bdi");
  });

  it("keeps an English heading on the side of the Arabic article around it", async () => {
    const out = await html(`${ARABIC}### 🔹 Git & GitHub`);
    expect(out).toMatch(/<h3 [^>]*dir="rtl"><a [^>]*>🔹 <bdi dir="ltr">Git &#x26; GitHub<\/bdi><\/a>/);
  });

  it("never puts a link inside another link", async () => {
    const out = await html(`${ARABIC}### A- [Learn C++](https://example.com) 🔗`);
    expect(out).toMatch(
      /dir="rtl"><bdi dir="ltr">A- <a href="https:\/\/example.com">Learn C\+\+<\/a> 🔗<\/bdi><\/h3>/,
    );
  });

  it("keeps a callout's label on the side of the callout", async () => {
    const out = await html(`${ARABIC}> **Tip:** افصل الشاحن مرة كل شهر`);
    expect(out).toContain('<blockquote class="admonition admonition-tip" dir="rtl">');
    expect(out).toContain('<p class="admonition-title"><bdi dir="ltr">Tip</bdi></p>');
  });
});

describe("lists, quotes and tables", () => {
  it("keeps an Arabic list on one side when an item opens in English", async () => {
    const out = await html(
      "المسار:\n\n1. أساسيات لينكس والترمينال\n2. Bash scripting: عشان تعمل automation\n3. شبكات",
    );
    expect(out).toContain('<ol dir="rtl">');
    expect(out).toContain("<li>Bash scripting: عشان تعمل automation</li>");
  });

  it("leaves a list of English names on the side of the Arabic page around it", async () => {
    const out = await html("أشهر التوزيعات اللي بنرشحها للمبتدئين دلوقتي:\n\n- Ubuntu\n- Linux Mint");
    expect(out).toContain('<ul dir="rtl">');
    expect(out).toContain('<li><bdi dir="ltr">Linux Mint</bdi></li>');
  });

  it("puts an English list under an English paragraph on that paragraph's side", async () => {
    const out = await html(
      `${ARABIC}${ARABIC}What the course covers:\n\n- Timers\n- Interrupts`,
    );
    expect(out).toContain('<ul dir="ltr">');
  });

  it("turns an Arabic list on an English page as a whole", async () => {
    const out = await html(
      "A long English introduction to the list that follows it, in several words.\n\n- افتح الترمينال\n- اكتب الأمر",
    );
    expect(out).toContain('<ul dir="rtl">');
    expect(out).toContain("<li>افتح الترمينال</li>");
  });

  it("keeps an English item's punctuation with its sentence on an Arabic page", async () => {
    const out = await html(
      `${ARABIC}1. Open the **terminal.**\n2. Run \`ls .\`\n3. Read the output.\n   - nested name`,
    );
    expect(out).toContain('<li><bdi dir="ltr">Open the <strong>terminal.</strong></bdi></li>');
    expect(out).toContain('<li><bdi dir="ltr">Read the output.</bdi>\n<ul>');
  });

  it("turns a quote with its bar when what it quotes reads the other way", async () => {
    expect(await html(`${ARABIC}> The quieter you become, the more you hear.`)).toContain(
      '<blockquote dir="ltr">',
    );
    expect(await html("A quote from the talk, word for word:\n\n> لينكس مش صعب")).toContain(
      '<blockquote dir="rtl">',
    );
  });

  it("keeps a table's cells in line and lets each read its own way", async () => {
    const out = await html(`${ARABIC}| الأمر | بيعمل إيه |\n|---|---|\n| Disk usage. | مساحة الهارد |`);
    expect(out).toContain('<table dir="rtl">');
    expect(out).toContain('<td><bdi dir="ltr">Disk usage.</bdi></td>');
    expect(out).toContain("<td>مساحة الهارد</td>");
  });

  it("adds nothing to an English page", async () => {
    const out = await html(
      "## Steps\n\n1. Open the terminal, on `C:`.\n2. Read the output (50%).\n\n> **Note:** C++ too.",
    );
    expect(out).toContain("<ol>");
    expect(out).not.toMatch(/<bdi|dir="rtl"/);
  });
});

describe("English and numbers inside an Arabic line", () => {
  it("holds a name together with the symbol at its edge", async () => {
    const out = await html("اتعلم C++ الأول، وبعدين افتح فولدر .git وشوف $HOME فيه إيه");
    expect(out).toContain('<bdi dir="ltr">C++</bdi>');
    expect(out).toContain('<bdi dir="ltr">.git</bdi>');
    expect(out).toContain('<bdi dir="ltr">$HOME</bdi>');
  });

  it("holds percentages, ranges and phone numbers together", async () => {
    const out = await html("خليها بين 60% - 80% وسعرها 250-550 جنيه وكلّمني على +20 100 123 4567 بالليل");
    expect(out).toContain('<bdi dir="ltr">60% - 80%</bdi>');
    expect(out).toContain('<bdi dir="ltr">250-550</bdi>');
    expect(out).toContain('<bdi dir="ltr">+20 100 123 4567</bdi>');
  });

  it("keeps code with the English words beside it", async () => {
    const out = await html("الـ `apt` package manager بتاع أوبنتو");
    expect(out).toContain('<bdi dir="ltr"><code>apt</code> package manager</bdi>');
  });

  it("leaves code alone in an Arabic sentence, the stylesheet isolates it", async () => {
    const out = await html("افتح بارتشن `C:` من هناك");
    expect(out).toContain('<p dir="rtl">افتح بارتشن <code>C:</code> من هناك</p>');
  });

  it("leaves the sentence's own punctuation outside the phrase", async () => {
    const out = await html("**TypeRacer:** سباق كتابة (زي 10FastFingers)، وأونلاين.");
    expect(out).toContain("<strong>TypeRacer:</strong> سباق كتابة (زي 10FastFingers)");
    expect(out).not.toContain("<bdi");
  });

  it("puts the direction on a link that is all address", async () => {
    const out = await html("الموقع الرسمي: https://distrosea.com/");
    expect(out).toContain('<a href="https://distrosea.com/" dir="ltr">https://distrosea.com/</a>');
  });
});
