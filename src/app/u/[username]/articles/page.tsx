import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { pageMetadata } from "@/lib/metadata";
import { getPublicProfile, getCachedPublicProfileUsernames } from "@/lib/profiles";
import { getArticlesByAuthor } from "@/lib/articles";
import { getAuthorProfiles } from "@/lib/authors";
import Link from "@/components/Link";
import ArticleCard from "@/components/ArticleCard";

// Public and viewer-independent, like the profile page it hangs off: rendered
// once and served from the cache, not rebuilt per request. See
// src/app/u/[username]/page.tsx.
export const revalidate = 3600;

export async function generateStaticParams() {
  const usernames = await getCachedPublicProfileUsernames().catch(() => []);
  return usernames.map((username) => ({ username }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ username: string }>;
}): Promise<Metadata> {
  const { username } = await params;
  const profile = await getPublicProfile(username);
  if (!profile) notFound();
  return pageMetadata({
    title: `Articles by ${profile.displayName} (@${profile.username})`,
    description: `Every article written by ${profile.displayName} on shinux.`,
    path: `/u/${profile.username}/articles`,
  });
}

function readingLabel(minutes: number) {
  return `${minutes} min read`;
}

export default async function ProfileArticlesPage({
  params,
}: {
  params: Promise<{ username: string }>;
}) {
  const { username } = await params;
  const profile = await getPublicProfile(username);
  if (!profile) notFound();

  const articles = getArticlesByAuthor(profile.contentHandles);
  const authors = await getAuthorProfiles(
    articles.map((a) => a.author).filter((a): a is string => Boolean(a)),
  );

  return (
    <div className="mx-auto w-full px-4 pt-6 pb-12 sm:px-8 lg:px-12">
      <Link href={`/u/${profile.username}`} className="text-sm text-muted hover:text-accent">
        &larr; Back to profile
      </Link>

      <header className="mb-8 mt-4">
        <h1 className="text-3xl font-bold tracking-tight">Articles by {profile.displayName}</h1>
      </header>

      {articles.length === 0 ? (
        <p className="text-muted">No public articles yet.</p>
      ) : (
        <>
          <h2 className="sr-only">All articles</h2>
          <div className="grid gap-4 sm:auto-rows-fr sm:grid-cols-2 lg:grid-cols-3">
            {articles.map((a) => (
              <ArticleCard
                key={a.slug}
                article={a}
                readingLabel={readingLabel(a.readingMinutes)}
                author={a.author ? authors[a.author] : null}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
