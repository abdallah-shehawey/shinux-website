"use client";

import { useState } from "react";
import BidiText from "@/components/BidiText";
import Link from "@/components/Link";
import { OnThisPageBar, OnThisPageRail } from "@/components/OnThisPage";
import CopyCodeButtons from "@/components/CopyCodeButtons";
import CodeTabs from "@/components/CodeTabs";
import MermaidRenderer from "@/components/MermaidRenderer";
import ArticleImageZoom from "@/components/ArticleImageZoom";
import { useTabMark } from "@/components/useTabMark";
import type { TocItem } from "@/lib/markdown";

// One pre-rendered language of an article: the server turns each language's
// Markdown into HTML + a TOC once, and this client view just swaps between them
// when the reader flips the in-page language toggle (no re-fetch, no client-side
// Markdown rendering).
export interface RenderedLocale {
  title: string;
  html: string;
  toc: TocItem[];
  readingMinutes: number;
}

const CONTENT_ID = "article-body";

// Native language names for the toggle (fall back to the uppercased code).
const LOCALE_LABELS: Record<string, string> = {
  en: "English",
  ar: "العربية",
};

function localeLabel(loc: string) {
  return LOCALE_LABELS[loc] ?? loc.toUpperCase();
}

export default function ArticleReader({
  date,
  tags,
  locales,
  defaultLocale,
  rendered,
  children,
}: {
  date: string;
  tags: string[];
  locales: string[];
  defaultLocale: string;
  rendered: Record<string, RenderedLocale>;
  children: React.ReactNode;
}) {
  const [locale, setLocale] = useState(defaultLocale);
  const current = rendered[locale] ?? rendered[defaultLocale];
  const isRtl = locale === "ar";
  const dir = isRtl ? "rtl" : "ltr";
  const { strip, mark, over } = useTabMark(locale, { lit: '[aria-pressed="true"]' });

  // RTL: TOC on the left, content on the right (natural Arabic reading flow).
  // LTR: content on the left, TOC on the right (standard English layout).
  // The document is the only scroller — the TOC rides along as a sticky rail
  // (.reader-rail), so the page ends where the article text ends.
  const gridBase = isRtl
    ? "lg:grid-cols-[17rem_1fr]"
    : "lg:grid-cols-[1fr_17rem]";
  const gridCls = `grid gap-6 lg:gap-8 ${gridBase}`;

  return (
    <article className="mt-4 lg:mt-0">
      <div className={gridCls}>
        <div className={`min-w-0 ${isRtl ? "lg:order-2" : ""}`}>
          {/* Metadata bar. Lives inside the content column (not above the grid)
              so the TOC rail starts level with it — pinned from scroll 0. */}
          <div className="mb-4 flex flex-wrap items-center gap-3" dir="ltr">
            <p className="font-mono text-xs text-muted">
              {date} · {current.readingMinutes} min read
            </p>
            {locales.length > 1 && (
              <div
                ref={strip}
                className="tabs tab-frame"
                role="group"
                aria-label="Article language"
              >
                <span ref={mark} aria-hidden className="tab-mark" />
                <span ref={over} aria-hidden className="tab-over" />
                {locales.map((loc) => (
                  <button
                    key={loc}
                    type="button"
                    onClick={() => setLocale(loc)}
                    className="tab"
                    aria-pressed={loc === locale}
                    lang={loc}
                  >
                    {localeLabel(loc)}
                  </button>
                ))}
              </div>
            )}
          </div>

          <header className="mb-8" dir={dir} lang={locale}>
            <h1 className="page-title">
              <BidiText text={current.title} dir={dir} />
            </h1>
            {tags.length > 0 && (
              <div className="mt-4 flex flex-wrap gap-1.5" dir={dir}>
                {tags.map((tag) => (
                  <Link
                    key={tag}
                    href={`/articles?tags=${encodeURIComponent(tag)}`}
                    className="tag-chip"
                  >
                    <bdi>{tag}</bdi>
                  </Link>
                ))}
              </div>
            )}
          </header>

          {/* The bar leaves with the text it belongs to; the comments under it are not
              one of its sections. */}
          <div className="flow-root">
            <OnThisPageBar items={current.toc} dir={dir} lang={locale} />

            {/* `key={locale}` gives each language a fresh DOM node so the copy
                buttons (injected below) re-attach to the new code blocks. */}
            <div
              id={CONTENT_ID}
              key={locale}
              className="prose prose-float"
              dir={dir}
              lang={locale}
              dangerouslySetInnerHTML={{ __html: current.html }}
            />
          </div>
          <CopyCodeButtons key={`copy-${locale}`} containerId={CONTENT_ID} />
          <CodeTabs key={`tabs-${locale}`} containerId={CONTENT_ID} />
          <MermaidRenderer key={`mermaid-${locale}`} containerId={CONTENT_ID} />
          <ArticleImageZoom key={`zoom-${locale}`} containerId={CONTENT_ID} />

          {children}
        </div>

        <aside className={`hidden lg:flex lg:flex-col ${isRtl ? "lg:order-1" : ""}`}>
          <OnThisPageRail items={current.toc} dir={dir} lang={locale} />
        </aside>
      </div>
    </article>
  );
}
