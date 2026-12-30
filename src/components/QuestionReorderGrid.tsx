"use client";

import QuestionCard from "./QuestionCard";
import DragReorderList from "./DragReorderList";
import { revalidateQuestionCaches } from "@/lib/revalidate-questions";
import type { QuestionSummary } from "@/lib/questions";

export default function QuestionReorderGrid({
  initialItems,
  canReorder,
  reordering,
}: {
  initialItems: QuestionSummary[];
  canReorder: boolean;
  reordering: boolean;
}) {
  const gridClassName = "grid gap-4 sm:auto-rows-fr sm:grid-cols-2 lg:grid-cols-3";

  const grid = (items: QuestionSummary[]) => (
    <div className={`reveal ${gridClassName}`}>
      {items.map((question) => (
        <QuestionCard key={question.id} question={question} />
      ))}
    </div>
  );

  return (
    <DragReorderList
      initialItems={initialItems}
      getId={(q) => q.id}
      table="question_order"
      idColumn="question_id"
      onPersisted={() => void revalidateQuestionCaches()}
      gridClassName={gridClassName}
      renderNormal={grid}
      canReorder={canReorder}
      reordering={reordering}
      renderCard={(item) => <QuestionCard question={item} />}
    />
  );
}
