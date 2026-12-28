import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { getTracks, getTrack } from "@/lib/tutorials";
import { getAuthorProfiles } from "@/lib/authors";
import { pageMetadata } from "@/lib/metadata";
import { breadcrumbSchema } from "@/lib/structured-data";
import JsonLd from "@/components/JsonLd";
import AuthorInline from "@/components/AuthorInline";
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
    <div className="mx-auto w-full px-4 pt-6 pb-12 sm:px-8 lg:px-12">
      <JsonLd
        data={breadcrumbSchema([
          { name: "Tutorials", path: "/tutorials" },
          { name: meta.title, path: `/tutorials/${track}` },
        ])}
      />
      <Link href="/tutorials" prefetch={true} scroll={false} className="text-sm text-muted hover:text-accent">
        &larr; All tutorials
      </Link>

      <header className="mb-8 mt-4">
        <div className="flex items-center gap-3">
          <h1 className="text-3xl font-bold tracking-tight">{meta.title}</h1>
          {meta.tag && <span className="tag-chip">{meta.tag}</span>}
        </div>
        {meta.description && <p className="mt-2 text-muted">{meta.description}</p>}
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

      <ol className="grid gap-4 md:auto-rows-fr md:grid-cols-2">
        {lessons.map((lesson, i) => (
          <li key={lesson.slug}>
            <div className="card group relative flex h-full items-start gap-4 transition-all duration-150 hover:border-accent">
              <Link
                href={`/tutorials/${track}/${lesson.slug}`}
                className="card-hit absolute inset-0 z-[1]"
                aria-label={lesson.title}
              />
              <span className="mt-0.5 font-mono text-sm text-muted group-hover:text-accent transition-colors">
                {String(i + 1).padStart(2, "0")}
              </span>
              <span className="flex h-full flex-1 flex-col gap-1">
                <span className="flex items-center justify-between gap-2 font-medium text-fg group-hover:text-accent transition-colors">
                  <span className="line-clamp-2">{lesson.title}</span>
                  <span className="shrink-0 text-muted group-hover:text-accent transition-transform group-hover:translate-x-1" aria-hidden="true">&rarr;</span>
                </span>
                {/* Whole, not clamped: they are written to be read as a sentence. */}
                <span className="flex-1 text-sm text-muted">{lesson.description}</span>
                <span className="font-mono text-xs text-muted">
                  {lesson.readingMinutes} min read
                </span>
                {lesson.author && (
                  <span className="relative z-[2] mt-1 border-t border-border pt-2 text-xs text-muted">
                    <AuthorInline
                      name={authors[lesson.author]?.name ?? lesson.author}
                      username={lesson.author}
                      avatar={authors[lesson.author]?.avatar}
                    />
                  </span>
                )}
              </span>
            </div>
          </li>
        ))}
      </ol>

      <CommentsSection kind="tutorial" slug={track} title={meta.title} />
    </div>
  );
}
