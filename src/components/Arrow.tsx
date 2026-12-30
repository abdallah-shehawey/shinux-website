const PATHS = {
  right: "M5 12h14M12 5l7 7-7 7",
  left: "M19 12H5M12 5l-7 7 7 7",
  up: "M12 19V5M5 12l7-7 7 7",
  down: "M12 5v14M5 12l7 7 7-7",
  out: "M7 17 17 7M8 7h9v9",
};

/** The site's one arrow: out of a card to the page behind it, on from a button, or back. */
export default function Arrow({
  to = "right",
  className,
}: {
  to?: keyof typeof PATHS;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 24 24"
      width="16"
      height="16"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      className={className}
    >
      <path d={PATHS[to]} />
    </svg>
  );
}
