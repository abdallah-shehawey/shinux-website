import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { preloadArabicFont } from "@/lib/arabic-font";
import { questionSide } from "@/lib/bidi";
import { getQuestionThread } from "@/lib/questions";
import { createClient, getCurrentUser } from "@/lib/supabase/server";
import { pageMetadata } from "@/lib/metadata";
import { breadcrumbSchema, questionSchema } from "@/lib/structured-data";
import type { ThreadViewer } from "@/lib/viewer";
import Link from "@/components/Link";
import QuestionContent from "@/components/QuestionContent";
import QuestionActions from "@/components/QuestionActions";
import AnswerThread from "@/components/AnswerThread";
import AnswerForm from "@/components/AnswerForm";
import JsonLd from "@/components/JsonLd";

// Arabic slugs have to be percent-encoded wherever a full URL is written out.
const questionPath = (slug: string) => `/questions/${encodeURIComponent(slug)}`;

function excerpt(text: string, max = 160): string {
  const plain = text.replace(/[#*`>_\-\[\]()]/g, " ").replace(/\s+/g, " ").trim();
  return plain.length > max ? `${plain.slice(0, max - 1)}…` : plain;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const thread = await getQuestionThread(slug);
  if (!thread) notFound();
  const { question, answers } = thread;

  return pageMetadata({
    title: question.title,
    // Plenty of questions are all title and no body. The answer is then the
    // best summary there is, and better than repeating the title.
    description: excerpt(question.body) || excerpt(answers[0]?.body ?? ""),
    path: questionPath(question.slug),
    locale: question.locale,
  });
}

export default async function QuestionDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  // The whole public thread (question + rendered bodies + answers + replies)
  // comes from the Next data cache — only the auth lookup is per-request.
  const [thread, user] = await Promise.all([getQuestionThread(slug), getCurrentUser()]);
  if (!thread) notFound();
  const { question, questionHtml, answers, repliesByAnswer, mentionHandles } = thread;
  const side = questionSide(question.title, question.locale);
  if (side === "rtl") preloadArabicFont();

  // Session-scoped read: only signed-in visitors pay it. One profile row does
  // two jobs — gating the admin controls, and giving the composers an avatar to
  // draw next to the box.
  let isAdmin = false;
  let viewer: ThreadViewer | null = null;
  if (user) {
    const supabase = await createClient();
    const { data: profile } = await supabase
      .from("profiles")
      .select("role, display_name, username, avatar_url")
      .eq("id", user.id)
      .single();
    isAdmin = profile?.role === "admin";
    viewer = {
      id: user.id,
      displayName: profile?.display_name || profile?.username || "You",
      username: profile?.username ?? null,
      avatarUrl: profile?.avatar_url ?? null,
    };
  }

  // Built from question.slug (straight from the DB) rather than the route
  // param — Next.js hands dynamic segments to this component still
  // percent-encoded for non-ASCII (Arabic) slugs, see getQuestionBySlug.
  const currentPath = `/questions/${question.slug}`;

  return (
    <>
      <div className="sticky top-14 z-10 bg-bg">
        <div className="mx-auto flex h-11 w-full max-w-3xl items-center px-4 sm:px-6">
          <Link
            href="/questions"
            scroll={false}
            className="text-sm text-muted transition-colors hover:text-accent"
          >
            &larr; Back to questions
          </Link>
        </div>
      </div>

      {/* A discussion reads as a column, not a page-wide document: the thread is
          capped so a long answer keeps a comfortable measure and the replies
          stay visibly nested under what they answer. */}
      <div className="mx-auto w-full max-w-3xl px-4 pt-2 pb-16 sm:px-6">
        <JsonLd
          data={questionSchema({
            title: question.title,
            text: excerpt(question.body, 500),
            path: questionPath(question.slug),
            locale: question.locale,
            createdAt: question.created_at,
            author: { name: question.author_display, username: question.author_username },
            answers: answers.map((a) => ({
              id: a.id,
              text: excerpt(a.body, 500),
              createdAt: a.created_at,
              accepted: a.is_accepted,
              author: {
                name: a.author_display ?? "Deleted user",
                username: a.author_username,
              },
            })),
          })}
        />
        <JsonLd
          data={breadcrumbSchema([
            { name: "Questions", path: "/questions" },
            { name: question.title, path: questionPath(question.slug) },
          ])}
        />

        <QuestionContent
          questionId={question.id}
          authorId={question.author_id}
          currentUserId={user?.id ?? null}
          title={question.title}
          body={question.body}
          bodyHtml={questionHtml}
          locale={question.locale}
          tags={question.tags}
          images={question.images ?? []}
          authorDisplay={question.author_display}
          authorUsername={question.author_username}
          authorAvatar={question.author_avatar}
          createdAt={question.created_at}
          isAdmin={isAdmin}
        />

        <QuestionActions />

        {/* The answers section follows the QUESTION's language: its heading and
            composer belong to the question, while each answer inside sets its
            own direction from its own text. */}
        <section
          dir={side}
          className="mt-4 border-t border-border pt-5"
        >
          {/* dir="ltr" on the English UI strings inside this section: without
              it, an Arabic question's section reorders "1 answer" to
              "answer 1" and throws the full stop to the front of a sentence.
              The attribute isolates them, so they still sit on the section's
              own side. */}
          <h2 className="mb-4 text-sm font-semibold text-muted">
            <span dir="ltr">
              {answers.length === 0
                ? "Answers"
                : `${answers.length} ${answers.length === 1 ? "answer" : "answers"}`}
            </span>
          </h2>

          {answers.length === 0 ? (
            <p className="mb-5 text-sm text-muted">
              <bdi dir="ltr">No answers yet. Be the first to help out.</bdi>
            </p>
          ) : (
            <div className="mb-6 flex flex-col gap-5">
              {answers.map((answer) => (
                <AnswerThread
                  key={answer.id}
                  answer={answer}
                  replies={repliesByAnswer[answer.id] ?? []}
                  viewer={viewer}
                  loginNext={currentPath}
                  isAdmin={isAdmin}
                  mentionHandles={mentionHandles}
                />
              ))}
            </div>
          )}

          <AnswerForm questionId={question.id} viewer={viewer} loginNext={currentPath} />
        </section>
      </div>
    </>
  );
}
