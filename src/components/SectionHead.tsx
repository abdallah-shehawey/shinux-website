import Arrow from "./Arrow";
import Link from "./Link";

/** A section's title and the way to the rest of it. */
export default function SectionHead({
  title,
  href,
  more,
}: {
  title: string;
  href: string;
  more: string;
}) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-x-6 gap-y-1">
      <h2 className="text-[clamp(1.6rem,1.3rem+1.2vw,2.15rem)] font-bold leading-tight">{title}</h2>
      <Link href={href} className="more-link inline-flex items-center gap-1.5 py-1">
        {more} <Arrow />
      </Link>
    </div>
  );
}
