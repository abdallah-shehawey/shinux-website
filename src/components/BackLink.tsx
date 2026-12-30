import type { ComponentProps } from "react";
import Arrow from "./Arrow";
import Link from "./Link";

/** The way back up, at the top of a page. */
export default function BackLink({ children, ...link }: ComponentProps<typeof Link>) {
  return (
    <Link {...link} className="back-link">
      <Arrow to="left" />
      <span>{children}</span>
    </Link>
  );
}
