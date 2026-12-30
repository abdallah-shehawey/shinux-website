/**
 * A card's tags, capped. Ten chips on one card made every card in its row as
 * tall as that one; the page behind the card still lists them all.
 */
export default function TagList({
  tags,
  max = 4,
  dir,
}: {
  tags: string[];
  max?: number;
  /** The side of the title above them, so the two start at the same edge. */
  dir?: "rtl" | "ltr";
}) {
  if (tags.length === 0) return null;

  // Never "+1": the chip that would say so takes the room of the tag it hides.
  const shown = tags.length <= max + 1 ? tags : tags.slice(0, max);
  const rest = tags.slice(shown.length);

  return (
    <ul aria-label="Tags" className="flex flex-wrap gap-1.5" dir={dir}>
      {shown.map((tag) => (
        <li key={tag} className="tag-chip">
          <bdi>{tag}</bdi>
        </li>
      ))}
      {rest.length > 0 && (
        <li className="tag-chip" title={rest.join(", ")}>
          <bdi dir="ltr">+{rest.length}</bdi>
          <span className="sr-only"> more: {rest.join(", ")}</span>
        </li>
      )}
    </ul>
  );
}
