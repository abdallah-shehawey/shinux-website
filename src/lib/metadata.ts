import type { Metadata } from "next";
import { ogCard, site } from "./site";

// Every page's <head>, built in one place.
//
// Next.js REPLACES a parent's `openGraph`, `twitter` and `alternates` objects
// instead of merging them, so there is no such thing as "just add a title": a
// page that sets none of them inherits the home page's og:url and og:title
// (which is how a shared /about link used to unfurl as the home page), and a
// page that sets one field drops the site name, the card and the locale along
// with it. Going through this helper means a page states what is different
// about it and always gets the whole set.

/** Lets feed readers and browsers discover the feed from any page. */
export const feedAlternate = {
  "application/rss+xml": [{ url: "/rss.xml", title: `${site.name} — articles & answered questions` }],
};

export interface PageMetadata {
  /** Without the " · shinux" suffix — the root layout's template adds it. */
  title: string;
  /** Falls back to the site description when empty. */
  description?: string;
  /** Path of the page itself, starting with "/" and already percent-encoded. */
  path: string;
  /** Set only when this page is a copy of another one that should rank instead. */
  canonical?: string;
  /** Title for link previews, when the document title carries extra context. */
  shareTitle?: string;
  type?: "website" | "article" | "profile";
  /** Language of the page's own content; the interface around it is English. */
  locale?: string;
  publishedTime?: string;
  tags?: string[];
  /** Keep the page out of search results (account and sign-in screens). */
  noindex?: boolean;
}

export function pageMetadata({
  title,
  description,
  path,
  canonical,
  shareTitle,
  type = "website",
  locale,
  publishedTime,
  tags,
  noindex,
}: PageMetadata): Metadata {
  const text = description?.trim() || site.description;
  const social = { title: shareTitle ?? title, description: text, images: [ogCard] };

  return {
    title,
    description: text,
    alternates: { canonical: canonical ?? path, types: feedAlternate },
    openGraph: {
      ...social,
      url: path,
      siteName: site.name,
      locale: locale === "ar" ? "ar_EG" : "en_US",
      ...(type === "article" ? { type, publishedTime, tags } : { type }),
    },
    twitter: { ...social, card: "summary_large_image" },
    ...(noindex ? { robots: { index: false, follow: false } } : {}),
  };
}
