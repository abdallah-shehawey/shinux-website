import type { ReactNode } from "react";
import type { Author } from "@/lib/site";
import Link from "./Link";

/** Who the site is by, at the head of the About page. Opens their public profile. */
export default function AboutCard({
  author,
  jobTitle,
  photo,
}: {
  author: Author;
  jobTitle: string;
  /** What fills the circle. */
  photo: ReactNode;
}) {
  return (
    <Link href={`/u/${author.username}`} page={{ title: author.name }} className="card about-card">
      <span className="about-photo">{photo}</span>
      <span className="min-w-0">
        <span className="block font-display text-[1.4rem] font-bold leading-tight text-fg">
          {author.name}
        </span>
        <span className="mt-1.5 block text-sm leading-snug text-muted">{jobTitle}</span>
      </span>
    </Link>
  );
}
