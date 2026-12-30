import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { pageMetadata } from "@/lib/metadata";
import { getPublicProfile, getCachedPublicProfileUsernames } from "@/lib/profiles";
import { getLessonsByAuthor, getTracks } from "@/lib/tutorials";
import BackLink from "@/components/BackLink";
import Link from "@/components/Link";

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
    title: `Tutorials by ${profile.displayName} (@${profile.username})`,
    description: `Every tutorial written by ${profile.displayName} on shinux.`,
    path: `/u/${profile.username}/tutorials`,
  });
}

export default async function ProfileTutorialsPage({
  params,
}: {
  params: Promise<{ username: string }>;
}) {
  const { username } = await params;
  const profile = await getPublicProfile(username);
  if (!profile) notFound();

  const lessons = getLessonsByAuthor(profile.contentHandles);

  // Group by track, in the same order the tracks appear on the tutorials hub,
  // rather than a flat list — mirrors opening a track and seeing just its lessons.
  const groups = getTracks()
    .map((t) => ({
      slug: t.slug,
      title: t.title,
      lessons: lessons.filter((l) => l.track === t.slug),
    }))
    .filter((g) => g.lessons.length > 0);

  return (
    <div className="mx-auto w-full gutter pt-6 pb-12">
      <BackLink href={`/u/${profile.username}`}>Back to profile</BackLink>

      <header className="mb-8 mt-4">
        <h1 className="page-title">Tutorials by {profile.displayName}</h1>
      </header>

      {groups.length === 0 ? (
        <p className="text-muted">No public tutorials yet.</p>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {groups.map((g) => (
            <Link
              key={g.slug}
              href={`/u/${profile.username}/tutorials/${g.slug}`}
              className="card row-card flex flex-col gap-1"
            >
              <h2 className="text-lg font-bold leading-snug text-fg">{g.title}</h2>
              <p className="text-sm text-muted">
                {g.lessons.length} lesson{g.lessons.length === 1 ? "" : "s"}
              </p>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
