import { AuthorRow, BackLinkSkeleton, SkeletonText } from "@/components/CardSkeletons";

// Skeleton matching the track listing page: back link + title + 2-col lesson
// cards.
//
// The card below mirrors the real one row for row — number, title with its
// arrow, a clamped description, the reading time, then the author behind a
// rule. It used to be a third shorter than the card that replaced it, so the
// whole grid rose by a couple of hundred pixels on handover.
export default function Loading() {
  return (
    <div className="mx-auto w-full animate-pulse px-4 pt-6 pb-12 sm:px-8 lg:px-12">
      {/* ← All tutorials */}
      <BackLinkSkeleton />

      {/* Header */}
      <div className="mb-8 mt-4">
        <div className="flex items-center gap-3">
          <div className="h-9 w-56 rounded skeleton-bar sm:w-72" />
          <div className="h-6 w-14 rounded-full border border-border bg-card" />
        </div>
        <div className="mt-2 max-w-5xl">
          <SkeletonText lines={[4, 2]} />
        </div>
        {/* Author · View on GitHub */}
        <div className="mt-3 flex h-6 items-center gap-3">
          <div className="flex items-center gap-2">
            <div className="h-5 w-5 rounded-full skeleton-bar" />
            <div className="h-3 w-28 rounded skeleton-bar" />
          </div>
          <div className="h-3 w-1 rounded bg-border/40" />
          <div className="flex items-center gap-1.5">
            <div className="h-4 w-4 rounded skeleton-bar" />
            <div className="h-3 w-24 rounded skeleton-bar" />
          </div>
        </div>
      </div>

      {/* Lesson cards grid */}
      <div className="grid gap-4 md:auto-rows-fr md:grid-cols-2">
        {Array.from({ length: 8 }).map((_, i) => (
          <div
            key={i}
            className="card flex items-start gap-4 md:min-h-[13.9rem]"
          >
            {/* 01, 02, … */}
            <div className="mt-1 h-4 w-6 rounded bg-border/60" />
            <div className="flex flex-1 flex-col gap-1">
              {/* Title, with the → on the far side */}
              <div className="flex h-6 items-center justify-between gap-2">
                <div className="h-5 w-3/5 rounded bg-border" />
                <div className="h-4 w-4 shrink-0 rounded bg-border/40" />
              </div>
              <div className="flex-1">
                <SkeletonText lines={[5, 4, 3]} lineHeight="h-5" bar="h-3.5 bg-border/40" />
              </div>
              {/* N min read */}
              <div className="flex h-4 items-center">
                <div className="h-3 w-20 rounded bg-border/30" />
              </div>
              <AuthorRow />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
