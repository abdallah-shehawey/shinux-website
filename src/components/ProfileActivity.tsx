import ProfileStats from "@/components/ProfileStats";
import SocialLinks from "@/components/SocialLinks";
import { getArticlesByAuthor } from "@/lib/articles";
import { getContentHandlesFor } from "@/lib/content-handles";
import type { PublicProfile } from "@/lib/profiles";
import { getAnswersByAuthor, getQuestionsByAuthor } from "@/lib/questions";
import { platformLabel } from "@/lib/social-platforms";
import { getLessonsByAuthor } from "@/lib/tutorials";

export default async function ProfileActivity({
  id,
  username,
  socialLinks,
  contentHandles,
}: Pick<PublicProfile, "id" | "username" | "socialLinks"> & {
  contentHandles?: string[];
}) {
  const [handles, questions, answers] = await Promise.all([
    contentHandles ?? getContentHandlesFor(id, username),
    getQuestionsByAuthor(id),
    getAnswersByAuthor(id),
  ]);

  return (
    <>
      {socialLinks.length > 0 && (
        <div className="mt-4">
          <SocialLinks
            links={socialLinks.map(({ label, platform, url }) => ({
              label: label || platformLabel(platform),
              href: url,
              platform,
            }))}
          />
        </div>
      )}

      <ProfileStats
        username={username}
        articlesCount={getArticlesByAuthor(handles).length}
        tutorialsCount={getLessonsByAuthor(handles).length}
        questionsCount={questions.length}
        answersCount={answers.length}
      />
    </>
  );
}
