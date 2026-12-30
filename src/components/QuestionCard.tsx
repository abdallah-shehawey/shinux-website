import type { QuestionSummary } from "@/lib/questions";
import { questionSide } from "@/lib/bidi";
import Link from "./Link";
import AuthorInline from "./AuthorInline";
import BidiText from "./BidiText";
import TagList from "./TagList";
import TimeAgo from "./TimeAgo";

export default function QuestionCard({ question }: { question: QuestionSummary }) {
  const side = questionSide(question.title, question.locale);
  return (
    // Relative + a full-cover link underneath so the whole card still opens
    // the question, while AuthorInline's own link (above it, z-10) stays
    // independently clickable to the asker's profile.
    <div className="card group relative flex h-full flex-col gap-2 transition-all duration-150 hover:border-accent">
      {/* data-skeleton-dir: an Arabic question opens into a mirrored thread, so
          the click hands its direction to the skeleton — otherwise the
          placeholder is left-aligned and the whole page flips sides when the
          real one lands. */}
      <Link
        href={`/questions/${question.slug}`}
        data-skeleton-dir={side === "rtl" ? "rtl" : undefined}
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
        <h3 className="line-clamp-2 text-lg font-semibold text-fg group-hover:text-accent transition-colors" dir={side} lang={question.locale}>
          <BidiText text={question.title} dir={side} />
        </h3>
      </div>
      <TagList tags={question.tags} dir={side} />
      {/* Answers only — the question upvote was removed, so its count would be
          a number nothing can ever move. */}
      <p className="mt-1 font-mono text-xs text-muted" dir={side}>
        <bdi dir="ltr">
          {question.answer_count} {question.answer_count === 1 ? "answer" : "answers"}
        </bdi>
      </p>
    </div>
  );
}
