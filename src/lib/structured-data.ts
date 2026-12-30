import { ogCard, site, siteUrl, type Author } from "./site";

// schema.org descriptions of what each page is, for search engines. Everything
// here restates facts the page already shows — nothing is claimed only in the
// markup. Rendered through <JsonLd>, which handles the escaping.

const CONTEXT = "https://schema.org";

/** An absolute URL on this site, from a path that is already percent-encoded. */
export function absoluteUrl(path: string): string {
  return new URL(path, `${siteUrl}/`).toString();
}

/** Every profile that is a page on the web — an address like mailto: is not. */
const ownerProfiles = site.socials
  .flatMap((s) => (s.links ? s.links.map((l) => l.href) : [s.href]))
  .filter((href): href is string => Boolean(href?.startsWith("https://")));

export function personSchema(author: Author) {
  return {
    "@type": "Person",
    name: author.name,
    url: absoluteUrl(`/u/${author.username}`),
    ...(author.avatar ? { image: author.avatar } : {}),
  };
}

export function ownerSchema(author: Author) {
  return {
    ...personSchema(author),
    jobTitle: site.author.jobTitle,
    worksFor: { "@type": "Organization", name: site.author.company },
    sameAs: ownerProfiles,
  };
}

export function websiteSchema(author: Author) {
  return {
    "@context": CONTEXT,
    "@type": "WebSite",
    name: site.name,
    alternateName: `${site.name} — ${site.tagline}`,
    url: absoluteUrl("/"),
    description: site.description,
    inLanguage: ["en", "ar"],
    author: ownerSchema(author),
  };
}

export function articleSchema({
  type,
  title,
  description,
  path,
  locale,
  tags,
  author,
  date,
  readingMinutes,
}: {
  /** "TechArticle" for a lesson, "Article" for a standalone post. */
  type: "Article" | "TechArticle";
  title: string;
  description: string;
  path: string;
  locale: string;
  tags: string[];
  author: Author;
  /** YYYY-MM-DD. Lessons carry no date, so theirs is left out. */
  date?: string;
  readingMinutes: number;
}) {
  const url = absoluteUrl(path);
  return {
    "@context": CONTEXT,
    "@type": type,
    headline: title,
    ...(description ? { description } : {}),
    url,
    mainEntityOfPage: url,
    image: absoluteUrl(ogCard.url),
    inLanguage: locale,
    ...(tags.length > 0 ? { keywords: tags.join(", ") } : {}),
    ...(date ? { datePublished: date, dateModified: date } : {}),
    timeRequired: `PT${readingMinutes}M`,
    author: personSchema(author),
    isPartOf: { "@type": "WebSite", name: site.name, url: absoluteUrl("/") },
  };
}

export function breadcrumbSchema(trail: { name: string; path: string }[]) {
  return {
    "@context": CONTEXT,
    "@type": "BreadcrumbList",
    itemListElement: trail.map((step, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: step.name,
      item: absoluteUrl(step.path),
    })),
  };
}

export interface AnswerSchemaInput {
  id: string;
  text: string;
  createdAt: string;
  accepted: boolean;
  author: { name: string; username: string | null };
}

export function questionSchema({
  title,
  text,
  path,
  locale,
  createdAt,
  author,
  answers,
}: {
  title: string;
  text: string;
  path: string;
  locale: string;
  createdAt: string;
  author: { name: string; username: string | null };
  answers: AnswerSchemaInput[];
}) {
  const url = absoluteUrl(path);
  const who = (a: { name: string; username: string | null }) => ({
    "@type": "Person",
    name: a.name,
    // An anonymous asker has no username, and must never be given a profile.
    ...(a.username ? { url: absoluteUrl(`/u/${a.username}`) } : {}),
  });
  const toAnswer = (a: AnswerSchemaInput) => ({
    "@type": "Answer",
    text: a.text,
    dateCreated: a.createdAt,
    url: `${url}#answer-${a.id}`,
    author: who(a.author),
  });

  const accepted = answers.find((a) => a.accepted);
  const suggested = answers.filter((a) => a !== accepted);

  return {
    "@context": CONTEXT,
    "@type": "QAPage",
    mainEntity: {
      "@type": "Question",
      name: title,
      text: text || title,
      url,
      inLanguage: locale,
      answerCount: answers.length,
      dateCreated: createdAt,
      author: who(author),
      // Left out rather than sent empty: an empty list is reported as an error.
      ...(accepted ? { acceptedAnswer: toAnswer(accepted) } : {}),
      ...(suggested.length > 0 ? { suggestedAnswer: suggested.map(toAnswer) } : {}),
    },
  };
}

export function profileSchema({
  author,
  createdAt,
  sameAs,
}: {
  author: Author;
  createdAt: string;
  sameAs: string[];
}) {
  return {
    "@context": CONTEXT,
    "@type": "ProfilePage",
    dateCreated: createdAt,
    url: absoluteUrl(`/u/${author.username}`),
    mainEntity: {
      ...personSchema(author),
      alternateName: `@${author.username}`,
      ...(sameAs.length > 0 ? { sameAs } : {}),
    },
  };
}

export function aboutSchema(author: Author) {
  return {
    "@context": CONTEXT,
    "@type": "AboutPage",
    url: absoluteUrl("/about"),
    mainEntity: ownerSchema(author),
  };
}
