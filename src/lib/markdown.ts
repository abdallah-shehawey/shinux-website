import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import path from "node:path";
import { unified } from "unified";
import remarkParse from "remark-parse";
import remarkGfm from "remark-gfm";
import remarkRehype from "remark-rehype";
import rehypeSanitize, { defaultSchema } from "rehype-sanitize";
import type { Schema } from "hast-util-sanitize";
import rehypeSlug from "rehype-slug";
import rehypeAutolinkHeadings from "rehype-autolink-headings";
import rehypeShiki from "@shikijs/rehype";
import type { BundledLanguage } from "shiki";
import rehypeStringify from "rehype-stringify";
import { visit } from "unist-util-visit";
import { toString as hastToString } from "hast-util-to-string";
import type { Root, Element, RootContent, Text } from "hast";
import type {
  Root as MdastRoot,
  Parent as MdastParent,
  Code as MdastCode,
  PhrasingContent,
  Text as MdastText,
} from "mdast";
import { detectDirection, hasRtl } from "./bidi";
import { MENTION_PATTERN } from "./mentions";

// ------------------------------------------------------------------------------
// Reusable Markdown → sanitized HTML pipeline.
//
// Deliberately standalone and content-source agnostic: it takes a Markdown
// STRING and returns an HTML string + a table of contents. It works the same
// for Markdown read from files (articles) or from the database later (user
// questions/answers) — see spec §12. Pass `sanitize: true` for untrusted input.
// ------------------------------------------------------------------------------

export interface TocItem {
  id: string;
  text: string;
  depth: 2 | 3;
}

export interface RenderedMarkdown {
  html: string;
  toc: TocItem[];
}

export interface RenderOptions {
  // Sanitize the HTML (strip raw HTML, scripts, iframes, …). Default: true.
  // Keep it ON for anything a user can submit.
  sanitize?: boolean;
  // Handles that resolve to a real account. Every `@handle` in this list becomes
  // a link to /u/<handle>; anything else stays literal text, so a typo'd or
  // deleted mention never renders as a link into nowhere. Callers resolve the
  // list against profiles_public — see resolveMentionHandles in questions.ts.
  mentions?: string[];
  // Treat a single newline as a line break, the way a chat box does. Markdown
  // normally folds one into a space, which is right for an article written in
  // Markdown and wrong for a question typed into a comment box — the writer
  // pressed Enter and expects a new line. On for Q&A, off for articles.
  breaks?: boolean;
  // Lift a section's lone picture out of the text flow and set it in a column
  // beside the prose — see rehypeSectionSplit(). On for articles and lessons,
  // which are written in `---`-delimited sections; off for Q&A, where a body
  // is a few paragraphs with no section structure to split on.
  sideBySideImages?: boolean;
}

// Sanitize schema based on the GitHub-safe default, extended just enough to keep
// heading ids (for anchors/TOC) and code language classes (for Shiki).
const sanitizeSchema: Schema = {
  ...defaultSchema,
  tagNames: [...(defaultSchema.tagNames ?? []), "div"],
  attributes: {
    ...defaultSchema.attributes,
    "*": [...(defaultSchema.attributes?.["*"] ?? []), "id", "className"],
    code: [
      ...(defaultSchema.attributes?.code ?? []),
      ["className", /^language-./] as [string, RegExp],
    ],
    // Admonition classes set by rehypeAdmonitions() above.
    blockquote: [
      ...(defaultSchema.attributes?.blockquote ?? []),
      ["className", /^admonition(-\w+)?$/] as [string, RegExp],
    ],
    p: [...(defaultSchema.attributes?.p ?? []), ["className", "admonition-title"] as [string, string]],
    // The GitHub default gives <a> its own className rule (footnote backrefs
    // only), and a tag-specific rule wins over the "*" one above — so the two
    // classes this pipeline puts on links have to be listed here or they are
    // silently dropped from every sanitized body.
    a: [
      // The default's own className rule has to be REPLACED, not appended to:
      // the first entry for a property is the one that applies, so leaving
      // ["className", "data-footnote-backref"] in front would keep dropping
      // everything else.
      ...(defaultSchema.attributes?.a ?? []).filter(
        (attr) => !(Array.isArray(attr) && attr[0] === "className"),
      ),
      ["className", "data-footnote-backref", "mention", "heading-anchor"] as [
        string,
        ...string[],
      ],
    ],
    // Tab-group wrappers set by remarkCodeTabs() below.
    div: [
      ...(defaultSchema.attributes?.div ?? []),
      ["className", "code-tabs"] as [string, string],
      "dataTabTitles",
    ],
  },
};

