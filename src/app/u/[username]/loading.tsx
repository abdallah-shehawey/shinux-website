// Skeleton matching a public profile: the card with the avatar, the row of
// links, then the three count tiles.
export default function Loading() {
  return (
    <div className="mx-auto w-full animate-pulse px-4 pt-6 pb-12 sm:px-8 lg:px-12">
      <div className="card flex items-center gap-4">
        <div className="h-16 w-16 shrink-0 rounded-full bg-border" />
        <div className="min-w-0 flex-1">
          <div className="flex h-7 items-center">
            <div className="h-5 w-44 max-w-full rounded bg-border" />
          </div>
          <div className="flex h-5 items-center">
            <div className="h-3.5 w-32 max-w-full rounded bg-border/40" />
          </div>
          <div className="flex h-5 items-center">
            <div className="h-3.5 w-40 max-w-full rounded bg-border/40" />
          </div>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        <div className="h-11 w-28 rounded-lg border border-border bg-card" />
        <div className="h-11 w-28 rounded-lg border border-border bg-card" />
        <div className="h-11 w-28 rounded-lg border border-border bg-card" />
      </div>

      <div className="mt-10 grid grid-cols-2 gap-4 sm:grid-cols-3">
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="card flex flex-col items-center gap-1 py-6">
            <div className="flex h-8 items-center">
              <div className="h-6 w-10 rounded bg-border" />
            </div>
            <div className="flex h-5 items-center">
              <div className="h-3.5 w-16 rounded bg-border/40" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
