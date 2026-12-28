import {
  ArticleCardSkeleton,
  QuestionCardSkeleton,
  SkeletonText,
  TrackCardSkeleton,
} from "@/components/CardSkeletons";

// Skeleton matching the HomePage layout, section for section:
// - Hero: terminal box, then the text column beside the whoami card
// - Latest articles (3 cards)
// - Latest tutorials (3 cards)
// - Latest answered questions (3 cards)
//
// The section list and the spacing between them have to match `page.tsx`
// exactly. They drifted once — the tutorials section was added to the page and
// not to this file — and the result was a skeleton that handed over to a page
// with an extra band of cards in the middle, shoving everything below it down
// the moment the real content arrived.

// One "Latest …" band: heading + "Browse …" link + a row of cards. Every
// section on the home page is this shape; only the card differs.
function CardSection({
  headingWidth,
  linkWidth,
  card,
}: {
  headingWidth: string;
  linkWidth: string;
  card: React.ReactNode;
}) {
  return (
    <section>
      <div className="mb-4 flex h-7 items-center justify-between">
        <div className={`h-6 ${headingWidth} rounded skeleton-bar`} />
        <div className={`h-4 ${linkWidth} rounded skeleton-bar`} />
      </div>
      <div className="grid gap-4 sm:auto-rows-fr sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i}>{card}</div>
        ))}
      </div>
    </section>
  );
}

export default function Loading() {
  return (
    <div className="mx-auto w-full animate-pulse px-4 pt-6 pb-12 sm:px-8 lg:px-12">
      <div className="space-y-12">
        <section>
          {/* Terminal box — same max-w-2xl card TerminalHero renders into. */}
          <div className="mb-8">
            <div className="w-full max-w-2xl overflow-hidden rounded-xl border border-border bg-card shadow-lg">
              {/* Title bar with its three dots */}
              <div className="flex items-center gap-1.5 border-b border-border px-3.5 py-2.5">
                <span className="h-2.5 w-2.5 rounded-full bg-border" />
                <span className="h-2.5 w-2.5 rounded-full bg-border" />
                <span className="h-2.5 w-2.5 rounded-full bg-border" />
                <span className="ms-2 flex h-4 items-center">
                  <span className="h-3 w-8 rounded bg-border/60" />
                </span>
              </div>
              <div className="flex h-[7.25rem] flex-col gap-2 px-3 py-3 sm:h-[6.25rem] sm:px-4 sm:py-4">
                <div className="h-4 w-56 max-w-full rounded skeleton-bar" />
                <div className="h-4 w-full rounded skeleton-bar" />
                <div className="h-4 w-4/5 rounded skeleton-bar" />
              </div>
            </div>
          </div>

          {/* Hero text beside the whoami card, same two-column split. */}
          <div className="grid grid-cols-1 items-stretch gap-10 lg:grid-cols-[1fr_1.1fr]">
            <div className="flex h-full flex-col justify-center space-y-6">
              {/* Title. Centred on a phone, like all the copy in this column. */}
              <div className="mx-auto h-8 w-72 max-w-full rounded skeleton-bar sm:mx-0 sm:h-12 sm:w-[34rem]" />
              {/* Lead paragraph */}
              <div className="max-w-2xl">
                <SkeletonText
                  lines={[4, 2, 3]}
                  lineHeight="h-7"
                  bar="h-5 skeleton-bar"
                  className="justify-center sm:justify-start"
                />
              </div>
              {/* Second paragraph */}
              <div className="max-w-2xl">
                <SkeletonText
                  lines={[8, 4, 6]}
                  lineHeight="h-[1.421875rem]"
                  bar="h-3.5 skeleton-bar"
                  className="justify-center sm:justify-start"
                />
              </div>
              {/* Buttons */}
              <div className="flex flex-wrap justify-center gap-3 sm:justify-start">
                <div className="h-11 w-36 rounded-lg skeleton-bar" />
                <div className="h-11 w-36 rounded-lg border border-border bg-card" />
                <div className="h-11 w-36 rounded-lg border border-border bg-card" />
              </div>
            </div>

            {/* whoami card */}
            <div className="card flex flex-col justify-center">
              <div className="mb-1 flex h-4 items-center">
                <div className="h-3 w-20 rounded bg-border/60" />
              </div>
              <div className="mb-3 h-7 w-52 rounded skeleton-bar" />
              <div>
                <SkeletonText
                  lines={[14, 7, 8]}
                  lineHeight="h-[1.421875rem]"
                  bar="h-3.5 bg-border/40"
                />
              </div>
              {/* Highlight figures */}
              <div className="mt-5 grid grid-cols-3 gap-4 sm:flex sm:gap-6">
                {Array.from({ length: 3 }).map((_, i) => (
                  <div key={i} className="flex h-15 flex-col gap-1.5 pt-1 sm:h-11">
                    <div className="h-5 w-12 rounded skeleton-bar" />
                    <div className="h-3 w-20 max-w-full rounded bg-border/40" />
                  </div>
                ))}
              </div>
              <div className="mt-5 flex flex-wrap gap-3">
                <div className="h-11 w-44 rounded-lg skeleton-bar" />
                <div className="h-11 w-36 rounded-lg border border-border bg-card" />
              </div>
            </div>
          </div>
        </section>

        {/* Latest articles, latest tutorials, latest answered questions */}
        <CardSection headingWidth="w-32" linkWidth="w-28" card={<ArticleCardSkeleton />} />
        <CardSection headingWidth="w-36" linkWidth="w-32" card={<TrackCardSkeleton />} />
        <CardSection headingWidth="w-52" linkWidth="w-32" card={<QuestionCardSkeleton />} />
      </div>
    </div>
  );
}
