import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { pageMetadata } from "@/lib/metadata";
import { getPublicProfile, getCachedPublicProfileUsernames } from "@/lib/profiles";
import { getQuestionsByAuthor } from "@/lib/questions";
import BackLink from "@/components/BackLink";
import QuestionCard from "@/components/QuestionCard";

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
    title: `Questions asked by ${profile.displayName} (@${profile.username})`,
    description: `Every public question asked by ${profile.displayName} on shinux.`,
    path: `/u/${profile.username}/questions/asked`,
  });
}

export default async function ProfileQuestionsAskedPage({
  params,
}: {
  params: Promise<{ username: string }>;
}) {
  const { username } = await params;
  const profile = await getPublicProfile(username);
  if (!profile) notFound();

  const questions = await getQuestionsByAuthor(profile.id);

  return (
    <div className="mx-auto w-full gutter pt-6 pb-12">
      <BackLink href={`/u/${profile.username}`}>Back to profile</BackLink>

      <header className="mb-8 mt-4">
        <h1 className="page-title">
          Questions asked by {profile.displayName}
        </h1>
      </header>

      {questions.length === 0 ? (
        <p className="text-muted">No public questions yet.</p>
      ) : (
        <>
          <h2 className="sr-only">All questions asked</h2>
          <div className="grid gap-4 sm:auto-rows-fr sm:grid-cols-2">
            {questions.map((q) => (
              <QuestionCard key={q.id} question={q} />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
