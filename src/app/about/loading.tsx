import { SkeletonText } from "@/components/CardSkeletons";

// Lines of text in each topic card: on a phone, side by side on a tablet, and on a
// desktop. A row is as tall as its longer card, hence the pairs.
const TOPICS: [number, number, number][] = [
  [10, 13, 9],
  [11, 13, 9],
  [6, 7, 5],
  [6, 7, 5],
];

const LINKS = ["w-34", "w-30", "w-27", "w-24", "w-27", "w-22", "w-30", "w-29", "w-28"];

// Skeleton matching the About page: title, then the author card and the contact
// links beside the bio — an opening paragraph over four topic cards — with the
// portfolio banner across the bottom. Same grid as the page, so on a phone the
// bio lands between the card and the links here too.
export default function Loading() {
  return (
    <div className="mx-auto w-full animate-pulse px-4 pt-6 pb-12 sm:px-8 lg:px-12">
      <div className="mb-6 h-9 w-24 rounded skeleton-bar" />

      <div className="grid gap-8 lg:grid-cols-[20rem_minmax(0,1fr)] lg:grid-rows-[auto_1fr] lg:gap-x-10">
        {/* Author card: the job title wraps in both narrow layouts */}
        <div className="card flex items-center gap-3">
          <div className="h-11 w-11 shrink-0 rounded-full bg-border" />
          <div className="min-w-0 max-w-52 flex-1">
            <SkeletonText lines={[2, 1, 2]} lineHeight="h-4" bar="h-3 bg-border/60" />
            <div className="flex h-6 items-center">
              <div className="h-4 w-36 rounded bg-border" />
            </div>
          </div>
        </div>

        {/* Bio */}
        <div className="lg:col-start-2 lg:row-span-2 lg:row-start-1">
          <SkeletonText lines={[9, 5, 4]} lineHeight="h-[1.828125rem]" bar="h-5 skeleton-bar" />
          <div className="mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
            {TOPICS.map((lines, i) => (
              <div key={i} className="card">
                <div className="mb-2 flex h-4 items-center">
                  <div className="h-3 w-20 rounded bg-border" />
                </div>
                <SkeletonText lines={lines} lineHeight="h-[1.625rem]" bar="h-4 bg-border/40" />
              </div>
            ))}
          </div>
        </div>

        {/* Contact links */}
        <div>
          <div className="mb-3 flex h-5 items-center">
            <div className="h-4 w-32 rounded skeleton-bar" />
          </div>
          <div className="flex flex-wrap gap-2">
            {LINKS.map((width, i) => (
              <div key={i} className={`h-11 ${width} rounded-lg border border-border bg-card`} />
            ))}
          </div>
        </div>
      </div>

      {/* Portfolio banner */}
      <div className="mt-12 h-[15.125rem] rounded-xl border border-border bg-card sm:h-[9.875rem] lg:h-[8.625rem]" />
    </div>
  );
}
