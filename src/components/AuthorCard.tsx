import Arrow from "@/components/Arrow";
import Link from "@/components/Link";
import UserPhoto from "@/components/UserPhoto";
import type { Author } from "@/lib/site";

// Generic author card: takes an Author as props rather than assuming a single
// hard-coded writer, so it keeps working if the site grows multiple authors
// later (spec §12). Links to the author's public profile.
export default function AuthorCard({
  author,
  label,
}: {
  author: Author;
  label: string;
}) {
  const initial = author.name.trim().charAt(0).toUpperCase();

  return (
    <Link
      href={`/u/${author.username}`}
      page={{ title: author.name }}
      className="card row-card flex items-center gap-3.5"
    >
      <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-full bg-accent font-mono text-lg font-bold text-accent-fg">
        {author.avatar ? (
          <UserPhoto src={author.avatar} alt={author.name} />
        ) : (
          initial
        )}
      </div>
      <div className="min-w-0">
        <p className="text-xs text-muted">{label}</p>
        <p className="font-display text-lg font-bold leading-tight text-fg">{author.name}</p>
      </div>
      <Arrow to="out" className="card-go" />
    </Link>
  );
}
