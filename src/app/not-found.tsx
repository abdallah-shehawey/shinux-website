import type { Metadata } from "next";
import Link from "@/components/Link";
import StatusScreen from "@/components/StatusScreen";

export const metadata: Metadata = {
  title: "Page not found",
  description: "There is no page at this address.",
};

export default function NotFound() {
  return (
    <StatusScreen
      code="404"
      title="Page not found"
      terminal="cat page → No such file or directory"
      actions={
        <>
          <Link href="/" className="btn-primary font-mono">
            cd ~/
          </Link>
          <Link href="/articles" className="btn-ghost font-mono">
            cd ~/articles
          </Link>
          <Link href="/tutorials" className="btn-ghost font-mono">
            cd ~/tutorials
          </Link>
          <Link href="/questions" className="btn-ghost font-mono">
            cd ~/questions
          </Link>
        </>
      }
    >
      <p>The address may have a typo in it, or the page has moved.</p>
    </StatusScreen>
  );
}
