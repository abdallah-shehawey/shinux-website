import type { Metadata } from "next";
import type { ReactNode } from "react";
import { site, siteAuthor } from "@/lib/site";
import { getAuthorProfile } from "@/lib/authors";
import { pageMetadata } from "@/lib/metadata";
import { aboutSchema } from "@/lib/structured-data";
import JsonLd from "@/components/JsonLd";
import AuthorCard from "@/components/AuthorCard";
import PortfolioCta from "@/components/PortfolioCta";
import { getSocialIcon } from "@/lib/social-icons";

export const metadata: Metadata = pageMetadata({
  title: "About",
  description: `Who writes ${site.name}: ${siteAuthor.name}, ${site.author.jobTitle} — background, current work, and contact links.`,
  path: "/about",
});

/** One card of the bio, labelled the way the home page labels its whoami card. */
function Topic({ name, children }: { name: string; children: ReactNode }) {
  return (
    <section className="card">
      <h2 className="mb-2 font-mono text-xs uppercase tracking-wide text-accent">
        <span aria-hidden>{"// "}</span>
        {name}
      </h2>
      <p className="leading-relaxed text-muted">{children}</p>
    </section>
  );
}

export default async function AboutPage() {
  // Live name/avatar from the site's own account (settable via /me), same
  // source as the article bylines — falls back to the hardcoded siteAuthor
  // if migration 0006 isn't applied yet or the lookup fails.
  const author = (await getAuthorProfile(siteAuthor.username).catch(() => null)) ?? siteAuthor;

  return (
    <div className="mx-auto w-full px-4 pt-6 pb-12 sm:px-8 lg:px-12">
      <JsonLd data={aboutSchema(author)} />
      <h1 className="mb-6 text-3xl font-bold tracking-tight">About</h1>

      {/* Full width like every other tab, but in two columns: a paragraph set
          across the whole of a wide screen is a line nobody can follow back.
          On a phone the bio sits between the card and the links. */}
      <div className="grid gap-8 lg:grid-cols-[20rem_minmax(0,1fr)] lg:grid-rows-[auto_1fr] lg:gap-x-10">
        <AuthorCard author={author} label={site.author.jobTitle} />

        <div className="lg:col-start-2 lg:row-span-2 lg:row-start-1">
          <p className="text-lg leading-relaxed text-muted">
            Hi, I&apos;m {author.name}{" "}— an Electronics &amp; Communication Engineering
            graduate from Al-Azhar University (Cairo, May 2026 — Cumulative Grade: Very
            Good) who fell in love with what happens below the operating system. I write
            firmware in C/C++, build device drivers from the datasheet up, and care about
            deterministic, real-time code.
          </p>

          <div className="mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
            <Topic name="Now">
              Since June 2026 I&apos;ve been working full-time as an Embedded Software
              Engineer &amp; PCB Designer at NiroTronix — designing schematics and PCB
              layouts in KiCad, writing C firmware for PIC, AVR and STM32, building
              automated board tests, debugging hardware/firmware integration, and
              preparing the Gerber, drill and BOM files that go to the fab.
            </Topic>
            <Topic name="Focus">
              My focus is automotive-grade embedded software: RTOS-based architectures,
              communication protocols (CAN, LIN, UART, SPI, I2C), and the AUTOSAR layered
              architecture. My graduation project was a V2X collision-avoidance vehicle,
              graded Excellent, and these days I&apos;m digging deeper into Embedded
              Linux — kernel fundamentals, Yocto, and Buildroot. This blog is where I
              write that part down.
            </Topic>
            <Topic name="Teaching">
              When I&apos;m not shipping firmware, I teach — I&apos;ve trained 200+
              students in C and embedded systems through AZEX and Google Developer Groups
              (GDG) at my university — and I sharpen my skills in coding competitions and
              hackathons.
            </Topic>
            <Topic name="Free time">
              In my free time I do a lot of vibe coding — I love picking up new things,
              which is really what pulled me into it in the first place. I&apos;m
              constantly building something different every few days, just to learn and
              explore.
            </Topic>
          </div>
        </div>

        <section>
          <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-muted">
            Find me online
          </h2>
          <ul className="flex flex-wrap gap-2">
            {site.socials.map((s) => {
              const Icon = getSocialIcon(s.label);
              return s.links ? (
                <li key={s.label}>
                  <details className="group relative">
                    <summary className="btn-ghost inline-flex cursor-pointer select-none list-none items-center gap-1.5">
                      <Icon className="h-4 w-4" aria-hidden />
                      {s.label}
                      <span aria-hidden className="ms-1 text-muted">&darr;</span>
                    </summary>
                    <ul className="absolute start-0 top-full z-10 mt-1 flex w-56 max-w-[calc(100vw-2rem)] flex-col gap-1 rounded-lg border border-border bg-card p-1.5 shadow-lg">
                      {s.links.map((l) => (
                        <li key={l.href}>
                          <a
                            href={l.href}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="block rounded-md px-3 py-1.5 text-sm text-fg hover:bg-bg"
                          >
                            {l.label}
                          </a>
                        </li>
                      ))}
                    </ul>
                  </details>
                </li>
              ) : (
                <li key={s.href}>
                  <a
                    href={s.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-ghost inline-flex items-center gap-1.5"
                  >
                    <Icon className="h-4 w-4" aria-hidden />
                    {s.label}
                  </a>
                </li>
              );
            })}
          </ul>
        </section>
      </div>

      <PortfolioCta />
    </div>
  );
}
