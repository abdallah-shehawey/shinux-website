import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { pageMetadata } from "@/lib/metadata";
import { getCachedPublicProfileUsernames, getPublicProfile } from "@/lib/profiles";
import { site } from "@/lib/site";
import { profileSchema } from "@/lib/structured-data";
import JsonLd from "@/components/JsonLd";
import ProfileActivity from "@/components/ProfileActivity";
import ProfileIdentity from "@/components/ProfileIdentity";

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

export default async function PublicProfilePage({
  params,
}: {
  params: Promise<{ username: string }>;
}) {
  const { username } = await params;
  const profile = await getPublicProfile(username);
  if (!profile) notFound();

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
      <div className="card">
        <ProfileIdentity {...profile} />
      </div>

      <ProfileActivity {...profile} />
    </div>
  );
}