// The page prints the title as its <h1>, so a `# Heading` written inside a body
// would be a second one — and, unlike h2 and h3, missing from the table of
// contents. It becomes a section heading instead.
function remarkBodyHeadings() {
  return (tree: MdastRoot) => {
    visit(tree, "heading", (node) => {
      if (node.depth === 1) node.depth = 2;
    });
  };
}

// Every text block decides its own direction from its own text (detectDirection,
// see bidi.ts), so Arabic and English paragraphs coexist in one body — an English
// line inside an Arabic article renders LTR and vice versa. Resolved here rather
// than left to dir="auto" because "auto" only looks at the first strong character
// and mis-reads Arabic paragraphs opening with a Latin name or emoji.
//
// Only LEAF text blocks are stamped. Containers (blockquote/table) are
// deliberately left alone so blockquote border side and padding keep following
// the PAGE direction.
//
// List items never choose for themselves. A browser draws each bullet on its own
// item's side, so in an Arabic list the one item that opens with "Bash scripting:"
// used to throw its number across the page, outside the list's padding. An item
// follows its list, and a list follows the page — except an Arabic list on an
// English page, which turns as a whole, padding included. A <p> directly inside an
// <li> (loose lists) is skipped for the same reason.
//
// <pre> is absent on purpose — code blocks are forced LTR in globals.css (spec
// §5). Runs AFTER rehype-sanitize so the attribute isn't stripped.
const BIDI_BLOCKS = new Set(["p", "h1", "h2", "h3", "h4", "h5", "h6", "td", "th"]);
const LISTS = new Set(["ul", "ol"]);

// The text an item ends with, not counting a list nested under it. Null for code,
// which is isolated from the text around it anyway.
function closingText(node: Element): Text | null {
  const last = node.children.findLast((child) =>
    child.type === "text"
      ? child.value.trim() !== ""
      : child.type === "element" && !LISTS.has(child.tagName),
  );
  if (last?.type === "text") return last;
  if (last?.type !== "element" || last.tagName === "code" || last.tagName === "pre") return null;
  return closingText(last);
}

// An all-English item on an Arabic page: its full stop has no direction of its
// own, so it would land at the page's end of the line rather than the sentence's.
// A left-to-right mark after it keeps it with the words it closes.
function keepClosingPunctuation(item: Element) {
  if (hasRtl(hastToString(item))) return;
  const text = closingText(item);
  if (text && /[A-Za-z0-9][.!?:;,)\]"'…]+\s*$/.test(text.value)) {
    text.value = `${text.value.trimEnd()}\u200e`;
  }
}

function rehypeBidiDirection() {
  return (tree: Root) => {
    const rtlBody = detectDirection(hastToString(tree)) === "rtl";
    visit(tree, "element", (node: Element, _index, parent) => {
      if (node.tagName === "li") {
        if (rtlBody) keepClosingPunctuation(node);
        return;
      }
      const isList = LISTS.has(node.tagName);
      if (!isList && !BIDI_BLOCKS.has(node.tagName)) return;
      if (!isList && parent?.type === "element" && parent.tagName === "li") return;
      const dir = detectDirection(hastToString(node));
      if (isList && dir === "ltr") return;
      node.properties = { ...node.properties, dir };
    });
  };
}

