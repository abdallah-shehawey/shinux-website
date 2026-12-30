"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { revalidateQuestionCaches } from "@/lib/revalidate-questions";
import { detectDirection } from "@/lib/bidi";
import { slugify } from "@/lib/slug";
import { typingDirection } from "@/lib/typing-direction";
import type { PendingQuestion } from "@/lib/questions";
import { BidiBlock } from "@/components/BidiText";
import MentionText from "@/components/MentionText";
import QuestionImages from "@/components/QuestionImages";
import TimeAgo from "@/components/TimeAgo";

async function uniqueSlugFor(title: string): Promise<string> {
  const supabase = createClient();
  const base = slugify(title);
  let candidate = base;
  let suffix = 1;
  // Admin has SELECT on every question row (RLS: questions_select_own_or_admin).
  for (;;) {
    const { data, error } = await supabase
      .from("questions")
      .select("id")
      .eq("slug", candidate)
      .maybeSingle();
    if (error || !data) return candidate;
    suffix += 1;
    candidate = `${base}-${suffix}`;
  }
}

export default function AdminQuestionsQueue({ initial }: { initial: PendingQuestion[] }) {
  const [queue, setQueue] = useState(initial);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState("");
  // The question being turned down, and what its author is told about it.
  const [rejecting, setRejecting] = useState<{ id: string; reason: string } | null>(null);

  async function publish(question: PendingQuestion) {
    setBusyId(question.id);
    setErrorMessage("");
    const supabase = createClient();
    const slug = await uniqueSlugFor(question.title);
    const { error } = await supabase
      .from("questions")
      .update({ status: "published", slug, published_at: new Date().toISOString() })
      .eq("id", question.id);
    setBusyId(null);
    if (error) {
      setErrorMessage(error.message);
      return;
    }
    void revalidateQuestionCaches();
    setQueue((prev) => prev.filter((q) => q.id !== question.id));
  }

  async function reject(question: PendingQuestion, feedback: string) {
    const reason = feedback.trim();
    setBusyId(question.id);
    setErrorMessage("");
    const supabase = createClient();
    const { error } = await supabase
      .from("questions")
      .update({ status: "rejected", rejection_reason: reason || null })
      .eq("id", question.id);
    setBusyId(null);
    if (error) {
      setErrorMessage(error.message);
      return;
    }
    void revalidateQuestionCaches();
    setQueue((prev) => prev.filter((q) => q.id !== question.id));
  }

  if (queue.length === 0) {
    return <p className="text-sm text-muted">No pending questions right now.</p>;
  }

  return (
    <div className="flex flex-col gap-4">
      {errorMessage && <p role="alert" className="text-sm text-danger">{errorMessage}</p>}
      {queue.map((q) => {
        const authorName = q.profiles?.display_name || q.profiles?.username || "Unknown user";
        return (
          <div key={q.id} className="card">
            <div className="mb-2 flex flex-wrap items-center gap-2 font-mono text-xs text-muted">
              <span>
                By <bdi>{authorName}</bdi>
              </span>
              {q.is_anonymous && (
                <span className="tag-chip" title="Will be published as anonymous">
                  🕶️ anonymous
                </span>
              )}
              <span>&middot;</span>
              <TimeAgo iso={q.created_at} />
              {q.locale === "ar" && <span className="tag-chip">AR</span>}
            </div>
            <BidiBlock
              as="h2"
              text={q.title}
              lang={q.locale}
              className="mb-1 font-display text-xl font-bold leading-snug text-fg"
            />
            <MentionText
              text={q.body}
              knownHandles={[]}
              className="mb-3 break-words text-sm text-muted"
            />
            {q.images.length > 0 && (
              <div className="mb-4 max-w-md">
                <QuestionImages images={q.images} />
              </div>
            )}
            {q.tags.length > 0 && (
              <div dir={detectDirection(q.title)} className="mb-3 flex flex-wrap gap-1.5">
                {q.tags.map((tag) => (
                  <span key={tag} className="tag-chip">
                    {tag}
                  </span>
                ))}
              </div>
            )}
            {rejecting?.id === q.id ? (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  void reject(q, rejecting.reason);
                }}
                className="border-t border-border pt-4"
              >
                <label
                  htmlFor={`reason-${q.id}`}
                  className="mb-1.5 block text-sm font-medium text-fg"
                >
                  Feedback for the author{" "}
                  <span className="font-normal text-muted">(optional)</span>
                </label>
                <textarea
                  id={`reason-${q.id}`}
                  autoFocus
                  rows={2}
                  value={rejecting.reason}
                  onChange={(e) => setRejecting({ id: q.id, reason: e.target.value })}
                  {...typingDirection(rejecting.reason)}
                  className="field w-full"
                />
                <div className="mt-3 flex gap-2">
                  <button
                    type="submit"
                    disabled={busyId === q.id}
                    className="btn-ghost btn-danger"
                  >
                    Reject question
                  </button>
                  <button type="button" onClick={() => setRejecting(null)} className="btn-ghost">
                    Cancel
                  </button>
                </div>
              </form>
            ) : (
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => publish(q)}
                  disabled={busyId === q.id}
                  className="btn-primary"
                >
                  Publish
                </button>
                <button
                  type="button"
                  onClick={() => setRejecting({ id: q.id, reason: "" })}
                  disabled={busyId === q.id}
                  className="btn-ghost"
                >
                  Reject
                </button>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
