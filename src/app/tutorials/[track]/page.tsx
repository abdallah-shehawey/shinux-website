import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTracks, getTrack } from "@/lib/tutorials";
import { getAuthorProfiles, unresolvedAuthor } from "@/lib/authors";
import { pageMetadata } from "@/lib/metadata";
import { breadcrumbSchema } from "@/lib/structured-data";
import BackLink from "@/components/BackLink";
import JsonLd from "@/components/JsonLd";
import AuthorInline from "@/components/AuthorInline";
import LessonCard from "@/components/LessonCard";
import CommentsSection from "@/components/CommentsSection";
import { FaGithub } from "react-icons/fa";

// Every track is a folder in the repo — see src/app/articles/[slug]/page.tsx.
export const dynamicParams = false;

export function generateStaticParams() {
  return getTracks().map((t) => ({ track: t.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ track: string }>;
}): Promise<Metadata> {
  const { track } = await params;
  const found = getTrack(track);
  if (!found) notFound();
  return pageMetadata({
    title: `${found.meta.title} — tutorial track`,
    shareTitle: found.meta.title,
    description: found.meta.description,
    path: `/tutorials/${track}`,
  });
}

export default async function TrackPage({
  params,
}: {
  params: Promise<{ track: string }>;
}) {
  const { track } = await params;
  const found = getTrack(track);
  if (!found) notFound();
  const { meta, lessons } = found;
  const authors = await getAuthorProfiles(meta.authors);

  return (
    <div className="mx-auto w-full gutter pt-6 pb-12">
      <JsonLd
        data={breadcrumbSchema([
          { name: "Tutorials", path: "/tutorials" },
          { name: meta.title, path: `/tutorials/${track}` },
        ])}
      />
      <BackLink href="/tutorials" scroll={false}>All tutorials</BackLink>

      <header className="mb-8 mt-4">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
          <h1 className="page-title">{meta.title}</h1>
          {meta.tag && <span className="tag-chip">{meta.tag}</span>}
        </div>
        {meta.description && <p className="mt-3 text-muted">{meta.description}</p>}
        {(meta.authors.length > 0 || meta.githubUrl) && (
          <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted">
            {meta.authors.map((username) => (
              <AuthorInline
                key={username}
                name={authors[username]?.name ?? username}
                username={username}
                avatar={authors[username]?.avatar}
              />
            ))}
            {meta.githubUrl && (
              <>
                {meta.authors.length > 0 && (
                  <span aria-hidden className="text-muted select-none">&bull;</span>
                )}
                <a
                  href={meta.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1.5 hover:text-accent transition-colors duration-200"
                  title="View on GitHub"
                >
                  <FaGithub className="h-4 w-4" aria-hidden />
                  <span>View on GitHub</span>
                </a>
              </>
            )}
          </div>
        )}
      </header>

      <ol className="reveal grid gap-4 md:auto-rows-fr md:grid-cols-2">
        {lessons.map((lesson, i) => (
          <li key={lesson.slug}>
            <LessonCard
              lesson={lesson}
              number={i + 1}
              trackTitle={meta.title}
              author={lesson.author ? (authors[lesson.author] ?? unresolvedAuthor(lesson.author)) : null}
            />
          </li>
        ))}
      </ol>

      <CommentsSection kind="tutorial" slug={track} title={meta.title} />
    </div>
  );
}
