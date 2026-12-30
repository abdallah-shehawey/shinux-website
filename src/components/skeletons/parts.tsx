import type { ReactNode } from "react";

/**
 * What the loading screens are made of. They use the page's own elements and classes, and
 * only the words that are not known yet are bars: a bar sits on a line of text, in that
 * text's size, so every row is as tall as the one that replaces it.
 */

/** Words that are still to come. `w` is how long they are likely to be. */
export function Bar({ w, className = "" }: { w: string; className?: string }) {
  return <span className={`sk ${className}`} style={{ width: w }} />;
}

const LENGTHS = ["97%", "91%", "99%", "88%", "94%"];

/** A paragraph of `lines` lines, or one count for phones and one from `sm` up. */
export function Lines({ lines, last = "62%" }: { lines: number | [phone: number, wide: number]; last?: string }) {
  const [phone, wide] = typeof lines === "number" ? [lines, lines] : lines;
  return Array.from({ length: Math.max(phone, wide) }, (_, i) => (
    <span
      key={i}
      className={i >= wide ? "block sm:hidden" : i >= phone ? "hidden sm:block" : "block"}
    >
      <Bar w={i === Math.max(phone, wide) - 1 ? last : LENGTHS[i % LENGTHS.length]} />
    </span>
  ));
}

/** A tag whose name is not known. */
export function ChipBar({ w = "4.5rem" }: { w?: string }) {
  return (
    <span className="tag-chip" style={{ width: w }}>
      &nbsp;
    </span>
  );
}

export function Dot({ className }: { className: string }) {
  return <span className={`sk-block shrink-0 rounded-full ${className}`} />;
}

/** The part of the screen that is still a drawing: light passes over it now and then. */
export function Waiting({ className = "", children }: { className?: string; children: ReactNode }) {
  return <div className={`sk-waiting ${className}`}>{children}</div>;
}

export function Repeat({ times, children }: { times: number; children: ReactNode }) {
  return Array.from({ length: times }, (_, i) => <Slot key={i}>{children}</Slot>);
}
function Slot({ children }: { children: ReactNode }) {
  return children;
}
