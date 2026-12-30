import type { Metadata } from "next";
import { pageMetadata } from "@/lib/metadata";
import { redirect } from "next/navigation";
import { createClient, getCurrentUser } from "@/lib/supabase/server";
import { getOwnQuestions } from "@/lib/questions";
import { getUserNotifications } from "@/lib/notifications";
import { getProfileSocialLinks } from "@/lib/profiles";
import { BidiBlock } from "@/components/BidiText";
import Link from "@/components/Link";
import RejectionReason from "@/components/RejectionReason";
import SignOutButton from "@/components/SignOutButton";
import ProfileActivity from "@/components/ProfileActivity";
import ProfileEditor from "@/components/ProfileEditor";
import ProfileIdentity from "@/components/ProfileIdentity";
import NotificationsList from "@/components/NotificationsList";

const STATUS_LABEL: Record<string, string> = {
  pending: "Under review",
  published: "Published",
  answered: "Answered",
  rejected: "Not approved",
};

export const metadata: Metadata = pageMetadata({
  title: "My account",
  path: "/me",
  noindex: true,
});

/** A question that is not published yet has no page to open, so it is not a link. */
function OwnQuestion({ slug, children }: { slug: string | null; children: React.ReactNode }) {
  const layout = "card flex items-start justify-between gap-3";
  return slug ? (
    <Link
      href={`/questions/${slug}`}
      className={`${layout} row-card`}
    >
      {children}
    </Link>
  ) : (
    <div className={`${layout} opacity-70`}>{children}</div>
  );
}

export default async function MePage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/me");

  // All three reads only need user.id, so they go out together. Chaining them
  // (profile, then questions + notifications) cost three sequential Supabase
  // round trips before this page could render its first byte, which on a slow
  // link is most of the wait after clicking the account icon.
  const supabase = await createClient();
  const [{ data: profile }, questions, notifications] = await Promise.all([
    supabase
      .from("profiles")
      .select("username, display_name, avatar_url, social_links, role, created_at")
      .eq("id", user.id)
      .single(),
    getOwnQuestions(user.id),
    getUserNotifications(user.id),
  ]);

  const displayName = profile?.display_name || profile?.username || "there";
  const socialLinks = getProfileSocialLinks(profile?.social_links);

  return (
    <div className="mx-auto w-full gutter pt-6 pb-12">
      <ProfileEditor
        avatarUrl={profile?.avatar_url ?? null}
        initial={displayName.trim().charAt(0).toUpperCase()}
        initialDisplayName={profile?.display_name ?? ""}
        username={profile?.username ?? ""}
        email={user.email}
        socialLinks={socialLinks}
      >
        <ProfileIdentity
          displayName={displayName}
          username={profile?.username}
          avatarUrl={profile?.avatar_url ?? null}
          role={profile?.role}
          createdAt={profile?.created_at}
        />
      </ProfileEditor>

      {profile?.username && (
        <ProfileActivity id={user.id} username={profile.username} socialLinks={socialLinks} />
      )}

      <div id="notifications" className="mt-10 scroll-mt-20">
        <h2 className="section-title mb-4">Notifications</h2>
        <NotificationsList initial={notifications} />
      </div>

      {/* id + scroll-mt: a "your question was not approved" notification links
          straight here, since a rejected question has no page of its own. */}
      <div id="questions" className="mt-10 scroll-mt-20">
        <h2 className="section-title mb-4">Your questions</h2>
        {questions.length === 0 ? (
          <p className="text-sm text-muted">
            You haven&apos;t asked anything yet.{" "}
            <Link href="/ask" className="text-accent hover:underline">
              Ask a question
            </Link>
            .
          </p>
        ) : (
          <div className="flex flex-col gap-2">
            {questions.map((q) => (
              <OwnQuestion key={q.id} slug={q.slug}>
                <div className="min-w-0">
                  <BidiBlock text={q.title} className="text-left text-sm font-medium text-fg" />
                  {q.is_anonymous && (
                    <p className="mt-0.5 text-xs text-muted">Posted anonymously</p>
                  )}
                  {q.status === "answered" && (
                    <p className="mt-0.5 text-xs text-muted">
                      {q.answer_count} {q.answer_count === 1 ? "answer" : "answers"}
                    </p>
                  )}
                  {/* The one place the asker can read why it was turned down.
                      Until now it was written by the admin, mailed out, and
                      then shown nowhere in the site itself. */}
                  {q.status === "rejected" && q.rejection_reason && (
                    <RejectionReason
                      reason={q.rejection_reason}
                      className="mt-1.5 text-xs text-fg"
                      labelClassName="text-muted"
                    />
                  )}
                </div>
                <span className="tag-chip shrink-0">{STATUS_LABEL[q.status] ?? q.status}</span>
              </OwnQuestion>
            ))}
          </div>
        )}
      </div>

      <div className="mt-8">
        <SignOutButton />
      </div>
    </div>
  );
}
