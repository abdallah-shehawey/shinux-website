import { getArticles } from "@/lib/articles";
import { getCachedPublicQuestions } from "@/lib/questions";
import { site, siteUrl } from "@/lib/site";

// A combined feed of articles and answered questions (spec §4: "خلاصة RSS
// للمقالات والأسئلة المجابة"), sorted by date, newest first. Questions come
// from the cookie-free cached read (tag "questions"), so the whole feed can
// be static and regenerate at most every 5 minutes — feed readers never pay
// a Supabase round trip.
export const revalidate = 300;

function escapeXml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

interface FeedItem {
  title: string;
  url: string;
  date: string;
  description: string;
  tags: string[];
  locale: string;
}

export async function GET() {
  const articleItems: FeedItem[] = getArticles().map((a) => ({
    title: a.title,
    url: `${siteUrl}/articles/${a.slug}`,
    date: a.date,
    description: a.description,
    tags: a.tags,
    locale: a.locale,
  }));

  const answeredQuestions = await getCachedPublicQuestions().catch(() => []);
  const questionItems: FeedItem[] = answeredQuestions
    .filter((q) => q.status === "answered")
    .slice(0, 50)
    .map((q) => ({
      title: q.title,
      // Question slugs can be Arabic, and a feed takes percent-encoded URLs only.
      url: `${siteUrl}/questions/${encodeURIComponent(q.slug)}`,
      date: q.created_at,
      description: q.title,
      tags: q.tags,
      locale: q.locale,
    }));

  const items = [...articleItems, ...questionItems].sort((a, b) =>
    a.date < b.date ? 1 : a.date > b.date ? -1 : 0,
  );

  const rssItems = items
    .map(
      (item) => `    <item>
      <title>${escapeXml(item.title)}</title>
      <link>${escapeXml(item.url)}</link>
      <guid isPermaLink="true">${escapeXml(item.url)}</guid>
      <pubDate>${new Date(item.date).toUTCString()}</pubDate>
      <description>${escapeXml(item.description)}</description>
${item.tags.map((tag) => `      <category>${escapeXml(tag)}</category>\n`).join("")}      <dc:language>${item.locale}</dc:language>
    </item>`,
    )
    .join("\n");

  // RSS has no per-item <language>, hence the Dublin Core one above, and
  // readers use the atom:link to recognise the feed's own address.
  const updated = items[0] ? new Date(items[0].date).toUTCString() : null;

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:dc="http://purl.org/dc/elements/1.1/">
  <channel>
    <title>${escapeXml(`${site.name} — ${site.tagline}`)}</title>
    <link>${siteUrl}</link>
    <atom:link href="${siteUrl}/rss.xml" rel="self" type="application/rss+xml" />
    <description>${escapeXml(site.description)}</description>
    <language>en</language>
${updated ? `    <lastBuildDate>${updated}</lastBuildDate>\n` : ""}${rssItems}
  </channel>
</rss>`;

  return new Response(xml, {
    headers: { "Content-Type": "application/rss+xml; charset=utf-8" },
  });
}
