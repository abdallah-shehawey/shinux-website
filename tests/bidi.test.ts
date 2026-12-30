import { describe, it, expect } from "vitest";
import {
  bidiSegments,
  bodyDirection,
  detectDirection,
  directionRuns,
  englishPhrases,
  textDirection,
} from "../src/lib/bidi";
import { typingDirection } from "../src/lib/typing-direction";

// The rules every title, reply, notification and article follows for text that mixes
// Arabic, English and numbers. Most lines here are ones that were on the site.

describe("textDirection", () => {
  it.each([
    ["الـ Package Manager اللي بتنزل منه البرامج (زي apt في Ubuntu، أو dnf في Fedora)"],
    ["🚀 الحل السحري: Git LFS (Large File Storage)"],
    ["👉 دليل System Programming & ST Training"],
    ["🎮 Nobara (للعلم: اللي عامل Nobara هو نفسه اللي بيطوّر Proton-GE)"],
    ["AIO Runtimes: لتنزيل وتثبيت الحزم الناقصة في النظام (زي Visual C++ و .NET)"],
    ["Git يعني إيه؟"],
  ])("reads %s from the right", (line) => {
    expect(textDirection(line)).toBe("rtl");
  });

  it.each([
    ["Linux Administration"],
    ["The word كتاب means book"],
    ["🐧 Ubuntu"],
    ["Say السلام عليكم to the class and open a terminal"],
  ])("reads %s from the left", (line) => {
    expect(textDirection(line)).toBe("ltr");
  });

  it("does not count who the line is addressed to, or a link", () => {
    expect(textDirection("@abdelrahman-adwe شكرا")).toBe("rtl");
    expect(textDirection("https://github.com/abdallah-shehawey شوف ده")).toBe("rtl");
    expect(textDirection("me@example.com ابعتلي")).toBe("rtl");
  });

  it("says nothing about a line with no words", () => {
    for (const line of ["", "🔥🔥", "123", "50% - 60%", "@shehawey", "https://x.com/a"]) {
      expect(textDirection(line)).toBeNull();
    }
  });

  it("puts Arabic digits on their own on the right", () => {
    expect(textDirection("٠١٠٠ ١٢٣ ٤٥٦٧")).toBe("rtl");
  });

  it("needs only one Arabic word on a page that is already Arabic", () => {
    expect(textDirection("Docker و Podman")).toBe("ltr");
    expect(textDirection("Docker و Podman", "rtl")).toBe("rtl");
    expect(detectDirection("123", "rtl")).toBe("rtl");
  });
});

describe("bodyDirection", () => {
  it("does not let a log or a snippet turn an Arabic answer", () => {
    const log = "error: failed to start the service because the port is taken\n".repeat(6);
    expect(bodyDirection(`جرّب تقفل البرنامج اللي ماسك البورت ده الأول\n${log}`)).toBe("rtl");
    expect(bodyDirection("```bash\nsudo apt update and upgrade\n```\nوبعدها اعمل ريستارت")).toBe("rtl");
  });

  it("does not let a greeting turn an English one", () => {
    const text = "My laptop does not wake up after I close the lid, it only shows a black screen. ";
    expect(bodyDirection(`السلام عليكم\n${text.repeat(2)}`)).toBe("ltr");
  });
});

describe("directionRuns", () => {
  it("gives each line its side and loses nothing", () => {
    const text = "شوف الأمر ده\n\nsudo apt update\nوبعدين قولي\nحصل إيه";
    const runs = directionRuns(text);
    expect(runs.map((run) => run.dir)).toEqual(["rtl", "ltr", "rtl"]);
    expect(runs.map((run) => run.text).join("")).toBe(text);
  });

  it("keeps a line that is only a mention with the lines after it", () => {
    expect(directionRuns("@shehawey\nشكرا جدا")).toEqual([
      { text: "@shehawey\nشكرا جدا", dir: "rtl" },
    ]);
  });
});

describe("englishPhrases", () => {
  const broken = (line: string) =>
    englishPhrases(line)
      .filter((phrase) => phrase.broken)
      .map(({ start, end }) => line.slice(start, end));

  it.each([
    ["ليه C++ أحسن من C# في الـ Embedded؟", ["C++", "C#"]],
    ["فولدر .git ومجلد /etc/ و $HOME", [".git", "/etc/", "$HOME"]],
    ["الجهاز مش بيقفل 100% بسبب Fast Startup", ["100%"]],
    ["عند 60% - 80%).", ["60% - 80%"]],
    ["سعرها 250-550 جنيه", ["250-550"]],
    ["كلّمني على +20 100 123 4567 بالليل", ["+20 100 123 4567"]],
    ["نظام 64 bit وشاشة 5-inch", ["64 bit", "5-inch"]],
    ["استخدم الأوبشن --help أو -la", ["--help", "-la"]],
    ["نادي على main() من هنا", ["main()"]],
    ["قال @someone كلام", ["@someone"]],
  ])("holds together what the browser would take apart in %s", (line, expected) => {
    expect(broken(line)).toEqual(expected);
  });

  it.each([
    ["TypeRacer: سباق كتابة"],
    ["الـ Desktop Environment (DE) مش التوزيعة"],
    ["نزّل Ubuntu 24.04 LTS (Noble Numbat) النهارده"],
    ["الساعة 12:30 يوم 2026/12/30"],
    ["10. الإغلاق الصحيح للجهاز (Shutdown vs Force Shutdown)"],
    ["بروتوكول TCP/IP و node.js."],
    ["استخدم \"VS Code\" - هو أسهل"],
  ])("leaves %s to the browser", (line) => {
    expect(broken(line)).toEqual([]);
  });
});

describe("bidiSegments", () => {
  it("keeps an English line on an Arabic side, its icon where a bullet would be", () => {
    expect(bidiSegments("🔹 Git & GitHub", "rtl")).toEqual([
      { text: "🔹 " },
      { text: "Git & GitHub", dir: "ltr" },
    ]);
  });

  it("isolates Arabic on an English line, so a number after it stays put", () => {
    expect(bidiSegments("Asked by محمد علي 3 days ago", "ltr")).toEqual([
      { text: "Asked by " },
      { text: "محمد علي", dir: "rtl" },
      { text: " 3 days ago" },
    ]);
  });

  it("leaves a line in one language alone", () => {
    expect(bidiSegments("Bash scripting, from zero", "ltr")).toEqual([
      { text: "Bash scripting, from zero" },
    ]);
  });
});

describe("typingDirection", () => {
  it("types an Arabic reply on the right though it opens with a mention", () => {
    expect(typingDirection("@shehawey شكرا").dir).toBe("rtl");
    expect(typingDirection("Ubuntu مش راضي يشتغل").dir).toBe("rtl");
  });

  it("lets the browser go line by line when the lines disagree, or say nothing", () => {
    expect(typingDirection("شوف ده\nsudo apt update")).toEqual({ dir: "auto" });
  });

  it("leaves an empty box on the side of the page around it", () => {
    expect(typingDirection("").dir).toBeUndefined();
    expect(typingDirection(" \n").dir).toBeUndefined();
  });
});
