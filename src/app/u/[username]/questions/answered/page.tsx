import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { pageMetadata } from "@/lib/metadata";
import { getPublicProfile, getCachedPublicProfileUsernames } from "@/lib/profiles";
import { getAnswersByAuthor } from "@/lib/questions";
import { bodyDirection, detectDirection } from "@/lib/bidi";
import { BidiBlock } from "@/components/BidiText";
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
    <div className="mx-auto w-full gutter pt-6 pb-12">
      <BackLink href={`/u/${profile.username}`}>Back to profile</BackLink>

      <header className="mb-8 mt-4">
        <h1 className="page-title">Answers by {profile.displayName}</h1>
      </header>

      {answers.length === 0 ? (
        <p className="text-muted">No public answers yet.</p>
      ) : (
        <div className="flex flex-col gap-2">
          {answers.map((a) => (
            <Link
              key={a.id}
              href={`/questions/${a.question_slug}`}
              page={{ title: a.question_title, dir: detectDirection(a.question_title) }}
              className="card row-card"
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
