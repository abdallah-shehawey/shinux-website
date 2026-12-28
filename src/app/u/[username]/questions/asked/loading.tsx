import { BackLinkSkeleton, QuestionCardSkeleton, SkeletonText } from "@/components/CardSkeletons";

// Skeleton matching the asked-questions listing: back link + title + question cards.
export default function Loading() {
  return (
    <div className="mx-auto w-full animate-pulse px-4 pt-6 pb-12 sm:px-8 lg:px-12">
      <BackLinkSkeleton />
      <div className="mb-8 mt-4 max-w-md">
        <SkeletonText lines={[2, 1]} lineHeight="h-9" bar="h-7 skeleton-bar" />
      </div>

      <div className="grid gap-4 sm:auto-rows-fr sm:grid-cols-2">
        {Array.from({ length: 4 }).map((_, i) => (
          <QuestionCardSkeleton key={i} />
        ))}
      </div>
    </div>
  );
}
