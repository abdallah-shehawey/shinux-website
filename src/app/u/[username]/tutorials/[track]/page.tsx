import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { pageMetadata } from "@/lib/metadata";
import Link from "next/link";
import { getPublicProfile, getCachedPublicProfileUsernames } from "@/lib/profiles";
import { getLessonsByAuthor, getTrack } from "@/lib/tutorials";

// Public and viewer-independent, like the profile page it hangs off: rendered
// once and served from the cache, not rebuilt per request. See
// src/app/u/[username]/page.tsx.
export const revalidate = 3600;

// Only the (username, track) pairs that actually exist — the page 404s on any
// other combination, so a full cross-product would just prerender not-founds.
export async function generateStaticParams() {
  const usernames = await getCachedPublicProfileUsernames().catch(() => []);
  return usernames.flatMap((username) => {
    const tracks = new Set(getLessonsByAuthor(username).map((l) => l.track));
    return [...tracks].map((track) => ({ username, track }));
  });
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ username: string; track: string }>;
}): Promise<Metadata> {
  const { username, track } = await params;
  const profile = await getPublicProfile(username);
  const trackData = getTrack(track);
  if (!profile || !trackData) notFound();
  return pageMetadata({
    title: `${trackData.meta.title} — tutorials by ${profile.displayName} (@${profile.username})`,
    description: `The ${trackData.meta.title} lessons written by ${profile.displayName} on shinux.`,
    path: `/u/${profile.username}/tutorials/${track}`,
  });
}

export default async function ProfileTutorialsTrackPage({
  params,
}: {
  params: Promise<{ username: string; track: string }>;
}) {
  const { username, track } = await params;
  const profile = await getPublicProfile(username);
  if (!profile) notFound();

  const trackData = getTrack(track);
  if (!trackData) notFound();

  const lessons = getLessonsByAuthor(profile.contentHandles).filter((l) => l.track === track);
  if (lessons.length === 0) notFound();

  // The number a lesson carries on the track's own page. `order` is only a sort
  // key — gaps, and values in the 900s for what comes last — so it is not shown.
  const position = new Map(trackData.lessons.map((l, i) => [l.slug, i + 1]));

  return (
    <div className="mx-auto w-full px-4 pt-6 pb-12 sm:px-8 lg:px-12">
      <Link href={`/u/${profile.username}/tutorials`} prefetch={true} scroll={false} className="text-sm text-muted hover:text-accent">
        &larr; Back to tutorials by {profile.displayName}
      </Link>

      <header className="mb-8 mt-4">
        <h1 className="text-3xl font-bold tracking-tight">{trackData.meta.title}</h1>
        <p className="mt-2 text-muted">
          {lessons.length} lesson{lessons.length === 1 ? "" : "s"} by {profile.displayName} in this track.
        </p>
      </header>

      <div className="flex flex-col gap-2">
        {lessons.map((l) => (
          <Link
            key={l.slug}
            href={`/tutorials/${l.track}/${l.slug}`}
            className="card active:scale-[0.98] active:opacity-90 flex items-center justify-between gap-3 transition-colors hover:border-accent"
          >
            <span className="text-sm font-medium text-fg">{l.title}</span>
            <span className="tag-chip shrink-0">#{position.get(l.slug)}</span>
          </Link>
        ))}
      </div>
    </div>
  );
}
