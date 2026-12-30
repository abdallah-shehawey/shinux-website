/**
 * The top of a section's front page: where you are, written the way a shell would
 * ("~/articles 40"), then the title and what is in it.
 */
export default function PageHeader({
  path,
  count,
  title,
  children,
}: {
  path: string;
  count?: number;
  title: React.ReactNode;
  children?: React.ReactNode;
}) {
  return (
    <header className="mb-8">
      <p aria-hidden className="mb-2 flex h-6 items-center gap-2 font-mono text-xs">
        <span className="text-muted">$</span>
        <span className="text-accent">{path}</span>
        {count !== undefined && <span className="tag-chip tabular-nums">{count}</span>}
      </p>
      <h1 className="page-title">{title}</h1>
      {children && <p className="mt-3 max-w-3xl text-muted">{children}</p>}
    </header>
  );
}