// Admonitions: a blockquote whose first line is a bolded label (`> **Note:**`,
// `> **Warning:** …`) becomes a styled callout instead of a plain quote. This
// is detected on the rendered tree rather than a new Markdown syntax, so it
// applies retroactively to every `> **Label:**` blockquote already written
// across the site's content — no markdown changes, no content migration.
const ADMONITION_LABELS: Record<string, { type: string; label: string }> = {
  note: { type: "note", label: "Note" },
  notes: { type: "note", label: "Note" },
  tip: { type: "tip", label: "Tip" },
  tips: { type: "tip", label: "Tip" },
  warning: { type: "warning", label: "Warning" },
  warnings: { type: "warning", label: "Warning" },
  important: { type: "important", label: "Important" },
  danger: { type: "danger", label: "Danger" },
  caution: { type: "danger", label: "Caution" },
};

function firstElementChild(node: Element): Element | null {
  return (node.children.find((c) => c.type === "element") as Element | undefined) ?? null;
}

function rehypeAdmonitions() {
  return (tree: Root) => {
    visit(tree, "element", (node: Element) => {
      if (node.tagName !== "blockquote") return;
      const firstPara = firstElementChild(node);
      if (!firstPara || firstPara.tagName !== "p") return;
      const firstInline = firstElementChild(firstPara);
      if (!firstInline || firstInline.tagName !== "strong") return;

      const rawLabel = hastToString(firstInline).replace(/:\s*$/, "").trim().toLowerCase();
      const match = ADMONITION_LABELS[rawLabel];
      if (!match) return;

      // Drop the bold label from its paragraph, trimming any leftover ": ".
      const rest = firstPara.children.filter((c) => c !== firstInline);
      const [head, ...tail] = rest;
      if (head?.type === "text") head.value = head.value.replace(/^[:\s]+/, "");
      firstPara.children = [head, ...tail].filter(
        (c) => c && !(c.type === "text" && c.value === ""),
      ) as typeof firstPara.children;

      // If removing the label leaves its paragraph empty, drop that paragraph
      // entirely — the label becomes the callout's own title instead.
      const body =
        firstPara.children.length === 0
          ? node.children.filter((c) => c !== firstPara)
          : node.children;

      const title: Element = {
        type: "element",
        tagName: "p",
        properties: { className: ["admonition-title"] },
        children: [{ type: "text", value: match.label }],
      };

      node.properties = {
        ...node.properties,
        className: ["admonition", `admonition-${match.type}`],
      };
      node.children = [title, ...body];
    });
  };
}

// Tabbed code blocks: two or more consecutive fences whose info string
// carries tab="Title" (e.g. ```bash tab="Ubuntu") merge into one
// div.code-tabs wrapper carrying the titles. The wrapper is inert HTML —
// the CodeTabs client component turns it into the interactive tab strip, so
// without JavaScript the fences simply stack (same graceful-degradation
// approach as the copy buttons). A lone tab="…" fence stays a normal block.
const TAB_META = /(?:^|\s)tab="([^"]+)"/;

function remarkCodeTabs() {
  return (tree: MdastRoot) => {
    groupCodeTabs(tree);
  };
}

function groupCodeTabs(parent: MdastParent) {
  for (const child of parent.children) {
    if ("children" in child) groupCodeTabs(child as MdastParent);
  }

  const children = parent.children;
  for (let i = 0; i < children.length; i++) {
    const titles: string[] = [];
    let end = i;
    while (end < children.length) {
      const node = children[end];
      if (node.type !== "code") break;
      const match = ((node as MdastCode).meta ?? "").match(TAB_META);
      if (!match) break;
      titles.push(match[1]);
      end++;
    }
    if (titles.length < 2) continue;

    const group = {
      type: "codeTabGroup",
      children: children.slice(i, end),
      data: {
        hName: "div",
        hProperties: { className: ["code-tabs"], dataTabTitles: JSON.stringify(titles) },
      },
    };
    children.splice(i, titles.length, group as unknown as (typeof children)[number]);
  }
}

