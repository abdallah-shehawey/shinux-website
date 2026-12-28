"use client";

import { useEffect } from "react";
import StatusScreen from "./StatusScreen";

/** The body of both error pages: error.tsx, and global-error.tsx for when the
 *  layout around it is what broke. */
export default function ErrorScreen({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  // Server errors arrive with their message removed and this hash in its place;
  // it is what finds the real one in the server's logs.
  const digest =
    error instanceof Error && "digest" in error && typeof error.digest === "string"
      ? error.digest
      : null;

  return (
    <StatusScreen
      code="500"
      title="Something went wrong"
      terminal="run page → unexpected error"
      actions={
        <>
          <button type="button" onClick={() => retry()} className="btn-primary">
            Try again
          </button>
          {/* A real page load on purpose: whatever broke may still be in memory. */}
          {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
          <a href="/" className="btn-ghost font-mono">
            cd ~/
          </a>
        </>
      }
    >
      <p>This page hit an error while loading. Trying again usually fixes it.</p>
      {digest && <p className="mt-1 font-mono text-xs">Reference: {digest}</p>}
    </StatusScreen>
  );
}
