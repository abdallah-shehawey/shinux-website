import type { PagePreview } from "@/lib/page-preview";
import { site, siteAuthor } from "@/lib/site";
import AboutBio from "../AboutBio";
import AboutCard from "../AboutCard";
import BackLink from "../BackLink";
import HomeHero from "../HomeHero";
import { AboutHead, ArticlesHead, QuestionsHead, TutorialsHead } from "../PageHeads";
import ReorderButton from "../ReorderButton";
import SearchBox from "../SearchBox";
import SectionHead from "../SectionHead";
import SocialLinks from "../SocialLinks";
import TagFilterDropdown from "../TagFilterDropdown";
import { ArticleCards, LessonCards, QuestionCards, TrackCards } from "./cards";
import { Bar, ChipBar, Dot, Repeat, Waiting } from "./parts";

/** The section pages while they are on their way. */

const nothing = () => {};

const PAGE = "mx-auto w-full gutter pt-6 pb-12";

export function HomeScreen() {
  return (
    <>
      <HomeHero
        name={siteAuthor.name}
        photo={<Dot className="h-full w-full" />}
        terminal={
          <div className="terminal h-72 w-full rounded-[var(--radius)] bg-card lg:h-full lg:min-h-80" />
        }
      />
      <section className="section gutter">
        <SectionHead title="Latest articles" href="/articles" more="Browse articles" />
        <ArticleCards count={3} />
      </section>
      <section className="section section-soft gutter">
        <SectionHead title="Latest tutorials" href="/tutorials" more="Explore tutorials" />
        <TrackCards count={3} />
      </section>
    </>
  );
}

export function ArticlesScreen() {
  return (
    <div className={PAGE}>
      <ArticlesHead />
      <div className="mb-8 flex flex-wrap gap-2">
        <SearchBox
          placeholder="Search title, tags, or article text&hellip;"
          className="min-w-40 max-w-md flex-1"
        />
        <TagFilterDropdown tags={[]} selected={[]} onToggle={nothing} onClearAll={nothing} />
        <ReorderButton on={false} onToggle={nothing} />
      </div>
      <ArticleCards count={9} />
    </div>
  );
}

export function TutorialsScreen() {
  return (
    <div className={PAGE}>
      <TutorialsHead />
      <div className="mb-8 flex gap-2">
        <SearchBox placeholder="Search lessons across every track&hellip;" className="w-full max-w-md" />
        <ReorderButton on={false} onToggle={nothing} />
      </div>
      <TrackCards count={9} />
    </div>
  );
}

export function QuestionsScreen() {
  return (
    <div className={PAGE}>
      <QuestionsHead />
      <div className="mb-6 flex gap-2">
        <SearchBox placeholder="Search questions&hellip;" className="w-full max-w-md" />
        <ReorderButton on={false} onToggle={nothing} />
      </div>
      <div className="mb-8 flex flex-wrap gap-2">
        <span className="tag-chip" data-active="true">
          All
        </span>
        {["5rem", "3.4rem", "6.4rem", "5.6rem", "7.6rem", "10rem"].map((w) => (
          <ChipBar key={w} w={w} />
        ))}
      </div>
      <QuestionCards count={9} />
    </div>
  );
}

export function TrackScreen({ preview }: { preview: PagePreview }) {
  return (
    <div className={PAGE}>
      <BackLink href="/tutorials">All tutorials</BackLink>
      <header className="mb-8 mt-4">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
          <h1 className="page-title">{preview.title ?? <Bar w="7em" />}</h1>
          {preview.tags?.map((tag) => (
            <span key={tag} className="tag-chip">
              {tag}
            </span>
          ))}
        </div>
        <p className="mt-3 text-muted">{preview.text ?? <Bar w="min(48rem, 90%)" />}</p>
        <div className="mt-3 flex items-center gap-3 text-xs">
          <span className="inline-flex items-center gap-1.5">
            <Dot className="h-5 w-5" />
            <Bar w="7rem" />
          </span>
          <Bar w="6.5rem" />
        </div>
      </header>
      <LessonCards count={8} />
    </div>
  );
}

export function AboutScreen() {
  return (
    <div className={PAGE}>
      <AboutHead />
      <div className="grid gap-8 lg:grid-cols-[19rem_minmax(0,1fr)] lg:grid-rows-[auto_1fr] lg:gap-x-10">
        <AboutCard
          author={siteAuthor}
          photo={<Dot className="h-full w-full" />}
        />
        <div className="lg:col-start-2 lg:row-span-2 lg:row-start-1">
          <AboutBio name={siteAuthor.name} />
        </div>
        <section>
          <h2 className="section-title mb-3">Find me online</h2>
          <SocialLinks links={site.socials} />
        </section>
      </div>
    </div>
  );
}

/** Rows of cards one above the other: a list of lessons, of answers, of accounts. */
export function CardRows({ count }: { count: number }) {
  return (
    <Waiting className="flex flex-col gap-2">
      <Repeat times={count}>
        <div className="card flex items-center justify-between gap-3 text-sm">
          <Bar w="60%" />
          <ChipBar w="2.8rem" />
        </div>
      </Repeat>
    </Waiting>
  );
}
