import type { Metadata } from "next";
import { site, siteAuthor } from "@/lib/site";
import { getAuthorProfile } from "@/lib/authors";
import { pageMetadata } from "@/lib/metadata";
import { aboutSchema } from "@/lib/structured-data";
import JsonLd from "@/components/JsonLd";
import AboutBio from "@/components/AboutBio";
import AboutCard from "@/components/AboutCard";
import { AboutHead } from "@/components/PageHeads";
import PortfolioCta from "@/components/PortfolioCta";
import SocialLinks from "@/components/SocialLinks";
import UserPhoto from "@/components/UserPhoto";

export const metadata: Metadata = pageMetadata({
  title: "About",
  description: `Who writes ${site.name}: ${siteAuthor.name}, ${site.author.jobTitle} — background, current work, and contact links.`,
  path: "/about",
});

export default async function AboutPage() {
  // Live name/avatar from the site's own account (settable via /me), same
  // source as the article bylines — falls back to the hardcoded siteAuthor
  // if migration 0006 isn't applied yet or the lookup fails.
  const author = (await getAuthorProfile(siteAuthor.username).catch(() => null)) ?? siteAuthor;

  return (
    <div className="mx-auto w-full gutter pt-6 pb-12">
      <JsonLd data={aboutSchema(author)} />
      <AboutHead />

      {/* Full width like every other tab, but in two columns: a paragraph set
          across the whole of a wide screen is a line nobody can follow back.
          On a phone the bio sits between the card and the links. */}
      <div className="grid gap-8 lg:grid-cols-[19rem_minmax(0,1fr)] lg:grid-rows-[auto_1fr] lg:gap-x-10">
        <AboutCard
          author={author}
          jobTitle={site.author.jobTitle}
          photo={author.avatar ? <UserPhoto src={author.avatar} alt="" /> : author.name.charAt(0)}
        />

        <div className="lg:col-start-2 lg:row-span-2 lg:row-start-1">
          <AboutBio name={author.name} />
        </div>

        <section>
          <h2 className="section-title mb-3">Find me online</h2>
          <SocialLinks links={site.socials} />
        </section>
      </div>

      <PortfolioCta />
    </div>
  );
}
