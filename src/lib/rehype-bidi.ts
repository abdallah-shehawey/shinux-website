import type { Element, ElementContent, Root, RootContent } from "hast";
import { toString as hastToString } from "hast-util-to-string";
import {
  type Direction,
  DirectionTally,
  englishPhrases,
  LEADING_ICON,
  rtlPhrases,
  textDirection,
} from "./bidi";

// Gives every part of a rendered body its direction. The rules for a line of text
// are in bidi.ts; this file says which side each kind of block sits on.
//
// - A paragraph takes its own side, and each line of it does when Enter was pressed
//   between them and they are in different languages.
// - A heading, a list item, a table cell and a callout's label sit where the page
//   sits. An English one on an Arabic page keeps its place and reads left to right.
// - A list, a quote and a table turn as a whole, bullets, bar and columns included,
//   when what they hold reads the other way.
// - Inline code, a mention, a link's address and an English phrase with a symbol at
//   its edge are held together (see englishPhrases).
//
// Code blocks are left out: globals.css forces them left to right.
//
// Runs AFTER rehype-sanitize, which would strip the attributes set here.

type Parent = Root | Element;
type Child = RootContent | ElementContent;

const LISTS = new Set(["ul", "ol"]);
const HEADINGS = new Set(["h1", "h2", "h3", "h4", "h5", "h6"]);
const BLOCKS = new Set([
  ...LISTS,
  ...HEADINGS,
  "p", "li", "blockquote", "table", "thead", "tbody", "tr", "td", "th",
  "pre", "figure", "div", "section", "hr",
]);

const isElement = (node: Child): node is Element => node.type === "element";
const isBlock = (node: Child) => isElement(node) && BLOCKS.has(node.tagName);
const isMention = (node: Element) =>
  node.tagName === "a" && [node.properties?.className].flat().includes("mention");

function setDir(node: Element, dir: Direction) {
  node.properties = { ...node.properties, dir };
}

const isolated = (children: ElementContent[], dir: Direction): Element => ({
  type: "element",
  tagName: "bdi",
  properties: { dir },
  children,
});

// ---- Text of a block ---------------------------------------------------------

/** Stands for something that is neither English nor Arabic: a picture, a mention. */
const OBJECT = "\ufffc";

/**
 * The text of some inline nodes, one character per character of theirs, so that a
 * place in it is a place in them. Code counts as an English word when phrases are
 * looked for ("`apt` package manager" is one phrase) and as nothing at all when a
 * direction is ("`ls` بيعمل إيه" is Arabic).
 */
function inlineText(nodes: Child[], code: "word" | "nothing"): string {
  let out = "";
  for (const node of nodes) {
    if (node.type === "text") out += node.value;
    else if (!isElement(node) || isBlock(node)) continue;
    else if (node.tagName === "br") out += "\n";
    else if (node.tagName === "code") {
      out += (code === "word" ? "a" : " ").repeat(hastToString(node).length);
    } else if (node.tagName === "img" || node.tagName === "input") out += OBJECT;
    else if (isMention(node)) out += OBJECT.repeat(hastToString(node).length);
    else out += inlineText(node.children, code);
  }
  return out;
}

const directionOf = (nodes: Child[], page?: Direction) =>
  textDirection(inlineText(nodes, "nothing"), page);

/** The direction most of the text under `nodes` reads in, counted block by block. */
function overallDirection(nodes: Child[]): Direction | null {
  const tally = new DirectionTally();
  const count = (children: Child[]) => {
    for (const line of inlineText(children, "nothing").split("\n")) tally.add(line);
    for (const child of children) {
      if (isElement(child) && child.tagName !== "pre" && isBlock(child)) count(child.children);
    }
  };

  count(nodes);
  return tally.result;
}

// ---- Isolating a phrase ------------------------------------------------------

/**
 * Puts the characters from `start` to `end` of a run of inline nodes in one <bdi>.
 * Goes down into an element that holds the whole phrase. False when it cannot be
 * done: the phrase starts in the middle of one element and ends outside it.
 */
function isolateRange(
  nodes: ElementContent[],
  start: number,
  end: number,
  dir: Direction,
): boolean {
  let at = 0;
  let from = -1;
  let to = -1;
  for (let i = 0; i < nodes.length; i++) {
    const node = nodes[i];
    const length = inlineText([node], "word").length;
    const nodeEnd = at + length;
    if (length > 0 && nodeEnd > start && at < end) {
      const whole = start <= at && end >= nodeEnd;
      if (!whole && isElement(node)) {
        return (
          at <= start &&
          nodeEnd >= end &&
          node.tagName !== "code" &&
          isolateRange(node.children, start - at, end - at, dir)
        );
      }
      if (!whole && node.type === "text") {
        // Cut the text where the phrase starts and ends, then look at it again.
        const cuts = [start - at, end - at].filter((cut) => cut > 0 && cut < length);
        const pieces = [0, ...cuts].map((cut, n) => node.value.slice(cut, cuts[n]));
        nodes.splice(i, 1, ...pieces.map((value) => ({ type: "text" as const, value })));
        i--;
        continue;
      }
      if (from < 0) from = i;
      to = i;
    }
    at = nodeEnd;
  }
  if (from < 0) return false;

  const phrase = nodes.slice(from, to + 1);
  const only = phrase.length === 1 && isElement(phrase[0]) ? phrase[0] : null;
  // Code and mentions are isolated by the stylesheet already, and a link or a bold
  // phrase can carry the direction itself.
  if (only && (only.tagName === "code" || isMention(only))) return true;
  if (only) setDir(only, dir);
  else nodes.splice(from, phrase.length, isolated(phrase, dir));
  return true;
}

