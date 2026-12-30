import type { Metadata } from "next";
import { FaGithub } from "react-icons/fa";
import { getTracks, referenceRepos } from "@/lib/tutorials";
import { getAuthorProfiles } from "@/lib/authors";
import { getTutorialTrackOrder } from "@/lib/tutorial-order";
import { applyCustomOrder } from "@/lib/custom-order";
import { pageMetadata } from "@/lib/metadata";
import { TutorialsHead } from "@/components/PageHeads";
import Arrow from "@/components/Arrow";
import TutorialsBrowser from "@/components/TutorialsBrowser";

export const metadata: Metadata = pageMetadata({
  title: "Tutorials",
  description:
    "Structured, lesson-by-lesson tracks on Linux administration, system programming, Docker, Ansible, Git, Yocto, QEMU, and Raspberry Pi.",
  path: "/tutorials",
});

// Statically prerendered — see the note in src/app/articles/page.tsx. Search
// and the admin check moved into TutorialsBrowser so this route never reads
// `searchParams` or cookies(), either of which would make every Tutorials tab
// click a server render.
export default async function TutorialsPage() {
  const tracks = applyCustomOrder(getTracks(), await getTutorialTrackOrder());
  const authors = await getAuthorProfiles(tracks.flatMap((t) => t.authors));

  return (
    <div className="mx-auto w-full gutter pt-6 pb-12">
      <TutorialsHead count={tracks.length} />

      <TutorialsBrowser tracks={tracks} authors={authors} />

      <section className="mt-14">
        <h2 className="section-title">More resources</h2>
        <p className="mt-1.5 text-muted">
          Repos worth a look that live as code or PDFs rather than lessons — open
          them on GitHub.
        </p>
        <div className="mt-4 grid gap-4 lg:auto-rows-fr sm:grid-cols-2 lg:grid-cols-3">
          {referenceRepos.map((repo) => (
            <a
              key={repo.href}
              href={repo.href}
              target="_blank"
              rel="noopener noreferrer"
              className="card flex h-full min-w-0 flex-col gap-2.5 overflow-hidden"
            >
              <div className="flex items-start gap-3">
                <div className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1">
                  <h3 className="text-xl font-bold leading-snug text-fg">{repo.title}</h3>
                  <span className="tag-chip whitespace-nowrap">{repo.tag}</span>
                </div>
                <Arrow to="out" className="card-go mt-1.5" />
              </div>
              <p className="line-clamp-3 flex-1 text-sm leading-relaxed text-muted">{repo.description}</p>
              <p className="mt-1 flex items-center gap-1.5 border-t border-border pt-3 text-xs text-muted">
                <FaGithub className="h-4 w-4" aria-hidden />
                View on GitHub
              </p>
            </a>
          ))}
        </div>
      </section>
    </div>
  );
}
