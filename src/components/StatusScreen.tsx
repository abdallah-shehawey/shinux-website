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
      <p className="font-mono text-5xl font-bold text-accent">{code}</p>
      <h1 className="mt-4 text-2xl font-bold tracking-tight sm:text-3xl">{title}</h1>
      <div className="mt-2 text-muted">{children}</div>
      <p className="mt-6 max-w-full rounded-lg border border-border bg-card px-4 py-2.5 font-mono text-xs break-words text-muted sm:text-sm">
        <span className="text-accent">$</span> {terminal}
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">{actions}</div>
    </div>
  );
}
