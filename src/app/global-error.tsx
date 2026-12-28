"use client";

import { useEffect } from "react";
import ErrorScreen from "@/components/ErrorScreen";
import "./globals.css";

// Replaces the whole document when the root layout itself fails, so nothing the
// layout provides — fonts, header, theme — is there, and it brings its own.
export default function GlobalError({ error, retry }: { error: unknown; retry: () => void }) {
  // Taking over <html> clears its attributes, the chosen theme among them.
  useEffect(() => {
    (window as unknown as { __applyTheme?: () => void }).__applyTheme?.();
  }, []);

  return (
    <html lang="en" dir="ltr">
      <body className="min-h-screen bg-bg text-fg">
        <title>Something went wrong · shinux</title>
        <main>
          <ErrorScreen error={error} retry={retry} />
        </main>
      </body>
    </html>
  );
}
