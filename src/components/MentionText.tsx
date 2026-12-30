import { bodyDirection, directionRuns, isolatePhrases, type Direction } from "@/lib/bidi";
import { splitMentions } from "@/lib/mentions";
import Link from "./Link";

function Line({ text, dir, handles }: { text: string; dir: Direction; handles: string[] }) {
  return splitMentions(text, handles).map((segment, i) =>
    segment.type === "mention" ? (
      <Link key={i} href={`/u/${segment.handle}`} className="mention">
        @{segment.handle}
      </Link>
    ) : (
      isolatePhrases(segment.value, dir).map((part, j) =>
        part.dir ? (
          <bdi key={`${i}-${j}`} dir={part.dir}>
            {part.text}
          </bdi>
        ) : (
          part.text
        ),
      )
    ),
  );
}

/**
 * A comment or a reply: plain text, not Markdown, with its @mentions turned into
 * profile links. Each line sits on the side it reads from, as in a chat, and a
 * mention that opens one has no say in which (see src/lib/bidi.ts). Markdown bodies
 * get the same treatment in the render pipeline.
 *
 * `knownHandles` is the thread's resolved mention list: an @handle that is not in
 * it stays literal text.
 */
export default function MentionText({
  text,
  knownHandles,
  className = "",
}: {
  text: string;
  knownHandles: string[];
  className?: string;
}) {
  const runs = directionRuns(text);
  if (runs.length < 2) {
    const dir = bodyDirection(text);
    return (
      <p className={`whitespace-pre-wrap ${className}`} dir={dir}>
        <Line text={text} dir={dir} handles={knownHandles} />
      </p>
    );
  }
  return (
    <p className={`whitespace-pre-wrap ${className}`}>
      {runs.map((run, i) => (
        <span key={i} className="bidi-line" dir={run.dir}>
          <Line text={run.text} dir={run.dir} handles={knownHandles} />
        </span>
      ))}
    </p>
  );
}
