import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { pageMetadata } from "@/lib/metadata";
import { getPublicProfile } from "@/lib/profiles";
import { getQuestionsByAuthor, getAnswersByAuthor } from "@/lib/questions";
import { getArticlesByAuthor } from "@/lib/articles";
import { getLessonsByAuthor } from "@/lib/tutorials";
import { platformLabel } from "@/lib/social-platforms";
import { site } from "@/lib/site";
import { profileSchema } from "@/lib/structured-data";
import JsonLd from "@/components/JsonLd";
import { getCachedPublicProfileUsernames } from "@/lib/profiles";
import ProfileStats from "@/components/ProfileStats";
import SocialLinks from "@/components/SocialLinks";
import UserPhoto from "@/components/UserPhoto";

// Every profile is public, identical for all viewers, and listed in the
// sitemap — so it is prerendered at build and refreshed by ISR (plus straight
// away whenever the "profiles"/"questions" cache tags are revalidated) instead
// of being rebuilt from scratch on every crawler hit.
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
  // The handle belongs in the title: display names are not unique, and two
  // profiles both called "Ahmed" would otherwise be the same search result.
  return pageMetadata({
    title: `${profile.displayName} (@${profile.username})`,
    description: `Articles, tutorials, questions and answers by ${profile.displayName} (@${profile.username}) on ${site.name}.`,
    path: `/u/${profile.username}`,
    type: "profile",
  });
}

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-US", { year: "numeric", month: "long" });
}

export default async function PublicProfilePage({
  params,
}: {
  params: Promise<{ username: string }>;
}) {
  const { username } = await params;
  const profile = await getPublicProfile(username);
  if (!profile) notFound();

  const [questions, answers] = await Promise.all([
    getQuestionsByAuthor(profile.id),
    getAnswersByAuthor(profile.id),
  ]);
  const articles = getArticlesByAuthor(profile.contentHandles);
  const lessons = getLessonsByAuthor(profile.contentHandles);

  const initial = profile.displayName.trim().charAt(0).toUpperCase();
  // The site has a single owner: the admin account. Everyone else is a member.
  const isOwner = profile.role === "admin";
  const roleLabel = isOwner ? "Owner" : "Member";

  return (
    <div className="mx-auto w-full gutter pt-6 pb-12">
      <JsonLd
        data={profileSchema({
          author: {
            name: profile.displayName,
            username: profile.username,
            avatar: profile.avatarUrl ?? undefined,
          },
          createdAt: profile.createdAt,
          sameAs: profile.socialLinks.map((s) => s.url),
        })}
      />
      <div className="card flex items-center gap-5">
        <span className="about-photo">
          {profile.avatarUrl ? (
            <UserPhoto src={profile.avatarUrl} alt={profile.displayName} />
          ) : (
            initial
          )}
        </span>
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
            <h1 className="text-[1.7rem] font-bold leading-tight text-fg" dir="auto">
              {profile.displayName}
            </h1>
            {isOwner && (
              <span className="tag-chip" data-active="true">
                Owner
              </span>
            )}
          </div>
          <p className="mt-1 text-sm text-muted">@{profile.username}</p>
          <p className="text-sm text-muted">{roleLabel} since {formatDate(profile.createdAt)}</p>
        </div>
      </div>

      {profile.socialLinks.length > 0 && (
        <div className="mt-4">
          <SocialLinks
            links={profile.socialLinks.map((s) => ({
              label: s.label || platformLabel(s.platform),
              href: s.url,
              platform: s.platform,
            }))}
          />
        </div>
      )}

      <ProfileStats
        username={profile.username}
        articlesCount={articles.length}
        tutorialsCount={lessons.length}
        questionsCount={questions.length}
        answersCount={answers.length}
      />
    </div>
  );
}
