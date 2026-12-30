import type { QuestionSummary } from "@/lib/questions";
import { questionSide } from "@/lib/bidi";
import Arrow from "./Arrow";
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
    <div className="card group relative flex h-full flex-col gap-2.5">
      <Link
        href={`/questions/${question.slug}`}
        className="card-hit absolute inset-0 z-0"
        aria-label={question.title}
        page={{
          title: question.title,
          dir: side,
          tags: question.tags,
          time: question.created_at,
          author: { name: question.author_display, avatar: question.author_avatar },
        }}
      />
      <p className="flex items-center gap-2 whitespace-nowrap font-mono text-xs text-muted">
        <AuthorInline
          name={question.author_display}
          username={question.author_username}
          avatar={question.author_avatar}
        />
        <span>&middot;</span>
        <TimeAgo iso={question.created_at} />
        {question.locale === "ar" && <span className="tag-chip max-sm:hidden">AR</span>}
        {question.status === "answered" && (
          <span className="tag-chip" data-tone="ok">
            Answered
          </span>
        )}
        <Arrow to="out" className="card-go" />
      </p>
      <div className="flex-1">
        <h3 className="line-clamp-2 text-xl font-bold leading-snug text-fg group-hover:text-accent transition-colors" dir={side} lang={question.locale}>
          <BidiText text={question.title} dir={side} />
        </h3>
      </div>
      <div className="mt-1 flex items-end justify-between gap-3" dir={side}>
        <TagList tags={question.tags} />
        {/* Answers only — the question upvote was removed, so its count would be
            a number nothing can ever move. */}
        <p className="ms-auto shrink-0 pb-1 font-mono text-xs text-muted" dir="ltr">
          {question.answer_count} {question.answer_count === 1 ? "answer" : "answers"}
        </p>
      </div>
    </div>
  );
}
