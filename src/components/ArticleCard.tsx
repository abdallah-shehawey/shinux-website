import type { ArticleMeta } from "@/lib/articles";
import type { Author } from "@/lib/site";
import Link from "./Link";
import AuthorInline from "./AuthorInline";
import BidiText, { BidiBlock } from "./BidiText";
import TagList from "./TagList";

export default function ArticleCard({
  article,
  readingLabel,
  author,
}: {
  article: ArticleMeta;
  readingLabel: string;
  /** Resolved from article.author (a username) via src/lib/authors.ts, when present. */
  author?: Author | null;
}) {
  const isRtl = article.locale === "ar";
  const side = isRtl ? "rtl" : "ltr";
  // Bilingual articles advertise every language they carry (e.g. "EN · AR");
  // single-language Arabic articles keep the plain "AR" tag as before.
  const langBadge =
    article.locales.length > 1
      ? article.locales.map((l) => l.toUpperCase()).join(" · ")
      : article.locale === "ar"
        ? "AR"
        : null;

  return (
    // Relative + a full-cover link underneath so the whole card still opens
    // the article, while the author footer's own link (above it, z-10) stays
    // independently clickable to their profile.
    <div className="card group relative flex h-full flex-col gap-2 transition-all duration-150 hover:border-accent">
      {/* data-skeleton-dir: an Arabic article opens into a mirrored reader, so
          its loading skeleton has to be mirrored from the first frame too —
          the URL alone can't say that. See NavigationPending. */}
      <Link
        href={`/articles/${article.slug}`}
        className="card-hit absolute inset-0 z-0"
        aria-label={article.title}
        data-skeleton-dir={isRtl ? "rtl" : undefined}
      />
      <p className="flex items-center gap-2 font-mono text-xs text-muted">
        <span>
          {article.date} · {readingLabel}
        </span>
        {langBadge && <span className="tag-chip">{langBadge}</span>}
      </p>
      <div className="flex-1" dir={side} lang={article.locale}>
        <h3 className="line-clamp-2 text-lg font-semibold text-fg group-hover:text-accent transition-colors">
          <BidiText text={article.title} dir={side} />
        </h3>
        {article.description && (
          <BidiBlock
            text={article.description}
            page={side}
            className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-muted"
          />
        )}
      </div>
      <TagList tags={article.tags} dir={side} />
      {author && (
        <div className="mt-1 border-t border-border pt-2 text-xs text-muted">
          <AuthorInline name={author.name} username={author.username} avatar={author.avatar} />
        </div>
      )}
    </div>
  );
}