// Wrap every standalone highlighted code block (skipping `.code-tabs` groups,
// which render their own tab strip) in a <figure class="code-block"> with a
// header showing three dots, the language, and a copy button — server
// rendered so it's visible with no hover and no client JS on touch screens.
// CopyCodeButtons.tsx wires up the button's click handler afterwards.
//
// The language comes from the `language-*` class Shiki's own
// `addLanguageClass` option stamps on its output <code>, not from the
// pre-Shiki fence: rehypeShiki replaces the whole <pre> node wholesale
// (`parent.children[index] = fragment`), so anything set on the node before
// highlighting is discarded and can't be read after.
// @shikijs/rehype's `codeToHast()` returns a root-wrapped fragment, and its
// plugin substitutes that root in place of the original <pre> node
// (`parent.children[index] = fragment`) without unwrapping it — so every
// highlighted code block ends up nested one level deeper than it looks,
// inside a stray `root` node. Harmless for the final HTML (a root's children
// render with no wrapping tag) but it breaks anything that inspects the
// *real* parent, e.g. detecting a `.code-tabs` group below.
function rehypeUnwrapShikiRoots() {
  return (tree: Root) => {
    visit(tree, (node) => node.type === "root", (node, index, parent) => {
      if (!parent || index === undefined) return; // the tree's own root
      const nestedChildren = (node as unknown as Root).children as typeof parent.children;
      parent.children.splice(index, 1, ...nestedChildren);
      return index; // re-visit at this index instead of skipping past it
    });
  };
}

function rehypeCodeChrome() {
  return (tree: Root) => {
    visit(tree, "element", (node: Element, index, parent) => {
      // `parent` is the hast root for any top-level code block, not an
      // "element" — only .code-tabs-grouped blocks have an element parent.
      if (node.tagName !== "pre" || !parent || index === undefined) return;
      const parentCls =
        parent.type === "element" ? ((parent.properties?.className as string[]) || []) : [];
      if (parentCls.includes("code-tabs")) return; // leave tabbed blocks alone

      const code = node.children.find(
        (c) => c.type === "element" && c.tagName === "code",
      ) as Element | undefined;
      // Shiki's own hast output sets `class` (not hast's usual `className`)
      // on the <code> it generates — check both.
      const codeCls =
        ((code?.properties?.className ?? code?.properties?.class) as string[]) || [];
      const lang = codeCls.find((c) => c.startsWith("language-"))?.slice("language-".length) ?? "code";

      parent.children[index] = {
        type: "element",
        tagName: "figure",
        properties: { className: ["code-block"] },
        children: [
          {
            type: "element",
            tagName: "figcaption",
            properties: { className: ["code-block-header"] },
            children: [
              {
                type: "element",
                tagName: "span",
                properties: { className: ["code-dots"], "aria-hidden": "true" },
                children: [],
              },
              {
                type: "element",
                tagName: "span",
                properties: { className: ["code-lang"] },
                children: [{ type: "text", value: lang }],
              },
              {
                type: "element",
                tagName: "button",
                properties: { type: "button", className: ["copy-code-btn"] },
                children: [{ type: "text", value: "Copy" }],
              },
            ],
          },
          node,
        ],
      } as Element;
    });
  };
}

// @mentions → links to /u/<handle>.
//
// Runs on the MARKDOWN tree, not the HTML one, which is what keeps it honest:
// `code` fences and `inlineCode` hold their text in a `value`, not in child
// text nodes, so a shell snippet containing `user@host` is never visited at
// all. Text already inside a link is skipped explicitly so an autolinked URL
// or a `[label](url)` whose label happens to contain an @handle doesn't end up
// with a nested <a>.
//
// Only handles in `known` are linked — see RenderOptions.mentions.
function remarkMentions(known: Set<string>) {
  return (tree: MdastRoot) => {
    if (known.size === 0) return;

    visit(tree, "text", (node: MdastText, index, parent) => {
      if (!parent || index === undefined) return;
      if (parent.type === "link" || parent.type === "linkReference") return;

      const value = node.value;
      const replacement: PhrasingContent[] = [];
      let cursor = 0;

      for (const match of value.matchAll(MENTION_PATTERN)) {
        const handle = match[2].toLowerCase();
        if (!known.has(handle)) continue;

        // match.index points at the lead character (group 1), not at the "@".
        const at = match.index + match[1].length;
        if (at > cursor) replacement.push({ type: "text", value: value.slice(cursor, at) });
        replacement.push({
          type: "link",
          url: `/u/${handle}`,
          children: [{ type: "text", value: `@${handle}` }],
          data: { hProperties: { className: ["mention"] } },
        });
        cursor = at + 1 + match[2].length;
      }

      if (replacement.length === 0) return;
      if (cursor < value.length) replacement.push({ type: "text", value: value.slice(cursor) });

      parent.children.splice(index, 1, ...replacement);
      // Resume past what was just inserted — the new link nodes hold text
      // children that would otherwise be re-scanned (and skipped) one by one.
      return index + replacement.length;
    });
  };
}

