// Skeleton matching the login page: title, one line, the two provider buttons,
// the divider, then the email form.
export default function Loading() {
  return (
    <div className="mx-auto max-w-sm animate-pulse px-4 pt-6 pb-12 sm:px-8">
      <div className="mx-auto mb-2 h-8 w-20 rounded skeleton-bar" />
      <div className="mx-auto mb-8 mt-3 h-4 w-72 max-w-full rounded skeleton-bar" />

      <div className="flex flex-col gap-4">
        <div className="h-11 rounded-lg border border-border bg-card" />
        <div className="h-11 rounded-lg border border-border bg-card" />

        <div className="flex h-4 items-center">
          <div className="h-px flex-1 bg-border" />
        </div>

        <div className="flex flex-col gap-3">
          <div className="h-11 rounded-lg border border-border" />
          <div className="h-11 rounded-lg bg-border" />
        </div>
      </div>
    </div>
  );
}
