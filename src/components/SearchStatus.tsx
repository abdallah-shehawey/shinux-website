/**
 * Says how a search went to anyone who cannot see the list change under the
 * box. Always in the page, because a live region only announces a change to
 * text it already had.
 */
export default function SearchStatus({
  active,
  searching,
  count,
  noun,
}: {
  /** Whether anything is being searched for or filtered at all. */
  active: boolean;
  searching: boolean;
  count: number;
  /** Singular — "article", "lesson", "question". */
  noun: string;
}) {
  return (
    <p role="status" className="sr-only">
      {!active ? "" : searching ? "Searching…" : `${count} ${noun}${count === 1 ? "" : "s"} found`}
    </p>
  );
}