// Width and height of a PNG or JPEG, read from the file's own header.
function imageSize(file: Buffer): { width: number; height: number } | null {
  if (file.toString("latin1", 1, 4) === "PNG") {
    return { width: file.readUInt32BE(16), height: file.readUInt32BE(20) };
  }
  if (file.readUInt16BE(0) !== 0xffd8) return null;
  // A JPEG is a list of segments, and the size is in its frame header: markers
  // C0 to CF, except the three of them that are tables.
  for (let at = 2; at + 9 < file.length; at += 2 + file.readUInt16BE(at + 2)) {
    const marker = file[at + 1];
    if (marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker)) {
      return { width: file.readUInt16BE(at + 7), height: file.readUInt16BE(at + 5) };
    }
  }
  return null;
}

// Pictures in public/images carry their size, so the page reserves their space
// before the file arrives and the text around them does not jump when it does.
// `.prose img[width]` in globals.css turns the two properties into a width.
// A picture from anywhere else, or one that cannot be read, is left as it is.
function rehypeImageSize() {
  return (tree: Root) => {
    let isFirst = true;
    visit(tree, "element", (node: Element) => {
      if (node.tagName !== "img") return;
      // The first picture can be on screen when the page opens; the rest wait
      // until the reader gets near them.
      const loading = isFirst ? undefined : "lazy";
      isFirst = false;

      const name = /^\/images\/([\w.-]+)$/.exec(String(node.properties.src))?.[1];
      if (!name) return;
      let size: ReturnType<typeof imageSize>;
      try {
        size = imageSize(readFileSync(path.join(process.cwd(), "public", "images", name)));
      } catch {
        return;
      }
      if (!size) return;
      Object.assign(node.properties, size, {
        style: `--img-w:${size.width};--img-h:${size.height}`,
        loading,
      });
    });
  };
}

// A section's picture belongs BESIDE its prose, not buried in the middle of it.
//
// Markdown can only place an image between two paragraphs, and a CSS float
// inherits that position — it starts wherever the image was written, so it
// hangs low in the section and leaves a hole under the shorter column. Handing
// the section to a two-column grid is what lets the picture be centred against
// the text it belongs to.
//
// The sections are the ones the articles are already written in: a `---` rule,
// a heading, then the body (see content/articles/*.md). The heading stays above
// the columns — it titles the whole section, not one column of it.
//
// Skipped when a section carries a code block or a table. Both scroll
// horizontally, and squeezing one into ~55% of the width makes it open already
// scrolled — on a site whose code blocks are mostly shell commands, that costs
// more than the layout gains. Those sections keep the plain float instead.
const SPLIT_BLOCKING = new Set(["pre", "table", "figure"]);
const HEADING = /^h[1-6]$/;

function isStandaloneImage(node: RootContent): node is Element {
  if (node.type !== "element" || node.tagName !== "p") return false;
  const meaningful = node.children.filter(
    (child) => !(child.type === "text" && child.value.trim() === ""),
  );
  return (
    meaningful.length === 1 &&
    meaningful[0].type === "element" &&
    meaningful[0].tagName === "img"
  );
}

