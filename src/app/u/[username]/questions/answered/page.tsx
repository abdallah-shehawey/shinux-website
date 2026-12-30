import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { pageMetadata } from "@/lib/metadata";
import { getPublicProfile, getCachedPublicProfileUsernames } from "@/lib/profiles";
import { getAnswersByAuthor } from "@/lib/questions";
import { bodyDirection, detectDirection } from "@/lib/bidi";
import { BidiBlock } from "@/components/BidiText";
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
    title: `Answers by ${profile.displayName} (@${profile.username})`,
    description: `Every public answer written by ${profile.displayName} on shinux.`,
    path: `/u/${profile.username}/questions/answered`,
  });
}

export default async function ProfileAnswersGivenPage({
  params,
}: {
  params: Promise<{ username: string }>;
}) {
  const { username } = await params;
  const profile = await getPublicProfile(username);
  if (!profile) notFound();

  const answers = await getAnswersByAuthor(profile.id);

  return (
    <div className="mx-auto w-full px-4 pt-6 pb-12 sm:px-8 lg:px-12">
      <Link href={`/u/${profile.username}`} className="text-sm text-muted hover:text-accent">
        &larr; Back to profile
      </Link>

      <header className="mb-8 mt-4">
        <h1 className="text-3xl font-bold tracking-tight">Answers by {profile.displayName}</h1>
      </header>

      {answers.length === 0 ? (
        <p className="text-muted">No public answers yet.</p>
      ) : (
        <div className="flex flex-col gap-2">
          {answers.map((a) => (
            <Link
              key={a.id}
              href={`/questions/${a.question_slug}`}
              // The question's locale is not on this row, but its title is —
              // and that is what the thread's direction is read from anyway, so
              // the skeleton gets the same answer without another query.
              data-skeleton-dir={
                detectDirection(a.question_title) === "rtl" ? "rtl" : undefined
              }
              className="card active:scale-[0.98] active:opacity-90 transition-colors hover:border-accent"
            >
              <BidiBlock text={a.question_title} className="text-sm font-medium text-fg" />
              <BidiBlock
                text={a.body}
                page={bodyDirection(a.body)}
                className="mt-1 truncate text-xs text-muted"
              />
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
