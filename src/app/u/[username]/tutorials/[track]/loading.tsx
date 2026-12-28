import { BackLinkSkeleton } from "@/components/CardSkeletons";

// Skeleton matching the user track lessons listing: back link + title + lesson list.
export default function Loading() {
  return (
    <div className="mx-auto w-full animate-pulse px-4 pt-6 pb-12 sm:px-8 lg:px-12">
      <BackLinkSkeleton width="w-52" />

      <div className="mb-8 mt-4">
        <div className="h-9 w-72 max-w-full rounded skeleton-bar" />
        <div className="mt-2 flex h-6 items-center">
          <div className="h-4 w-56 rounded skeleton-bar" />
        </div>
      </div>

      <div className="flex flex-col gap-2">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="card flex items-center justify-between gap-3">
            <div className="h-4 w-3/4 rounded bg-border" />
            <div className="h-[1.65rem] w-10 shrink-0 rounded-full border border-border" />
          </div>
        ))}
      </div>
    </div>
  );
}
