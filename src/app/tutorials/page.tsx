import type { Metadata } from "next";
import { getTracks, referenceRepos } from "@/lib/tutorials";
import { getAuthorProfiles } from "@/lib/authors";
import { getTutorialTrackOrder } from "@/lib/tutorial-order";
import { applyCustomOrder } from "@/lib/custom-order";
import { pageMetadata } from "@/lib/metadata";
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
    <div className="mx-auto w-full px-4 pt-6 pb-12 sm:px-8 lg:px-12">
      <header className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight">Tutorials</h1>
        <p className="mt-2 text-muted">
          Structured, multi-part write-ups from my study notes — Linux, DevOps,
          and embedded. Pick a track and work through it lesson by lesson.
        </p>
      </header>

      <TutorialsBrowser tracks={tracks} authors={authors} />

      <section className="mt-14">
        <h2 className="text-xl font-semibold">More resources</h2>
        <p className="mt-1 text-muted">
          Repos worth a look that live as code or PDFs rather than lessons — open
          them on GitHub.
        </p>
        <div className="mt-4 grid gap-4 sm:auto-rows-fr sm:grid-cols-2 lg:grid-cols-3">
          {referenceRepos.map((repo) => (
            <a
              key={repo.href}
              href={repo.href}
              target="_blank"
              rel="noopener noreferrer"
              className="card active:scale-[0.98] active:opacity-90 flex h-full min-w-0 flex-col gap-2 overflow-hidden transition-colors hover:border-accent"
            >
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-lg font-semibold text-fg">{repo.title}</h3>
                <span className="tag-chip">{repo.tag}</span>
              </div>
              <div className="flex-grow flex-1 min-h-0">
                <p className="line-clamp-3 text-sm text-muted">{repo.description}</p>
              </div>
              <p className="mt-1 font-mono text-xs text-accent">View on GitHub &rarr;</p>
            </a>
          ))}
        </div>
      </section>
    </div>
  );
}
