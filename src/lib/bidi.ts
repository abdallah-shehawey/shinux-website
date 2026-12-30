// Which way a piece of text runs, and which parts of it have to be held together.
//
// Arabic and English share almost every line on this site, and a browser left to
// itself gets three things wrong. It reads a line's direction off its very first
// letter, so an Arabic sentence that opens with "Ubuntu" is laid out as English.
// It lets a symbol at the edge of an English word cross to the other side of it,
// so "C++" comes out as "++C" and ".git" as "git.". And it gives a paragraph one
// direction, though a chat message can switch language at every line.
//
// Everything here is plain text in, plain data out. src/lib/markdown.ts applies it
// to rendered bodies, src/components/BidiText.tsx to titles, names and replies, and
// src/lib/typing-direction.ts to a box somebody is typing in.

import { MENTION_PATTERN } from "./mentions";

export type Direction = "rtl" | "ltr";

// Hebrew, Arabic, Syriac, Thaana and the Arabic presentation forms.
const RTL_RANGE = "\\u0590-\\u08ff\\ufb1d-\\ufdff\\ufe70-\\ufefc";
const RTL_LETTER = new RegExp(`(?=\\p{L})[${RTL_RANGE}]`, "u");
const LETTER = /\p{L}/u;
const WORD = /[\p{L}\p{M}\p{N}]+/gu;
/** ٠١٢٣ and ۰۱۲۳ — the digits that only ever belong to an Arabic or Persian line. */
const EASTERN_DIGIT = /[\u0660-\u0669\u06f0-\u06f9]/;
const URL_OR_EMAIL = /(?:https?:\/\/|www\.)\S+|[\w.+-]+@[\w-]+\.[\w.-]+/gi;

export const hasRtl = (text: string) => RTL_LETTER.test(text);

/** An address or an @handle is a name for something, not a word of the sentence. */
const withoutNames = (text: string) =>
  text.replace(URL_OR_EMAIL, " ").replace(MENTION_PATTERN, "$1 ");

/**
 * The direction one line of text reads in, or null when nothing in it says:
 * an emoji, a number, a link or a mention on its own takes the side of whatever
 * is around it.
 *
 * - Arabic opening letter: the line is Arabic, however many English terms follow.
 *   "الحل السحري: Git LFS (Large File Storage)" is an Arabic heading.
 * - English opening letter: English, unless most of the WORDS are Arabic. Words,
 *   not letters, because technical terms are long and Arabic words are short.
 * - `page: "rtl"` is for a line inside a body that is already known to be Arabic.
 *   There, one Arabic word is enough: "Docker و Podman" is an Arabic sentence that
 *   opens with a product's name.
 */
export function textDirection(text: string, page?: Direction): Direction | null {
  let first: Direction | null = null;
  let rtl = 0;
  let ltr = 0;
  for (const [word] of withoutNames(text).matchAll(WORD)) {
    const letter = LETTER.exec(word)?.[0];
    if (!letter) continue;
    const dir = RTL_LETTER.test(letter) ? "rtl" : "ltr";
    first ??= dir;
    if (dir === "rtl") rtl++;
    else ltr++;
  }
  if (first === null) return EASTERN_DIGIT.test(text) ? "rtl" : null;
  if (first === "ltr" && rtl > (page === "rtl" ? 0 : ltr)) return "rtl";
  return first;
}

/** The same, for a block that has to be given one: with no words it takes the page's. */
export const detectDirection = (text: string, page: Direction = "ltr"): Direction =>
  textDirection(text, page) ?? page;

/** Counts how much of a post reads each way, a line at a time. */
export class DirectionTally {
  private first: Direction | null = null;
  private words = { rtl: 0, ltr: 0 };

  add(line: string) {
    const dir = textDirection(line);
    if (!dir) return;
    this.first ??= dir;
    this.words[dir] += line.match(WORD)?.length ?? 0;
  }

