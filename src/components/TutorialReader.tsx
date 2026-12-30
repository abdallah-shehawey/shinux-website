"use client";

import BidiText from "@/components/BidiText";
import { OnThisPageBar, OnThisPageRail } from "@/components/OnThisPage";
import TutorialSidebar from "@/components/TutorialSidebar";
import CopyCodeButtons from "@/components/CopyCodeButtons";
import CodeTabs from "@/components/CodeTabs";
import MermaidRenderer from "@/components/MermaidRenderer";
import ArticleImageZoom from "@/components/ArticleImageZoom";
import type { TocItem } from "@/lib/markdown";
import type { LessonMeta } from "@/lib/tutorials";

// English-only lesson reader: the server renders the lesson Markdown to HTML + a
// TOC once, and this view lays it out (lesson sidebar + body + sticky "On this
// page") and wires up the copy-code buttons. Deliberately simpler than
// <ArticleReader> — tutorials carry no per-lesson language toggle.
const CONTENT_ID = "lesson-body";

export default function TutorialReader({
  title,
  tags,
  readingMinutes,
  html,
  toc,
  track,
  lessons,
  currentSlug,
  children,
}: {
  title: string;
  tags: string[];
  readingMinutes: number;
  html: string;
  toc: TocItem[];
  track: string;
  lessons: LessonMeta[];
  currentSlug: string;
  children?: React.ReactNode;
}) {
  const isRtl = /[\u0600-\u06FF]/.test(title || "");
  const dir = isRtl ? "rtl" : "ltr";
  const lang = isRtl ? "ar" : "en";

  // LTR: Lessons sidebar (left) | Content (middle) | TOC sidebar (right)
  // RTL: TOC sidebar (left) | Content (middle) | Lessons sidebar (right)
  // The document is the only scroller at every breakpoint, so the page ends
  // where the lesson text ends. Both sidebars ride along as sticky rails
  // (.reader-rail) rather than as separate viewport-height scroll panes.
  const gridBase = isRtl
    ? "lg:grid-cols-[17rem_1fr_16rem]"
    : "lg:grid-cols-[16rem_1fr_17rem]";
  const gridCls = `mt-6 grid gap-6 lg:mt-0 lg:gap-7 ${gridBase}`;

  return (
    <article className={gridCls}>
      {/* data-page-middle: what changes from one lesson to the next, and so what moves when
          the next one opens. The list of lessons stays where it is. */}
      {/* 1. Lessons Sidebar (left column in LTR, right column in RTL) */}
      <aside className={`hidden lg:flex lg:flex-col ${isRtl ? "lg:order-3" : ""}`}>
        <TutorialSidebar track={track} lessons={lessons} currentSlug={currentSlug} />
      </aside>

      {/* 2. Main Content */}
      <div data-page-middle className={`min-w-0 ${isRtl ? "lg:order-2" : ""}`}>
        <div className="mb-6 lg:hidden">
          <TutorialSidebar
            track={track}
            lessons={lessons}
            currentSlug={currentSlug}
            collapsedOnMobile
          />
        </div>

        <header className="mb-8" dir={dir} lang={lang}>
          <p className="mb-3 font-mono text-xs text-muted" dir="ltr">{readingMinutes} min read</p>
          <h1 className="page-title">
            <BidiText text={title} dir={dir} />
          </h1>
          {tags.length > 0 && (
            <div className="mt-4 flex flex-wrap gap-1.5" dir={dir}>
              {tags.map((tag) => (
                <span key={tag} className="tag-chip">
                  <bdi>{tag}</bdi>
                </span>
              ))}
            </div>
          )}
        </header>

        {/* See ArticleReader: the bar leaves with the text. */}
        <div className="flow-root">
          <OnThisPageBar items={toc} dir={dir} lang={lang} />

          <div
            id={CONTENT_ID}
            className="prose prose-float"
            dir={dir}
            lang={lang}
            dangerouslySetInnerHTML={{ __html: html }}
          />
        </div>
        <CopyCodeButtons containerId={CONTENT_ID} />
        <CodeTabs containerId={CONTENT_ID} />
        <MermaidRenderer containerId={CONTENT_ID} />
        <ArticleImageZoom containerId={CONTENT_ID} />

        {children}
      </div>

      {/* 3. TOC sidebar (right column in LTR, left column in RTL) */}
      <aside
        data-page-middle
        className={`hidden lg:flex lg:flex-col ${isRtl ? "lg:order-1" : ""}`}
      >
        <OnThisPageRail items={toc} dir={dir} lang={lang} />
      </aside>
    </article>
  );
}
