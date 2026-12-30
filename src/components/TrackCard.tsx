import type { TrackMeta } from "@/lib/tutorials";
import type { Author } from "@/lib/site";
import Arrow from "./Arrow";
import Link from "./Link";
import AuthorInline from "./AuthorInline";
import { FaGithub } from "react-icons/fa";

// Extracted from /tutorials so the admin reorder view can render the exact same
// card it drags (see TutorialReorderGrid), the way ArticleCard/QuestionCard do.
export default function TrackCard({
  track,
  authors,
}: {
  track: TrackMeta;
  authors: Record<string, Author>;
}) {
  return (
    <div className="card group relative flex h-full min-w-0 flex-col gap-2.5 overflow-hidden">
      <Link
        href={`/tutorials/${track.slug}`}
        className="card-hit absolute inset-0 z-0"
        aria-label={track.title}
        page={{ title: track.title, text: track.description, tags: track.tag ? [track.tag] : [] }}
      />
      <div className="flex items-start gap-3">
        {/* The tag stands after the title, or under it where the two do not fit in a line. */}
        <div className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1">
          <h3 className="text-xl font-bold leading-snug text-fg group-hover:text-accent transition-colors">
            {track.title}
          </h3>
          {track.tag && <span className="tag-chip whitespace-nowrap">{track.tag}</span>}
        </div>
        <Arrow to="out" className="card-go mt-1.5" />
      </div>
      <div className="flex-1">
        {track.description && (
          <p className="line-clamp-3 text-sm leading-relaxed text-muted">{track.description}</p>
        )}
      </div>
      <p className="mt-1 font-mono text-xs text-muted">
        {track.lessonCount} {track.lessonCount === 1 ? "lesson" : "lessons"}
      </p>
      {(track.authors.length > 0 || track.githubUrl) && (
        <div className="mt-1 flex items-center justify-between gap-3 border-t border-border pt-2 text-xs text-muted">
          <div className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1">
            {track.authors.map((username) => (
              <AuthorInline
                key={username}
                name={authors[username]?.name ?? username}
                username={username}
                avatar={authors[username]?.avatar}
              />
            ))}
          </div>
          {track.githubUrl && (
            <a
              href={track.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="relative z-10 flex shrink-0 items-center gap-1.5 p-1 hover:text-accent active:scale-95 active:text-accent transition duration-150"
              title="View on GitHub"
            >
              <FaGithub className="h-4 w-4" />
              {/* Beside two names there is only room for the mark, until the card is wide. */}
              <span className={track.authors.length > 1 ? "sr-only min-[1600px]:not-sr-only" : undefined}>
                View on GitHub
              </span>
            </a>
          )}
        </div>
      )}
    </div>
  );
}
