import type { Direction } from "@/lib/bidi";
import type { PagePreview } from "@/lib/page-preview";
import Arrow from "./Arrow";
import BidiText from "./BidiText";
import Link from "./Link";

type Neighbour = {
  href: string;
  title: string;
  lang?: string;
  page: PagePreview;
};

function Card({
  to,
  side,
  forward,
}: {
  to: Neighbour;
  side: Direction;
  forward: boolean;
}) {
  // Onwards is to the left in an Arabic article.
  const arrow = <Arrow to={forward === (side === "ltr") ? "right" : "left"} className="shrink-0" />;
  return (
    <Link
      href={to.href}
      page={to.page}
      className={`card row-card flex flex-col gap-1.5 ${forward ? "sm:col-start-2 sm:items-end sm:text-end" : ""}`}
    >
      <span className="flex items-center gap-1.5 text-xs font-semibold text-muted">
        {!forward && arrow}
        {forward ? "Next" : "Previous"}
        {forward && arrow}
      </span>
      <span className="font-display text-lg font-bold leading-snug text-fg" lang={to.lang}>
        <BidiText text={to.title} dir={side} />
      </span>
    </Link>
  );
}

/** At the foot of an article or a lesson: the one before it and the one after. */
export default function PrevNext({
  label,
  prev,
  next,
  side = "ltr",
}: {
  label: string;
  prev?: Neighbour | null;
  next?: Neighbour | null;
  /** The article's: "next" is on the side its lines end at. */
  side?: Direction;
}) {
  if (!prev && !next) return null;
  return (
    <nav aria-label={label} dir={side} className="mt-8 grid gap-4 sm:grid-cols-2">
      {prev && <Card to={prev} side={side} forward={false} />}
      {next && <Card to={next} side={side} forward />}
    </nav>
  );
}