function splitSection(run: RootContent[]): RootContent[] {
  const elements = run.filter((n): n is Element => n.type === "element");
  // Two pictures in one section have no single side to sit on, and zero means
  // there is nothing to split.
  if (elements.filter(isStandaloneImage).length !== 1) return run;
  if (elements.some((el) => SPLIT_BLOCKING.has(el.tagName))) return run;

  const image = run.find(isStandaloneImage)!;

  // Peel off the leading heading (and the whitespace around it) so it spans
  // the full width above the two columns.
  let start = 0;
  while (start < run.length) {
    const node = run[start];
    const isBlank = node.type === "text" && node.value.trim() === "";
    const isHeading = node.type === "element" && HEADING.test(node.tagName);
    if (!isBlank && !isHeading) break;
    start++;
  }

  const lead = run.slice(0, start);
  const body = run.slice(start).filter((node) => node !== image);
  // A picture with no prose beside it is just a picture — leave it in flow.
  if (!body.some((node) => node.type === "element")) return run;

  const column = (className: string, children: RootContent[]): Element => ({
    type: "element",
    tagName: "div",
    properties: { className: [className] },
    children: children as Element["children"],
  });

  return [
    ...lead,
    column("prose-split", [
      column("prose-split-text", body),
      column("prose-split-media", [image]),
    ]),
  ];
}

function rehypeSectionSplit() {
  return (tree: Root) => {
    const out: RootContent[] = [];
    let run: RootContent[] = [];

    const flush = () => {
      if (run.length) out.push(...splitSection(run));
      run = [];
    };

    for (const node of tree.children) {
      if (node.type === "element" && node.tagName === "hr") {
        flush();
        out.push(node);
      } else {
        run.push(node);
      }
    }
    flush();

    tree.children = out;
  };
}

// Grammars loaded into the highlighter up front.
//
// Left unset, @shikijs/rehype defaults to `Object.keys(bundledLanguages)` —
// all 332 of Shiki's grammars, ~10 MB of @shikijs/langs parsed into every
// server instance before it can highlight its first line. These are every
// language the site's own Markdown actually fences; `text` is deliberately
// absent because Shiki treats it as a special language that needs no grammar
// at all, so listing it would only fail to resolve.
//
// `lazy` covers everything else. A question body is written by whoever asked
// it and may fence anything, so an unlisted language is fetched on first use
// and then stays loaded for the life of the instance — the cost is paid by the
// one thread that needs Rust, not by every cold start. `fallbackLanguage`
// catches what is left: a typo'd or nonexistent fence renders as plain text
// instead of throwing.
// Typed as BundledLanguage rather than string[] so a name that is not a real
// Shiki grammar fails the build instead of silently falling back at runtime.
const EAGER_LANGS: BundledLanguage[] = [
  "bash",
  "ini",
  "yaml",
  "dockerfile",
  "c",
  "json",
  "python",
  "html",
  "css",
  "vim",
  "zsh",
  "mermaid",
];

// Collect h2/h3 headings (after slugs are assigned) into a table of contents.
function rehypeCollectToc(toc: TocItem[]) {
  return (tree: Root) => {
    visit(tree, "element", (node: Element) => {
      if (
        (node.tagName === "h2" || node.tagName === "h3") &&
        typeof node.properties?.id === "string"
      ) {
        toc.push({
          id: node.properties.id,
          text: hastToString(node),
          depth: node.tagName === "h2" ? 2 : 3,
        });
      }
    });
  };
}

// Every single newline becomes a hard line break, for bodies typed into a
// comment box rather than authored as Markdown. Markdown's own rule — a lone
// newline is just whitespace, two spaces at end-of-line make a break — is a
// rule nobody typing a question knows, so their line breaks silently vanished.
//
// Splits the text of each `text` node on "\n" and re-inserts `break` nodes
// between the pieces. Runs on the mdast, so it cannot touch code blocks or
// inline code: their content is not made of `text` nodes.
function remarkSoftBreaks() {
  return (tree: MdastRoot) => {
    visit(tree, "text", (node: MdastText, index, parent: MdastParent | undefined) => {
      if (!parent || index === undefined || !node.value.includes("\n")) return;

      const pieces = node.value.split("\n");
      const replacement: PhrasingContent[] = [];
      pieces.forEach((piece, i) => {
        if (i > 0) replacement.push({ type: "break" });
        if (piece) replacement.push({ type: "text", value: piece });
      });

      parent.children.splice(index, 1, ...replacement);
      // Continue past everything just inserted.
      return index + replacement.length;
    });
  };
}