/** Holds together the phrases of `children`, inline content of a block that runs `dir`. */
function isolatePhrasesIn(children: ElementContent[], dir: Direction) {
  const text = inlineText(children, "word");
  if (dir === "ltr") {
    for (const { start, end } of rtlPhrases(text).reverse()) {
      isolateRange(children, start, end, "rtl");
    }
    return;
  }
  // Inline code is cut off from the words beside it, so a phrase with code in it is
  // isolated too, or "`apt` package manager" would have its two halves swapped.
  const plain = inlineText(children, "nothing");
  for (const { start, end, broken } of englishPhrases(text).reverse()) {
    const hasCode = plain.slice(start, end) !== text.slice(start, end);
    if (broken || hasCode) isolateRange(children, start, end, "ltr");
  }
}

// ---- Blocks ------------------------------------------------------------------

/** A block's inline children, cut at each <br>. The breaks themselves are left out. */
function linesOf(children: ElementContent[]): ElementContent[][] {
  const lines: ElementContent[][] = [[]];
  for (const child of children) {
    if (isElement(child) && child.tagName === "br") lines.push([]);
    else lines.at(-1)!.push(child);
  }
  return lines;
}

/** A block that sits on `side` whatever its own language is. */
function fixedSide(block: Element, side: Direction) {
  const out: ElementContent[] = [];
  let run: ElementContent[] = [];

  const flush = () => {
    linesOf(run).forEach((line, i) => {
      if (i > 0) out.push({ type: "element", tagName: "br", properties: {}, children: [] });
      const own = directionOf(line, side);
      if (!own || own === side) {
        isolatePhrasesIn(line, side);
        out.push(...line);
        return;
      }
      // What opens the line like a bullet (an emoji, a task's checkbox) stays on the
      // block's side, and the words after it are isolated in one piece.
      const text = inlineText(line, "word");
      const icon = LEADING_ICON.exec(text)?.[0].length ?? 0;
      const end = text.trimEnd().length;
      if (!isolateRange(line, icon, end, own)) isolateRange(line, 0, text.length, own);
      out.push(...line);
    });
    run = [];
  };

  for (const child of block.children) {
    if (isBlock(child)) {
      flush();
      out.push(child);
    } else if (child.type === "text" && child.value.trim() === "" && run.length === 0) {
      out.push(child);
    } else run.push(child);
  }
  if (run.length) flush();
  block.children = out;
}

/** A paragraph: its own side, line by line when its lines disagree. */
function ownSide(block: Element, page: Direction) {
  const lines = linesOf(block.children);
  const dirs = lines.map((line) => directionOf(line, page));
  const known = new Set(dirs.filter((dir) => dir !== null));

  if (known.size < 2) {
    const [dir] = known;
    if (dir) setDir(block, dir);
    isolatePhrasesIn(block.children, dir ?? page);
    return;
  }

  const out: ElementContent[] = [];
  let open = dirs.find((dir) => dir !== null)!;
  let group: ElementContent[] = [];
  const flush = () => {
    if (group.length === 0) return;
    isolatePhrasesIn(group, open);
    out.push({
      type: "element",
      tagName: "span",
      properties: { className: ["bidi-line"], dir: open },
      children: group,
    });
    group = [];
  };
  lines.forEach((line, i) => {
    const dir = dirs[i] ?? open;
    if (dir !== open) {
      flush();
      open = dir;
      if (line[0]?.type === "text") line[0].value = line[0].value.trimStart();
    } else if (i > 0) {
      group.push({ type: "element", tagName: "br", properties: {}, children: [] });
    }
    group.push(...line);
  });
  flush();
  block.children = out;
}

/** The side of a list, a quote or a table. */
function groupSide(node: Element, page: Direction, before: Element | null): Direction {
  const own = overallDirection(node.children) ?? page;
  if (own === page || page === "ltr" || node.tagName === "blockquote") return own;
  // English names under an Arabic sentence ("أشهر التوزيعات: Ubuntu, Mint") are part
  // of the Arabic text. Under an English paragraph they are part of that.
  return before?.tagName === "p" && before.properties?.dir === "ltr" ? own : page;
}

function walk(parent: Parent, page: Direction) {
  const inItem = parent.type === "element" && parent.tagName === "li";
  let before: Element | null = null;
  for (const node of parent.children) {
    if (!isElement(node)) continue;
    const { tagName } = node;

    if (tagName === "p") {
      const isLabel = [node.properties?.className].flat().includes("admonition-title");
      if (inItem || isLabel) fixedSide(node, page);
      else ownSide(node, page);
    } else if (HEADINGS.has(tagName)) {
      if (page === "rtl") setDir(node, page);
      fixedSide(node, page);
    } else if (tagName === "td" || tagName === "th") {
      fixedSide(node, page);
    } else if (LISTS.has(tagName) || tagName === "blockquote" || tagName === "table") {
      const side = groupSide(node, page, before);
      // Written out on an Arabic page too: the element around the body is somebody
      // else's, and may have worked its own direction out from less text.
      if (side !== page || (side === "rtl" && !inItem)) setDir(node, side);
      walk(node, side);
    } else if (tagName === "li") {
      fixedSide(node, page);
      walk(node, page);
    } else if (tagName !== "pre" && isBlock(node)) {
      walk(node, page);
    }
    before = node;
  }
}

export default function rehypeBidi() {
  return (tree: Root) => walk(tree, overallDirection(tree.children) ?? "ltr");
}
