import { BackLinkSkeleton, SkeletonText } from "@/components/CardSkeletons";

// Skeleton matching the answers-given listing: back link + title + list rows.
export default function Loading() {
  return (
    <div className="mx-auto w-full animate-pulse px-4 pt-6 pb-12 sm:px-8 lg:px-12">
      <BackLinkSkeleton />
      <div className="mb-8 mt-4 max-w-md">
        <SkeletonText lines={[2, 1]} lineHeight="h-9" bar="h-7 skeleton-bar" />
      </div>

      <div className="flex flex-col gap-2">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="card">
            <div className="flex h-5 items-center">
              <div className="h-4 w-2/3 rounded bg-border" />
            </div>
            <div className="mt-1 flex h-4 items-center">
              <div className="h-3 w-full rounded bg-border/30" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
