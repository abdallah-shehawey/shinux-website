import { BackLinkSkeleton, SkeletonText } from "@/components/CardSkeletons";

// Skeleton matching the user tutorials listing: back link + title + 3-col track group cards.
export default function Loading() {
  return (
    <div className="mx-auto w-full animate-pulse px-4 pt-6 pb-12 sm:px-8 lg:px-12">
      <BackLinkSkeleton />
      <div className="mb-8 mt-4 max-w-md">
        <SkeletonText lines={[2, 1]} lineHeight="h-9" bar="h-7 skeleton-bar" />
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="card flex flex-col gap-1">
            <div className="flex h-6 items-center">
              <div className="h-5 w-3/4 rounded bg-border" />
            </div>
            <div className="flex h-5 items-center">
              <div className="h-4 w-24 rounded bg-border/40" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
