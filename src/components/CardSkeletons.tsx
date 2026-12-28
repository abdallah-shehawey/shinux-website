/**
 * Pieces shared by the loading screens, built row for row like the real thing so
 * that nothing moves when it arrives. Presentational only: the skeletons are
 * bundled for the client too (see route-skeletons.tsx).
 */

const BAR_WIDTHS = ["w-full", "w-11/12", "w-full", "w-5/6"];

/**
 * A paragraph: one bar per line of the copy it stands in for, each in a line box
 * of the same height, so the block is as tall as the text. Copy wraps differently
 * at every width: `lines` counts them on a phone, from `sm`, and from `lg`.
 */
export function SkeletonText({
  lines: [phone, sm = phone, lg = sm],
  lineHeight = "h-6",
  bar = "h-4 skeleton-bar",
  className = "",
}: {
  lines: [phone: number, sm?: number, lg?: number];
  lineHeight?: string;
  bar?: string;
  className?: string;
}) {
  return Array.from({ length: Math.max(phone, sm, lg) }, (_, i) => (
    <div
      key={i}
      className={`items-center ${lineHeight} ${className} ${i < phone ? "flex" : "hidden"} ${
        i < sm ? "sm:flex" : "sm:hidden"
      } ${i < lg ? "lg:flex" : "lg:hidden"}`}
    >
      <div className={`rounded ${bar} ${BAR_WIDTHS[i % BAR_WIDTHS.length]}`} />
    </div>
  ));
}

/** The "← Back to …" link above a title. */
export function BackLinkSkeleton({ width = "w-28" }: { width?: string }) {
  return (
    <div className="flex h-6 items-center">
      <div className={`h-3.5 ${width} rounded skeleton-bar`} />
    </div>
  );
}

/** Date line, two-line title, description, tags, then the author behind a rule. */
export function ArticleCardSkeleton() {
  return (
    <div className="card flex h-full min-w-0 flex-col gap-2 overflow-hidden">
      <div className="flex h-4 items-center">
        <div className="h-3 w-40 rounded bg-border/40" />
      </div>
      <div className="flex-1">
        <SkeletonText lines={[2]} lineHeight="h-7" bar="h-5 bg-border" />
        <div className="mt-1.5">
          <SkeletonText lines={[2]} lineHeight="h-[1.421875rem]" bar="h-3.5 bg-border/40" />
        </div>
      </div>
      <TagRow />
      <AuthorRow />
    </div>
  );
}

/** Title with its tag, three-line description, lesson count, author and GitHub. */
export function TrackCardSkeleton() {
  return (
    <div className="card flex h-full min-w-0 flex-col gap-2 overflow-hidden">
      <div className="flex h-7 items-center justify-between gap-2">
        <div className="h-5 w-3/5 rounded bg-border" />
        <div className="h-6 w-14 shrink-0 rounded-full border border-border" />
      </div>
      <div className="flex-1">
        <SkeletonText lines={[3]} lineHeight="h-[1.421875rem]" bar="h-3.5 bg-border/40" />
      </div>
      <div className="mt-1 flex h-4 items-center">
        <div className="h-3 w-20 rounded bg-border/30" />
      </div>
      <AuthorRow>
        <div className="h-3 w-24 rounded bg-border/30" />
      </AuthorRow>
    </div>
  );
}

/** Asker line, title, tags, then the answer count. */
export function QuestionCardSkeleton() {
  return (
    <div className="card flex h-full min-w-0 flex-col gap-2 overflow-hidden">
      <div className="flex h-6 items-center gap-2">
        <div className="h-5 w-5 rounded-full bg-border/40" />
        <div className="h-3 w-40 rounded bg-border/40" />
      </div>
      <div className="flex-1">
        <SkeletonText lines={[1]} lineHeight="h-7" bar="h-5 bg-border" />
      </div>
      <div className="flex flex-col gap-1.5">
        <TagRow />
        <TagRow />
      </div>
      <div className="mt-1 flex h-4 items-center">
        <div className="h-3 w-20 rounded bg-border/30" />
      </div>
    </div>
  );
}

function TagRow() {
  return (
    <div className="flex h-[1.65rem] gap-1.5">
      <div className="w-14 rounded-full border border-border" />
      <div className="w-16 rounded-full border border-border" />
      <div className="w-12 rounded-full border border-border" />
    </div>
  );
}

export function AuthorRow({ children }: { children?: React.ReactNode }) {
  return (
    <div className="mt-1 border-t border-border pt-2">
      <div className="flex h-6 items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <div className="h-5 w-5 rounded-full bg-border/40" />
          <div className="h-3 w-28 rounded bg-border/30" />
        </div>
        {children}
      </div>
    </div>
  );
}
