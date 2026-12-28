import { SkeletonText, TrackCardSkeleton } from "@/components/CardSkeletons";

// Skeleton matching the tutorials hub: title + search box + grid of track
// cards + the "More resources" band of repo cards.
//
// That last section is part of the page and has to be part of this too — a
// skeleton that stops after the tracks hands over to a page with another band
// of cards below it, which reads as the page growing under the reader.
export default function Loading() {
  return (
    <div className="mx-auto w-full animate-pulse px-4 pt-6 pb-12 sm:px-8 lg:px-12">
      {/* Title */}
      <div className="h-9 w-40 rounded skeleton-bar" />
      <div className="mt-2 max-w-4xl">
        <SkeletonText lines={[3, 2, 1]} />
      </div>

      {/* Search box. The Clear button beside it only exists once something has
          been typed, so it is not part of the resting layout. */}
      <div className="mb-8 mt-8 flex gap-2">
        <div className="h-11 w-full max-w-sm rounded-lg border border-border bg-card" />
      </div>

      {/* Track cards. From `sm` up every row takes the height of the tallest card in
          the grid, one whose title wraps, so that is the height they get here. */}
      <div className="grid gap-4 sm:auto-rows-fr sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="sm:min-h-[17.4rem]">
            <TrackCardSkeleton />
          </div>
        ))}
      </div>

      {/* More resources — the five reference repos below the tracks */}
      <div className="mt-14">
        <div className="h-7 w-40 rounded skeleton-bar" />
        <div className="mt-1 max-w-3xl">
          <SkeletonText lines={[3, 2, 1]} />
        </div>
        <div className="mt-4 grid gap-4 sm:auto-rows-fr sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 5 }).map((_, i) => (
            // Same again for the repo cards, which have no author row.
            <div
              key={i}
              className="card flex h-full min-w-0 sm:min-h-[12.625rem] flex-col gap-2 overflow-hidden"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="h-7 w-3/5 rounded bg-border" />
                <div className="h-6 w-14 shrink-0 rounded-full border border-border bg-card" />
              </div>
              <div className="flex flex-1 flex-col gap-2">
                <div className="h-4 w-full rounded bg-border/40" />
                <div className="h-4 w-full rounded bg-border/40" />
                <div className="h-4 w-2/3 rounded bg-border/40" />
              </div>
              <div className="mt-1 h-3 w-32 rounded bg-border/30" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
