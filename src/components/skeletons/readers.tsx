import type { CSSProperties } from "react";
import type { Direction } from "@/lib/bidi";
import type { PagePreview } from "@/lib/page-preview";
import Arrow from "../Arrow";
import Avatar from "../Avatar";
import BidiText from "../BidiText";
import QuestionActions from "../QuestionActions";
import TimeAgo from "../TimeAgo";
import { Bar, ChipBar, Dot, Lines, Repeat, Waiting } from "./parts";

/** An article, a lesson and a question while they are on their way. */

type Screen = { preview: PagePreview };

/** The bar under the header with the way back in it. */
function BackBar({ children, column = "gutter" }: { children: React.ReactNode; column?: string }) {
  return (
    <div className="top-[calc(3.5rem+1px)] z-10 bg-bg lg:sticky">
      <div className={`mx-auto flex h-11 w-full items-center text-sm text-muted ${column}`}>
        <span className="back-link">
          <Arrow to="left" />
          <span>{children}</span>
        </span>
      </div>
    </div>
  );
}

const RAIL = "onpage card reader-rail reader-rail-fill flex flex-col overflow-hidden";
const RAIL_PADDING: CSSProperties = { padding: "0.6rem" };

/** Two sections with a couple of parts in each, over and over: enough for the tallest screen. */
const SECTIONS = ["52%", "3:70%", "3:58%", "44%", "66%", "3:80%", "3:52%", "38%", "60%", "3:64%"];

function ContentsRail({ dir }: { dir: Direction }) {
  return (
    <aside className="hidden lg:flex lg:flex-col">
      <div className={RAIL} style={RAIL_PADDING} dir={dir}>
        <p className="onpage-head shrink-0">On this page</p>
        <Waiting className="min-h-0 flex-1 overflow-hidden py-1.5">
          <ol className="onpage-list">
            {[...SECTIONS, ...SECTIONS, ...SECTIONS].map((section, i) => {
              const [w, depth] = section.split(":").reverse();
              return (
                <li key={i} data-depth={depth ?? "2"}>
                  <a>
                    <Bar w={w} />
                  </a>
                </li>
              );
            })}
          </ol>
        </Waiting>
      </div>
    </aside>
  );
}

function LessonsRail() {
  return (
    <aside className="hidden lg:flex lg:flex-col">
      <div className={RAIL} style={RAIL_PADDING}>
        <p className="onpage-head mb-1.5 shrink-0">Lessons</p>
        <Waiting className="min-h-0 flex-1 overflow-hidden">
          <ul className="space-y-0.5 text-sm text-muted">
            {Array.from({ length: 30 }, (_, i) => (
              <li key={i} className="flex items-center gap-2.5 px-2.5 py-2">
                <span className="w-5 shrink-0 text-end font-mono text-xs tabular-nums opacity-80">
                  {i + 1}
                </span>
                <span className="w-full">
                  <Bar w={["82%", "70%", "90%", "64%", "76%"][i % 5]} />
                </span>
              </li>
            ))}
          </ul>
        </Waiting>
      </div>
    </aside>
  );
}

/** The contents of the page on a phone. */
function ContentsBar() {
  return (
    <div className="onpage-bar lg:hidden">
      <div className="onpage-toggle">
        <svg className="onpage-ring" viewBox="0 0 24 24" aria-hidden>
          <circle cx="12" cy="12" r="9.5" />
        </svg>
        <span className="onpage-now">On this page</span>
      </div>
    </div>
  );
}

function Title({ preview }: Screen) {
  const dir = preview.dir ?? "ltr";
  return preview.title ? (
    <BidiText text={preview.title} dir={dir} />
  ) : (
    <Lines lines={1} last="70%" />
  );
}

function Tags({ tags, bars }: { tags?: string[]; bars: string[] }) {
  return (
    <div className="mt-4 flex flex-wrap gap-1.5">
      {tags
        ? tags.map((tag) => (
            <span key={tag} className="tag-chip">
              <bdi>{tag}</bdi>
            </span>
          ))
        : bars.map((w) => <ChipBar key={w} w={w} />)}
    </div>
  );
}

/** The writing itself: what it says cannot be known, only that it is text. */
function Text({ dir }: { dir: Direction }) {
  return (
    <Waiting>
      <div className="prose prose-float max-w-none" dir={dir}>
        <p>
          <Lines lines={[5, 3]} />
        </p>
        <h2>
          <Bar w="15rem" />
        </h2>
        <p>
          <Lines lines={[4, 2]} last="84%" />
        </p>
        <div className="my-6 h-36 rounded-[var(--radius)] border border-border bg-card" />
        <p>
          <Lines lines={[6, 4]} last="46%" />
        </p>
        <h2>
          <Bar w="9rem" />
        </h2>
        <p>
          <Lines lines={[5, 4]} />
        </p>
      </div>
    </Waiting>
  );
}

