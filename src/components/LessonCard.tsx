import type { LessonMeta } from "@/lib/tutorials";
import type { Author } from "@/lib/site";
import Arrow from "./Arrow";
import AuthorInline from "./AuthorInline";
import Link from "./Link";

/** One lesson on its track's page: where it comes in the track, what it covers. */
export default function LessonCard({
  lesson,
  number,
  trackTitle,
  author,
}: {
  lesson: LessonMeta;
  number: number;
  trackTitle: string;
  author?: Author | null;
}) {
  return (
    <div className="card group relative flex h-full items-start gap-4 max-sm:flex-col max-sm:gap-3">
      <Link
        href={`/tutorials/${lesson.track}/${lesson.slug}`}
        className="card-hit absolute inset-0 z-0"
        aria-label={lesson.title}
        page={{
          title: lesson.title,
          note: `${lesson.readingMinutes} min read`,
          tags: lesson.tags,
          parent: trackTitle,
        }}
      />
      <span className="lesson-number">{String(number).padStart(2, "0")}</span>
      <div className="flex h-full w-full min-w-0 flex-1 flex-col gap-1.5">
        <h2 className="flex items-start gap-3 text-lg font-bold leading-snug text-fg transition-colors group-hover:text-accent">
          <span className="line-clamp-2">{lesson.title}</span>
          <Arrow to="out" className="card-go mt-1" />
        </h2>
        {/* Whole, not clamped: they are written to be read as a sentence. */}
        <p className="flex-1 text-sm leading-relaxed text-muted">{lesson.description}</p>
        <p className="font-mono text-xs text-muted">{lesson.readingMinutes} min read</p>
        {author && (
          <div className="mt-1 border-t border-border pt-2 text-xs text-muted">
            <AuthorInline name={author.name} username={author.username} avatar={author.avatar} />
          </div>
        )}
      </div>
    </div>
  );
}
