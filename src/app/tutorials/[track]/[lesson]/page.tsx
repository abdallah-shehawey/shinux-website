import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import {
  getLesson,
  getTrack,
  getAdjacentLessons,
  getAllLessonParams,
  type LessonMeta,
} from "@/lib/tutorials";
import { renderMarkdown } from "@/lib/markdown";
import { getAuthorProfile, unresolvedAuthor } from "@/lib/authors";
import { siteAuthor } from "@/lib/site";
import { pageMetadata } from "@/lib/metadata";
import { articleSchema, breadcrumbSchema } from "@/lib/structured-data";
import JsonLd from "@/components/JsonLd";
import TutorialReader from "@/components/TutorialReader";
import AuthorCard from "@/components/AuthorCard";
import CommentsSection from "@/components/CommentsSection";

// Every lesson is a file in the repo — see src/app/articles/[slug]/page.tsx.
export const dynamicParams = false;

export function generateStaticParams() {
  return getAllLessonParams();
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ track: string; lesson: string }>;
}): Promise<Metadata> {
  const { track, lesson } = await params;
  const found = getLesson(track, lesson);
  if (!found) notFound();
  const trackTitle = getTrack(track)?.meta.title;
  return pageMetadata({
    // The track goes in the document title: a lesson and an article may well
    // share a name, and "Vim Cheat Sheet" twice in a result list says nothing.
    title: trackTitle ? `${found.title} — ${trackTitle}` : found.title,
    shareTitle: found.title,
    description: found.description,
    path: `/tutorials/${track}/${lesson}`,
    canonical: found.canonical,
    type: "article",
    tags: found.tags,
  });
}

function AdjacentCard({
  track,
  lesson,
  label,
  align,
}: {
  track: string;
  lesson: LessonMeta;
  label: string;
  align: "start" | "end";
}) {
  return (
    <Link
      href={`/tutorials/${track}/${lesson.slug}`}
      className={`card active:scale-[0.98] active:opacity-90 transition-colors hover:border-accent ${align === "end" ? "sm:text-end" : ""}`}
    >
      <p className="text-xs text-muted">
        {align === "end" ? <>{label} &rarr;</> : <>&larr; {label}</>}
      </p>
      <p className="mt-1 font-medium">{lesson.title}</p>
    </Link>
  );
}

export default async function LessonPage({
  params,
}: {
  params: Promise<{ track: string; lesson: string }>;
}) {
  const { track, lesson } = await params;

  const found = getLesson(track, lesson);
  if (!found) notFound();

  const trackData = getTrack(track);
  const { html, toc } = await renderMarkdown(found.body, { sideBySideImages: true });
  const { prev, next } = getAdjacentLessons(track, lesson);
  // A lesson with an `author` keeps that byline even if they have no profile
  // row yet; only an author-less lesson falls back to the site owner.
  const author = found.author
    ? ((await getAuthorProfile(found.author)) ?? unresolvedAuthor(found.author))
    : siteAuthor;

  const path = `/tutorials/${track}/${lesson}`;

  return (
    <>
      <JsonLd
        data={articleSchema({
          type: "TechArticle",
          title: found.title,
          description: found.description,
          path,
          locale: "en",
          tags: found.tags,
          author,
          readingMinutes: found.readingMinutes,
        })}
      />
      <JsonLd
        data={breadcrumbSchema([
          { name: "Tutorials", path: "/tutorials" },
          { name: trackData?.meta.title ?? track, path: `/tutorials/${track}` },
          { name: found.title, path },
        ])}
      />

      <div className="sticky top-14 z-10 bg-bg">
        <div className="mx-auto flex h-11 w-full items-center px-4 sm:px-8 lg:px-12">
          <Link
            href={`/tutorials/${track}`}
            prefetch={true}
            scroll={false}
            className="text-sm text-muted hover:text-accent transition-colors"
          >
            &larr; {trackData?.meta.title ?? "Back to track"}
          </Link>
        </div>
      </div>

      <div className="mx-auto w-full px-4 pt-4 pb-12 sm:px-8 lg:px-12">
        <TutorialReader
          title={found.title}
          tags={found.tags}
          readingMinutes={found.readingMinutes}
          html={html}
          toc={toc}
          track={track}
          lessons={trackData?.lessons ?? []}
          currentSlug={lesson}
        >
          <div className="mt-10">
            <AuthorCard author={author} label="Written by" />
          </div>

          {(prev || next) && (
            <nav aria-label="Previous and next lesson" className="mt-8 grid gap-3 sm:grid-cols-2">
              {prev && <AdjacentCard track={track} lesson={prev} label="Previous" align="start" />}
              {next && <AdjacentCard track={track} lesson={next} label="Next" align="end" />}
            </nav>
          )}

          <CommentsSection
            kind="lesson"
            slug={`${track}/${lesson}`}
            title={found.title}
          />
        </TutorialReader>
      </div>
    </>
  );
}
