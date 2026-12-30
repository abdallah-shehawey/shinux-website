import type { ReactNode } from "react";

/** What a reader sees in place of a page: nothing there, or something broke. */
export default function StatusScreen({
  code,
  title,
  terminal,
  actions,
  children,
}: {
  code: string;
  title: string;
  /** The same thing, said the way the shell would. */
  terminal: string;
  actions: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col items-center px-4 pt-16 pb-20 text-center sm:px-8">
      <p className="status-code"><span className="shine">{code}</span></p>
      <h1 className="page-title mt-5">{title}</h1>
      <div className="mt-3 text-muted">{children}</div>
      <p className="mt-6 max-w-full rounded-[var(--radius)] border border-border bg-card px-4 py-2.5 font-mono text-xs break-words text-muted sm:text-sm">
        <span className="text-accent">$</span> {terminal}
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">{actions}</div>
    </div>
  );
}
