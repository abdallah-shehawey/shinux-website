import Link from "next/link";
import type { QuestionSummary } from "@/lib/questions";
import AuthorInline from "./AuthorInline";
import TagList from "./TagList";
import TimeAgo from "./TimeAgo";

export default function QuestionCard({ question }: { question: QuestionSummary }) {
  return (
    // Relative + a full-cover link underneath so the whole card still opens
    // the question, while AuthorInline's own link (above it, z-10) stays
    // independently clickable to the asker's profile.
    <div className="card group relative flex h-full flex-col gap-2 transition-all duration-150 hover:border-accent">
      {/* Viewport prefetch off — see ArticleCard for why the card grids must
          not compete with the header tabs for a slow connection.

          data-skeleton-dir: an Arabic question opens into a mirrored thread, so
          the click hands its direction to the skeleton — otherwise the
          placeholder is left-aligned and the whole page flips sides when the
          real one lands. */}
      <Link
        href={`/questions/${question.slug}`}
        prefetch={false}
        data-skeleton-dir={question.locale === "ar" ? "rtl" : undefined}
        className="card-hit absolute inset-0 z-0"
        aria-label={question.title}
      />
      <p className="flex flex-wrap items-center gap-2 font-mono text-xs text-muted">
        <AuthorInline
          name={question.author_display}
          username={question.author_username}
          avatar={question.author_avatar}
        />
        <span>&middot;</span>
        <TimeAgo iso={question.created_at} />
        {question.locale === "ar" && <span className="tag-chip">AR</span>}
        {question.status === "answered" && (
          <span className="tag-chip" data-active="true">
            Answered
          </span>
        )}
      </p>
      <div className="flex-1">
        <h3 className="line-clamp-2 text-lg font-semibold text-fg group-hover:text-accent transition-colors" dir="auto" lang={question.locale}>
          {question.title}
        </h3>
      </div>
      <TagList tags={question.tags} />
      {/* Answers only — the question upvote was removed, so its count would be
          a number nothing can ever move. */}
      <p className="mt-1 font-mono text-xs text-muted">
        {question.answer_count} {question.answer_count === 1 ? "answer" : "answers"}
      </p>
    </div>
  );
}
