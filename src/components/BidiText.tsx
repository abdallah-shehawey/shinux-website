import type { HTMLAttributes } from "react";
import { bidiSegments, detectDirection, type Direction } from "@/lib/bidi";

/**
 * One line of plain text (a title, a caption, a notification) inside a block that
 * runs `dir`. The parts the browser would take apart are isolated: "C++" in an
 * Arabic title, or the whole title when it is English and the block is not.
 */
export default function BidiText({ text, dir }: { text: string; dir: Direction }) {
  return bidiSegments(text, dir).map((segment, i) =>
    segment.dir ? (
      <bdi key={i} dir={segment.dir}>
        {segment.text}
      </bdi>
    ) : (
      segment.text
    ),
  );
}

/** The same as a block of its own, on the side the text reads from. */
export function BidiBlock({
  as: Tag = "p",
  text,
  page,
  ...props
}: {
  as?: "p" | "h2" | "h3";
  text: string;
  /** The direction of the page around it, when that is known. */
  page?: Direction;
} & Omit<HTMLAttributes<HTMLElement>, "dir" | "children">) {
  const dir = detectDirection(text, page);
  return (
    <Tag dir={dir} {...props}>
      <BidiText text={text} dir={dir} />
    </Tag>
  );
}
