import { ArticleCardSkeleton, SkeletonText } from "@/components/CardSkeletons";

// Skeleton matching the articles index: title, intro line, the search box with
// the Filter button beside it, then the grid of article cards.
export default function Loading() {
  return (
    <div className="mx-auto w-full animate-pulse px-4 pt-6 pb-12 sm:px-8 lg:px-12">
      <div className="h-9 w-32 rounded skeleton-bar" />
      <div className="mt-2 max-w-md">
        <SkeletonText lines={[2, 1]} />
      </div>

      <div className="mb-8 mt-8 flex gap-2">
        <div className="h-11 min-w-44 max-w-sm flex-1 rounded-lg border border-border bg-card" />
        <div className="h-11 w-24 rounded-lg border border-border bg-card" />
      </div>

      <div className="grid gap-4 sm:auto-rows-fr sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 9 }).map((_, i) => (
          <ArticleCardSkeleton key={i} />
        ))}
      </div>
    </div>
  );
}