// Rendered-output cache keyed by content hash: a given Markdown source is
// compiled at most once per server process (Shiki tokenization dominates the
// cost, and the question page renders the question + EVERY answer on each
// visit). The in-flight promise is stored, so concurrent renders of the same
// source share one compilation. Bounded FIFO eviction keeps memory flat.
const RENDER_CACHE_MAX = 500;
const renderCache = new Map<string, Promise<RenderedMarkdown>>();

// Belongs in the key of any cache that stores this pipeline's HTML and outlives a
// deployment, as unstable_cache does. Raise it whenever the HTML changes, or the
// old markup stays up until that cache expires.
export const MARKDOWN_VERSION = 2;

export function renderMarkdown(
  source: string,
  options: RenderOptions = {},
): Promise<RenderedMarkdown> {
  const { sanitize = true, mentions = [], breaks = false, sideBySideImages = false } = options;
  // The mention set is part of the OUTPUT, so it has to be part of the key —
  // the same body renders differently once a mentioned handle starts (or stops)
  // resolving to a real account.
  const mentionKey = [...new Set(mentions)].sort().join(",");
  // `breaks` and `sideBySideImages` change the output too, so they join the key
  // as well.
  const key = `${sanitize ? "s" : "r"}${breaks ? "b" : ""}${sideBySideImages ? "x" : ""}:${createHash("sha1")
    .update(`${mentionKey}\0${source}`)
    .digest("base64")}`;

  const hit = renderCache.get(key);
  if (hit) return hit;

  const pending = renderMarkdownUncached(
    source,
    sanitize,
    mentions,
    breaks,
    sideBySideImages,
  ).catch((err) => {
    renderCache.delete(key); // never cache a failed compile
    throw err;
  });
  if (renderCache.size >= RENDER_CACHE_MAX) {
    const oldest = renderCache.keys().next().value;
    if (oldest !== undefined) renderCache.delete(oldest);
  }
  renderCache.set(key, pending);
  return pending;
}

async function renderMarkdownUncached(
  source: string,
  sanitize: boolean,
  mentions: string[],
  breaks: boolean,
  sideBySideImages: boolean,
): Promise<RenderedMarkdown> {
  const toc: TocItem[] = [];

  const processor = unified()
    .use(remarkParse)
    .use(remarkGfm)
    .use(remarkBodyHeadings)
    .use(remarkCodeTabs)
    .use(remarkMentions, new Set(mentions.map((m) => m.toLowerCase())))
    // Last of the mdast passes, so it only ever splits text the earlier
    // plugins have finished with.
    .use(breaks ? [remarkSoftBreaks] : [])
    // allowDangerousHtml stays false → raw HTML embedded in Markdown is dropped.
    .use(remarkRehype)
    // Runs before sanitize so the schema below can allow-list its classes.
    .use(rehypeAdmonitions);

  // Sanitize BEFORE highlighting so Shiki's own (trusted) inline styles survive.
  if (sanitize) {
    processor.use(rehypeSanitize, sanitizeSchema);
  }

  processor
    .use(rehypeSlug)
    .use(rehypeAutolinkHeadings, {
      behavior: "wrap",
      properties: { className: ["heading-anchor"] },
    })
    .use(rehypeCollectToc, toc)
    .use(rehypeBidiDirection)
    // Dual theme: emits --shiki-light / --shiki-dark CSS variables so the code
    // block follows the site's light/dark toggle. See globals.css.
    .use(rehypeShiki, {
      themes: { light: "catppuccin-latte", dark: "catppuccin-mocha" },
      defaultColor: false,
      addLanguageClass: true,
      langs: EAGER_LANGS,
      lazy: true,
      fallbackLanguage: "text",
    })
    .use(rehypeUnwrapShikiRoots)
    .use(rehypeCodeChrome)
    // Dead last: it groups the FINAL block list, so it has to see the <figure>
    // wrappers rehypeCodeChrome puts around code blocks to skip those sections.
    .use(sideBySideImages ? [rehypeImageSize, rehypeSectionSplit] : [])
    .use(rehypeStringify);

  const file = await processor.process(source);
  return { html: String(file), toc };
}
