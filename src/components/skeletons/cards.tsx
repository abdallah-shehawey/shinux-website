import type { ReactNode } from "react";
import Arrow from "../Arrow";
import { Bar, ChipBar, Dot, Lines, Repeat, Waiting } from "./parts";

/** The cards of the list pages, row for row. Next to each is the grid it stands in. */

function AuthorRow({ children }: { children?: ReactNode }) {
  return (
    <div className="mt-1 flex items-center justify-between gap-3 border-t border-border pt-2 text-xs">
      <span className="inline-flex items-center gap-1.5">
        <Dot className="h-5 w-5" />
        <Bar w="7rem" />
      </span>
      {children}
    </div>
  );
}

function ArticleCard() {
  return (
    <div className="card flex h-full flex-col gap-2.5">
      <p className="flex items-center gap-2 font-mono text-xs">
        <Bar w="11rem" />
        <Arrow to="out" className="card-go" />
      </p>
      <div className="flex-1">
        <h3 className="text-xl font-bold leading-snug">
          <Lines lines={[2, 1]} last="78%" />
        </h3>
        <p className="mt-1.5 text-sm leading-relaxed">
          <Lines lines={2} />
        </p>
      </div>
      <div className="tag-line">
        <ChipBar />
        <ChipBar w="5.5rem" />
        <ChipBar w="4rem" />
      </div>
      <AuthorRow />
    </div>
  );
}

export function ArticleCards({ count }: { count: number }) {
  return (
    <Waiting className="grid gap-4 sm:auto-rows-[minmax(var(--row-article),1fr)] sm:grid-cols-2 lg:grid-cols-3">
      <Repeat times={count}>
        <ArticleCard />
      </Repeat>
    </Waiting>
  );
}

function TrackCard() {
  return (
    <div className="card flex h-full min-w-0 flex-col gap-2.5 overflow-hidden">
      <div className="flex items-center gap-3">
        <h3 className="w-1/2 text-xl font-bold leading-snug">
          <Bar w="100%" />
        </h3>
        <ChipBar w="3.6rem" />
        <Arrow to="out" className="card-go" />
      </div>
      <p className="flex-1 text-sm leading-relaxed">
        <Lines lines={3} last="54%" />
      </p>
      <p className="mt-1 font-mono text-xs">
        <Bar w="4.6rem" />
      </p>
      <AuthorRow>
        <span className="p-1">
          <Bar w="6rem" />
        </span>
      </AuthorRow>
    </div>
  );
}

export function TrackCards({ count }: { count: number }) {
  return (
    <Waiting className="grid gap-4 sm:auto-rows-[minmax(var(--row-track),1fr)] sm:grid-cols-2 lg:grid-cols-3">
      <Repeat times={count}>
        <TrackCard />
      </Repeat>
    </Waiting>
  );
}

/** Nearly every question is in Arabic, so its title starts from the right. */
function QuestionCard() {
  return (
    <div className="card flex h-full flex-col gap-2.5">
      <p className="flex items-center gap-2 font-mono text-xs">
        <Dot className="h-5 w-5" />
        <Bar w="9rem" />
        <ChipBar w="5.4rem" />
        <Arrow to="out" className="card-go" />
      </p>
      <h3 className="flex-1 text-xl font-bold leading-snug" dir="rtl">
        <Lines lines={1} last="72%" />
      </h3>
      <div className="mt-1 flex items-end justify-between gap-3">
        <span className="pb-1 font-mono text-xs">
          <Bar w="4.4rem" />
        </span>
        <span className="tag-line">
          <ChipBar w="3.6rem" />
          <ChipBar w="4.8rem" />
        </span>
      </div>
    </div>
  );
}

export function QuestionCards({ count, cols = "lg:grid-cols-3" }: { count: number; cols?: string }) {
  return (
    <Waiting className={`grid gap-4 sm:auto-rows-[minmax(var(--row-question),1fr)] sm:grid-cols-2 ${cols}`}>
      <Repeat times={count}>
        <QuestionCard />
      </Repeat>
    </Waiting>
  );
}

function LessonCard({ n }: { n: number }) {
  return (
    <div className="card flex h-full items-start gap-4 max-sm:flex-col max-sm:gap-3">
      <span className="lesson-number">{String(n).padStart(2, "0")}</span>
      <div className="flex h-full w-full min-w-0 flex-1 flex-col gap-1.5">
        <h2 className="flex items-start gap-3 text-lg font-bold leading-snug">
          <Bar w="58%" />
          <Arrow to="out" className="card-go mt-1" />
        </h2>
        <p className="flex-1 text-sm leading-relaxed">
          <Lines lines={[5, 2]} last="48%" />
        </p>
        <p className="font-mono text-xs">
          <Bar w="5rem" />
        </p>
        <AuthorRow />
      </div>
    </div>
  );
}

export function LessonCards({ count }: { count: number }) {
  return (
    <Waiting className="grid gap-4 md:auto-rows-[minmax(var(--row-lesson),1fr)] md:grid-cols-2">
      {Array.from({ length: count }, (_, i) => (
        <LessonCard key={i} n={i + 1} />
      ))}
    </Waiting>
  );
}
