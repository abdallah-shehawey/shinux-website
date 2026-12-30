import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  getArticle,
  getArticles,
  getPrevNext,
  getRelatedArticles,
  type ArticleMeta,
} from "@/lib/articles";
import { preloadArabicFont } from "@/lib/arabic-font";
import type { Direction } from "@/lib/bidi";
import { renderMarkdown } from "@/lib/markdown";
import { siteAuthor } from "@/lib/site";
import { getAuthorProfiles } from "@/lib/authors";
import { pageMetadata } from "@/lib/metadata";
import { articleSchema, breadcrumbSchema } from "@/lib/structured-data";
import BidiText from "@/components/BidiText";
import Link from "@/components/Link";
import AuthorCard from "@/components/AuthorCard";
import ArticleCard from "@/components/ArticleCard";
import ArticleReader, { type RenderedLocale } from "@/components/ArticleReader";
import CommentsSection from "@/components/CommentsSection";
import JsonLd from "@/components/JsonLd";

// Articles are files in the repo, so the list below is every one there is. An
// unknown slug is refused by the router with a real 404 instead of streaming a
// "not found" page under a 200.
export const dynamicParams = false;

export function generateStaticParams() {
  return getArticles().map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const article = getArticle(slug);
  if (!article) notFound();

  return pageMetadata({
    title: article.title,
    description: article.description,
    path: `/articles/${slug}`,
    type: "article",
    locale: article.locale,
    publishedTime: article.date,
    tags: article.tags,
  });
}

function readingLabel(minutes: number) {
  return `${minutes} min read`;
}

// The site chrome (back link, "Written by", …) is always English/LTR. The previous
// and next cards run with the article they are under: an Arabic reader goes right to
// left, so "Previous" is the card on the right. Both titles sit with their label.
function AdjacentCard({
  article,
  label,
  align,
  side,
}: {
  article: ArticleMeta;
  label: string;
  align: "start" | "end";
  side: Direction;
}) {
  const isRtl = article.locale === "ar";
  const arrow = (align === "start") === (side === "ltr") ? "\u2190" : "\u2192";
  return (
    <Link
      href={`/articles/${article.slug}`}
      className={`card active:scale-[0.98] active:opacity-90 transition-colors hover:border-accent ${align === "end" ? "sm:text-end" : ""}`}
      // See ArticleCard: an Arabic article needs a mirrored skeleton.
      data-skeleton-dir={isRtl ? "rtl" : undefined}
    >
      <p className="text-xs text-muted">
        {align === "end" ? `${label} ${arrow}` : `${arrow} ${label}`}
      </p>
      <p
        className="mt-1 font-medium"
        lang={article.locale}
      >
        <BidiText text={article.title} dir={side} />
      </p>
    </Link>
  );
}

export default async function ArticlePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  const article = getArticle(slug);
  if (!article) notFound();

  // Render every available language's Markdown up front (in parallel); the
  // in-page toggle in <ArticleReader> just swaps between these pre-rendered
  // HTML strings.
  const rendered: Record<string, RenderedLocale> = Object.fromEntries(
    await Promise.all(
      article.locales.map(async (loc) => {
        const t = article.translations[loc];
        const { html, toc } = await renderMarkdown(t.body, { sideBySideImages: true });
        return [loc, { title: t.title, html, toc, readingMinutes: t.readingMinutes }] as const;
      }),
    ),
  );

  const { prev, next } = getPrevNext(slug);
  const related = getRelatedArticles(slug);

  const authors = await getAuthorProfiles(
    [article.author, ...related.map((a) => a.author)].filter((a): a is string => Boolean(a)),
  );
  // getAuthorProfiles always yields an entry for a known username (falling back
  // to the raw handle), so siteAuthor is only for articles with no `author`
  // frontmatter at all.
  const author = (article.author && authors[article.author]) || siteAuthor;

  const path = `/articles/${slug}`;
  const side: Direction = article.locale === "ar" ? "rtl" : "ltr";
  if (side === "rtl") preloadArabicFont();

  return (
    <>
      <div className="sticky top-14 z-10 bg-bg">
        <div className="mx-auto flex h-11 w-full items-center px-4 sm:px-8 lg:px-12">
          <Link href="/articles" scroll={false} className="text-sm text-muted hover:text-accent transition-colors">
            &larr; Back to articles
          </Link>
        </div>
      </div>

      <div className="mx-auto w-full px-4 pt-4 pb-12 sm:px-8 lg:px-12">
        <JsonLd
          data={articleSchema({
            type: "Article",
            title: article.title,
            description: article.description,
            path,
            locale: article.locale,
            tags: article.tags,
            author,
            date: article.date,
            readingMinutes: article.readingMinutes,
          })}
        />
        <JsonLd
          data={breadcrumbSchema([
            { name: "Articles", path: "/articles" },
            { name: article.title, path },
          ])}
        />

        <ArticleReader
          date={article.date}
          tags={article.tags}
          locales={article.locales}
          defaultLocale={article.locale}
          rendered={rendered}
        >
          <div className="mt-10">
            <AuthorCard author={author} label="Written by" />
          </div>

          {(prev || next) && (
            <nav
              aria-label="Previous and next article"
              className="mt-8 grid gap-3 sm:grid-cols-2"
              dir={side}
            >
              {prev && <AdjacentCard article={prev} label="Previous" align="start" side={side} />}
              {next && <AdjacentCard article={next} label="Next" align="end" side={side} />}
            </nav>
          )}

          <CommentsSection kind="article" slug={slug} title={article.title} />

          {related.length > 0 && (
            <div className="mt-10">
              <h2 className="mb-4 text-lg font-semibold">Related articles</h2>
              <div className="grid gap-4 sm:auto-rows-fr sm:grid-cols-2">
                {related.map((a) => (
                  <ArticleCard
                    key={a.slug}
                    article={a}
                    readingLabel={readingLabel(a.readingMinutes)}
                    author={a.author ? authors[a.author] : null}
                  />
                ))}
              </div>
            </div>
          )}
        </ArticleReader>
      </div>
    </>
  );
}