export function ArticleScreen({ preview }: Screen) {
  const dir = preview.dir ?? "ltr";
  const isRtl = dir === "rtl";
  const lang = isRtl ? "ar" : "en";
  return (
    <>
      <BackBar>Back to articles</BackBar>
      <div className="mx-auto w-full gutter pt-4 pb-12">
        <article className="mt-4 lg:mt-0">
          <div
            className={`grid gap-6 lg:gap-8 ${isRtl ? "lg:grid-cols-[17rem_1fr]" : "lg:grid-cols-[1fr_17rem]"}`}
          >
            <div className={`min-w-0 ${isRtl ? "lg:order-2" : ""}`}>
              <div className="mb-4 flex flex-wrap items-center gap-3">
                <p className="font-mono text-xs text-muted">{preview.note ?? <Bar w="12rem" />}</p>
              </div>
              <header className="mb-8" dir={dir} lang={lang}>
                <h1 className="page-title">
                  <Title preview={preview} />
                </h1>
                <Tags tags={preview.tags} bars={["4rem", "3.5rem", "5rem"]} />
              </header>
              <div className="flow-root" dir={dir}>
                <ContentsBar />
                <Text dir={dir} />
              </div>
            </div>
            <ContentsRail dir={dir} />
          </div>
        </article>
      </div>
    </>
  );
}

export function LessonScreen({ preview }: Screen) {
  const dir = preview.dir ?? "ltr";
  return (
    <>
      <BackBar>{preview.parent ?? <Bar w="8rem" />}</BackBar>
      <div className="mx-auto w-full gutter pt-4 pb-12">
        <article className="mt-6 grid gap-6 lg:mt-0 lg:grid-cols-[16rem_1fr_17rem] lg:gap-7">
          <LessonsRail />
          <div className="min-w-0">
            <div className="mb-6 lg:hidden">
              <div className="rounded-[var(--radius)] border border-border bg-card px-4 py-3 text-sm font-semibold">
                <Bar w="7rem" />
              </div>
            </div>
            <header className="mb-8" dir={dir}>
              <p className="mb-3 font-mono text-xs text-muted">{preview.note ?? <Bar w="5rem" />}</p>
              <h1 className="page-title">
                <Title preview={preview} />
              </h1>
              {preview.tags?.length !== 0 && <Tags tags={preview.tags} bars={["4rem", "3.5rem"]} />}
            </header>
            <div className="flow-root">
              <ContentsBar />
              <Text dir={dir} />
            </div>
          </div>
          <ContentsRail dir={dir} />
        </article>
      </div>
    </>
  );
}

function Bubble({ lines, w }: { lines: number; w: string }) {
  return (
    <div className="bubble text-sm" style={{ width: w }}>
      <p>
        <Bar w="7rem" />
      </p>
      <Lines lines={lines} />
    </div>
  );
}

export function QuestionScreen({ preview }: Screen) {
  const { dir = "rtl", author, time } = preview;
  return (
    <>
      <BackBar column="max-w-3xl px-4 sm:px-6">Back to questions</BackBar>
      <div className="mx-auto w-full max-w-3xl px-4 pt-2 pb-16 sm:px-6">
        <article dir={dir} lang={dir === "rtl" ? "ar" : "en"}>
          <header className="flex items-center gap-3">
            {author ? (
              <Avatar name={author.name} avatar={author.avatar} size="lg" />
            ) : (
              <Dot className="h-10 w-10" />
            )}
            <div className="min-w-0 flex-1">
              <span className="block truncate font-semibold text-fg">
                {author ? <bdi>{author.name}</bdi> : <Bar w="8rem" />}
              </span>
              <p className="flex items-center gap-2 font-mono text-xs text-muted">
                {time ? <TimeAgo iso={time} /> : <Bar w="2.4rem" />}
                {dir === "rtl" && (
                  <span className="rounded-full border border-border px-1.5 py-px text-[0.65rem]">
                    AR
                  </span>
                )}
              </p>
            </div>
          </header>
          <h1 className="question-title mt-4">
            <Title preview={preview} />
          </h1>
          <div className="prose mt-3 max-w-none">
            <p>
              <Lines lines={[3, 2]} />
            </p>
          </div>
          {preview.tags?.length !== 0 && <Tags tags={preview.tags} bars={["4rem", "5rem"]} />}
        </article>
        <QuestionActions />
        <section dir={dir} className="mt-4 border-t border-border pt-5">
          <h2 className="mb-4 text-sm font-semibold">
            <Bar w="4rem" />
          </h2>
          <Waiting className="mb-6 flex flex-col gap-5">
            <Repeat times={2}>
              <div className="flex gap-2.5">
                <Dot className="h-8 w-8" />
                <div className="min-w-0 flex-1">
                  <Bubble lines={6} w="min(100%, 36rem)" />
                </div>
              </div>
            </Repeat>
          </Waiting>
        </section>
      </div>
    </>
  );
}
