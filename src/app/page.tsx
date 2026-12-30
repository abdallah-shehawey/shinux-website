import type { Metadata } from "next";
import { getArticles } from "@/lib/articles";
import { getCachedPublicQuestions } from "@/lib/questions";
import { getAuthorProfile, getAuthorProfiles } from "@/lib/authors";
import { getArticleOrder } from "@/lib/article-order";
import { applyCustomOrder, applyQuestionOrder } from "@/lib/custom-order";
import { getQuestionOrder } from "@/lib/question-order";
import { getTracks } from "@/lib/tutorials";
import { getTutorialTrackOrder } from "@/lib/tutorial-order";
import { site, siteAuthor } from "@/lib/site";
import { pageMetadata } from "@/lib/metadata";
import { websiteSchema } from "@/lib/structured-data";
import Link from "@/components/Link";
import HomeHero from "@/components/HomeHero";
import JsonLd from "@/components/JsonLd";
import ArticleCard from "@/components/ArticleCard";
import QuestionCard from "@/components/QuestionCard";
import TrackCard from "@/components/TrackCard";
import SectionHead from "@/components/SectionHead";
import TerminalHero from "@/components/TerminalHero";
import UserPhoto from "@/components/UserPhoto";

const homeTitle = `${site.name} — ${site.tagline}`;

export const metadata: Metadata = {
  ...pageMetadata({ title: homeTitle, description: site.description, path: "/" }),
  // The name is already in it, so the " · shinux" template must not add it again.
  title: { absolute: homeTitle },
};

function readingLabel(minutes: number) {
  return `${minutes} min read`;
}

export default async function HomePage() {
  // The admin's pin order (see the "Reorder" button on /articles and
  // /questions) drives both of these sections too, so "Latest" doubles as a
  // lightweight "Featured" pick once they've used it.
  const [articleOrder, allQuestions, questionOrder, tutorialOrder, author] = await Promise.all(
    [
      getArticleOrder(),
      getCachedPublicQuestions(),
      getQuestionOrder(),
      getTutorialTrackOrder(),
      getAuthorProfile(siteAuthor.username).catch(() => null),
    ],
  );
  const latestArticles = applyCustomOrder(getArticles(), articleOrder).slice(
    0,
    3,
  );
  const latestTutorials = applyCustomOrder(getTracks(), tutorialOrder).slice(
    0,
    3,
  );
  const latestQuestions = applyQuestionOrder(
    allQuestions.filter((q) => q.status === "answered"),
    questionOrder,
  ).slice(0, 3);
  const authors = await getAuthorProfiles(
    [
      ...latestArticles.map((a) => a.author),
      ...latestTutorials.flatMap((t) => t.authors),
    ].filter((a): a is string => Boolean(a)),
  );
  const authorName = author?.name ?? siteAuthor.name;

  return (
    <div>
      <JsonLd data={websiteSchema(author ?? siteAuthor)} />
      <HomeHero
        name={authorName}
        photo={author?.avatar ? <UserPhoto src={author.avatar} alt="" /> : authorName.charAt(0)}
        terminal={<TerminalHero authorName={authorName} />}
      />

      <section className="section gutter">
        <SectionHead title="Latest articles" href="/articles" more="Browse articles" />
        {latestArticles.length === 0 ? (
          <p className="text-sm text-muted">Coming soon&hellip;</p>
        ) : (
          <div className="reveal grid gap-4 sm:auto-rows-fr sm:grid-cols-2 lg:grid-cols-3">
            {latestArticles.map((article) => (
              <ArticleCard
                key={article.slug}
                article={article}
                readingLabel={readingLabel(article.readingMinutes)}
                author={article.author ? authors[article.author] : null}
              />
            ))}
          </div>
        )}
      </section>

      <section className="section section-soft gutter">
        <SectionHead title="Latest tutorials" href="/tutorials" more="Explore tutorials" />
        {latestTutorials.length === 0 ? (
          <p className="text-sm text-muted">Coming soon&hellip;</p>
        ) : (
          <div className="reveal grid gap-4 sm:auto-rows-fr sm:grid-cols-2 lg:grid-cols-3">
            {latestTutorials.map((track) => (
              <TrackCard
                key={track.slug}
                track={track}
                authors={authors}
              />
            ))}
          </div>
        )}
      </section>

      <section className="section gutter">
        <SectionHead title="Latest answered questions" href="/questions" more="Browse questions" />
        {latestQuestions.length === 0 ? (
          <div className="card">
            <p className="text-sm text-muted">
              No answered questions yet.{" "}
              <Link href="/ask" className="text-accent hover:underline">
                Ask the first one
              </Link>
              .
            </p>
          </div>
        ) : (
          <div className="reveal grid gap-4 sm:auto-rows-fr sm:grid-cols-2 lg:grid-cols-3">
            {latestQuestions.map((question) => (
              <QuestionCard key={question.id} question={question} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
