import { QuestionCardSkeleton, SkeletonText } from "@/components/CardSkeletons";

// Skeleton matching the questions index: title, intro line, search box, the row
// of tag chips, then the grid of question cards.
export default function Loading() {
  return (
    <div className="mx-auto w-full animate-pulse px-4 pt-6 pb-12 sm:px-8 lg:px-12">
      <div className="h-9 w-40 rounded skeleton-bar" />
      <div className="mt-2 max-w-xl">
        <SkeletonText lines={[2, 1]} />
      </div>

      <div className="mb-6 mt-8">
        <div className="h-11 w-full max-w-sm rounded-lg border border-border bg-card" />
      </div>
      <div className="mb-8 flex flex-wrap gap-2">
        {["w-10", "w-16", "w-20", "w-14", "w-16", "w-12"].map((width, i) => (
          <div key={i} className={`h-[1.65rem] rounded-full border border-border ${width}`} />
        ))}
      </div>

      <div className="grid gap-4 sm:auto-rows-fr sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <QuestionCardSkeleton key={i} />
        ))}
      </div>
    </div>
  );
}
