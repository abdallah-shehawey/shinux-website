import PageHeader from "./PageHeader";

/**
 * The words at the top of the section pages. Here rather than in the pages, because each
 * page's loading screen opens with the same ones: nothing in them has to be waited for.
 */

export function ArticlesHead({ count }: { count?: number }) {
  return (
    <PageHeader path="~/articles" count={count} title="Articles">
      Guides, fixes, and write-ups about Linux and the terminal.
    </PageHeader>
  );
}

export function TutorialsHead({ count }: { count?: number }) {
  return (
    <PageHeader path="~/tutorials" count={count} title="Tutorials">
      Structured, multi-part write-ups from my study notes — Linux, DevOps,
      and embedded. Pick a track and work through it lesson by lesson.
    </PageHeader>
  );
}

export function QuestionsHead({ count }: { count?: number }) {
  return (
    <PageHeader path="~/questions" count={count} title="Questions">
      An archive of Linux questions asked by the community, answered by anyone.
    </PageHeader>
  );
}

export function AboutHead() {
  return <PageHeader path="~/about" title="About" />;
}

export function AskHead() {
  return (
    <PageHeader path="~/ask" title="Ask a question">
      An admin reviews every question before it goes live. Once it&apos;s published, anyone
      signed in can answer it.
    </PageHeader>
  );
}

export function LoginHead() {
  return (
    <header className="mb-8 text-center">
      <h1 className="page-title">Log in</h1>
      <p className="mt-3 text-sm text-muted">Sign in to ask a question or track your activity.</p>
    </header>
  );
}

export function AccountHead() {
  return <PageHeader path="~/me" title="My account" />;
}
