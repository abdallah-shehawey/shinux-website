import type { Metadata } from "next";
import { preloadArabicFont } from "@/lib/arabic-font";
import { getCachedPublicQuestions, getAllQuestionTags } from "@/lib/questions";
import { getQuestionOrder } from "@/lib/question-order";
import { pageMetadata } from "@/lib/metadata";
import { QuestionsHead } from "@/components/PageHeads";
import QuestionsBrowser from "@/components/QuestionsBrowser";

export const metadata: Metadata = pageMetadata({
  title: "Questions",
  description:
    "Linux questions asked by the community and answered by anyone — a searchable Q&A archive in Arabic and English.",
  path: "/questions",
});

// Statically prerendered — see the note in src/app/articles/page.tsx. Every
// read here goes through the shared "questions" data-cache tag, so asking,
// answering, approving or reordering still refreshes this page immediately
// (revalidateQuestionCaches → updateTag("questions")), while an ordinary visit
// costs no server render at all.
export default async function QuestionsPage() {
  const [questions, tags, order] = await Promise.all([
    getCachedPublicQuestions(),
    getAllQuestionTags(),
    getQuestionOrder(),
  ]);

  // The titles, which is all the Arabic there is here.
  if (questions.some((question) => question.locale === "ar")) preloadArabicFont([600]);

  return (
    <div className="mx-auto w-full gutter pt-6 pb-12">
      <QuestionsHead count={questions.length} />

      <QuestionsBrowser questions={questions} order={order} tags={tags} />
    </div>
  );
}