  /**
   * The language with more words, except that a post which opens in Arabic is Arabic
   * even when an English log ten times its length is pasted under it. A greeting in
   * front of an English post is less than that, and does not turn it.
   */
  get result(): Direction | null {
    const { rtl, ltr } = this.words;
    if (this.first === "rtl" && rtl * 10 >= ltr) return "rtl";
    return rtl === ltr ? this.first : rtl > ltr ? "rtl" : "ltr";
  }
}

const CODE = /```[\s\S]*?(?:```|$)|`[^`\n]*`/g;

/** The side a whole post belongs on: its avatar, its bubble, its list bullets. Code
 *  in it has no say. */
export function bodyDirection(text: string): Direction {
  const tally = new DirectionTally();
  for (const line of text.replace(CODE, " ").split("\n")) tally.add(line);
  return tally.result ?? "ltr";
}

/** The side a question's card and page are laid out from. */
export const questionSide = (title: string, locale: string): Direction =>
  locale === "ar" ? "rtl" : detectDirection(title);

/**
 * Plain text cut into stretches that run the same way, line by line. Every newline
 * is kept, on the line it ends, so joining the pieces gives the text back. A line
 * with no direction of its own stays with the lines before it.
 */
export function directionRuns(text: string): { text: string; dir: Direction }[] {
  const runs: { text: string; dir: Direction }[] = [];
  const base = bodyDirection(text);
  let open: Direction | null = null;
  for (const line of text.match(/[^\n]*\n|[^\n]+$/g) ?? []) {
    const dir = textDirection(line);
    const last = runs.at(-1);
    if (last && (dir === null || dir === open || open === null)) {
      last.text += line;
      if (dir) last.dir = open = dir;
    } else {
      runs.push({ text: line, dir: dir ?? base });
      open = dir;
    }
  }
  return runs;
}

export interface Phrase {
  start: number;
  end: number;
}

export interface EnglishPhrase extends Phrase {
  /** The browser would take it apart on an Arabic line. */
  broken: boolean;
}

const OPENERS = "([{<\"'“‘«*";
const CLOSERS = ")]}>\"'”’»*";
const OPENER_OF: Record<string, string> = { ")": "(", "]": "[", "}": "{", ">": "<" };
const SENTENCE_END = /[.,:;!?…]/;
/** What can belong to a word it touches: `.git`, `$HOME`, `@user`, `C++`, `50%`. */
const JOINED_BEFORE = /[.$#@/~\\+\-_&%*<>=]/;
const JOINED_AFTER = /[+#%$/*_°\-&=<>]/;
const ALPHANUMERIC = /[\p{L}\p{N}]/u;

const count = (text: string, char: string) => text.split(char).length - 1;

/** Drops what belongs to the sentence around an English phrase, not to the phrase. */
function trimPhrase(text: string, start: number, end: number): Phrase | null {
  for (;;) {
    const phrase = text.slice(start, end);
    if (!ALPHANUMERIC.test(phrase)) return null;
    const head = phrase[0];
    const tail = phrase.at(-1)!;

    const opens = OPENERS.indexOf(head);
    if (opens >= 0) {
      // "(GPU)" loses both, "(GPU" loses one, and "<T>x" keeps its own.
      if (tail === CLOSERS[opens]) {
        start++;
        end--;
        continue;
      }
      if (!phrase.slice(1).includes(CLOSERS[opens])) {
        start++;
        continue;
      }
    }
    const closes = CLOSERS.indexOf(tail);
    if (closes >= 0) {
      const opener = OPENER_OF[tail];
      if (opener ? count(phrase, opener) < count(phrase, tail) : count(phrase, tail) % 2 === 1) {
        end--;
        continue;
      }
    }
    if (SENTENCE_END.test(tail)) {
      end--;
      continue;
    }
    // A dash or a slash standing on its own joins two parts of the sentence; one
    // touching the word is part of the word.
    if (!ALPHANUMERIC.test(head) && !OPENERS.includes(head)) {
      if (!JOINED_BEFORE.test(head) || /\s/.test(phrase[1])) {
        start++;
        continue;
      }
    }
    if (!ALPHANUMERIC.test(tail) && !CLOSERS.includes(tail)) {
      if (!JOINED_AFTER.test(tail) || /\s/.test(phrase.at(-2)!)) {
        end--;
        continue;
      }
    }
    return { start, end };
  }
}

/** "Git LFS (Large File Storage)", "printf(x)" — the browser pairs brackets that have
 *  something in them, but not "main()". */
const CLOSED_BRACKET = /\p{L}.*[([{][^)\]}]*[\p{L}\p{N}][^()[\]{}]*[)\]}]$/u;
const PLAIN_NUMBER = /^\d+(?:[.,:/]\d+)*(?:$|\p{L}+(?:$|[^\p{N}]))/u;

/**
 * The English phrases of an Arabic line, each marked with whether the browser would
 * take it apart. It does that to two kinds, and each has to be isolated as one
 * left-to-right piece:
 *
 * - a symbol at its edge: "C++", "main()", ".git", "$HOME", "50%", "/etc/", "@someone";
 * - a number at its start that something other than a letter follows: "64 bit",
 *   "250-550", "+20 100 123 4567", "5-inch".
 *
 * Everything else ("Ubuntu 24.04", "TCP/IP", "24:00") already comes out whole.
 */
export function englishPhrases(text: string): EnglishPhrase[] {
  const found: EnglishPhrase[] = [];
  // An English full stop, comma or colon with a space after it ends a phrase; so
  // does any character of the Arabic script, its own comma and digits included.
  const pattern = new RegExp(`(?:(?![.,:;!?…]\\s)[^${RTL_RANGE}\\u200e\\u200f\\ufffc\\n])+`, "gu");
  for (const match of text.matchAll(pattern)) {
    const phrase = trimPhrase(text, match.index, match.index + match[0].length);
    if (!phrase) continue;
    const words = text.slice(phrase.start, phrase.end);
    const edges =
      (!ALPHANUMERIC.test(words[0]) && !OPENERS.includes(words[0])) ||
      !(/[\p{L}\p{N}]$/u.test(words) || CLOSED_BRACKET.test(words));
    const broken = edges || (/^\d/.test(words) && !PLAIN_NUMBER.test(words));
    found.push({ ...phrase, broken });
  }
  return found;
}

/** The Arabic phrases of an English line: held together so that a number written
 *  after one does not cross to its other side. */
export function rtlPhrases(text: string): Phrase[] {
  const letter = `(?=\\p{L})[${RTL_RANGE}]`;
  const pattern = new RegExp(`${letter}(?:[${RTL_RANGE}\\s]*[${RTL_RANGE}])?`, "gu");
  return [...text.matchAll(pattern)].map((m) => ({ start: m.index, end: m.index + m[0].length }));
}

export interface Segment {
  text: string;
  /** Set on a piece that has to be isolated, with the direction it runs in. */
  dir?: Direction;
}

/** Plain text of a block that runs `dir`, with the phrases to isolate picked out. */
export function isolatePhrases(text: string, dir: Direction): Segment[] {
  const phrases =
    dir === "rtl" ? englishPhrases(text).filter((phrase) => phrase.broken) : rtlPhrases(text);
  const segments: Segment[] = [];
  let cursor = 0;
  for (const { start, end } of phrases) {
    if (start > cursor) segments.push({ text: text.slice(cursor, start) });
    segments.push({ text: text.slice(start, end), dir: dir === "rtl" ? "ltr" : "rtl" });
    cursor = end;
  }
  if (cursor < text.length) segments.push({ text: text.slice(cursor) });
  return segments;
}

/** An emoji that opens a line stands where a bullet would, on the block's own side. */
export const LEADING_ICON = /^[\p{Extended_Pictographic}\u200d\ufe0f\ufffc\s]+/u;

/** The same for a whole line whose side is fixed: a line in the other language
 *  keeps the side and is isolated in one piece. */
export function bidiSegments(line: string, side: Direction): Segment[] {
  const own = textDirection(line, side);
  if (!own || own === side) return isolatePhrases(line, side);
  const icon = LEADING_ICON.exec(line)?.[0] ?? "";
  const words = { text: line.slice(icon.length), dir: own };
  return icon ? [{ text: icon }, words] : [words];
}
