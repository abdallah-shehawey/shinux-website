"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { revalidateAuthorCaches } from "@/lib/revalidate-authors";
import { SESSION_EXPIRED } from "@/lib/session-expired";
import { SOCIAL_PLATFORMS, platformLabel } from "@/lib/social-platforms";

type SocialLink = { platform: string; label: string; url: string };
type Row = SocialLink & { key: string };

function newRow(): Row {
  return { key: crypto.randomUUID(), platform: "github", label: "", url: "" };
}

/** People write their own links as "github.com/someone"; the field wants a URL. */
function withScheme(url: string) {
  const trimmed = url.trim();
  return trimmed && !/^[a-z][a-z0-9+.-]*:/i.test(trimmed) ? `https://${trimmed}` : trimmed;
}

function isValidUrl(url: string) {
  try {
    const parsed = new URL(url);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

export default function SocialLinksForm({
  initialLinks,
}: {
  initialLinks: SocialLink[];
}) {
  const router = useRouter();
  const [rows, setRows] = useState<Row[]>(() =>
    initialLinks.map((link) => ({ ...link, key: crypto.randomUUID() })),
  );
  const [status, setStatus] = useState<"idle" | "loading" | "error" | "saved">("idle");
  const [errorMessage, setErrorMessage] = useState("");

  function updateRow(key: string, patch: Partial<Row>) {
    setStatus("idle");
    setRows((prev) => prev.map((r) => (r.key === key ? { ...r, ...patch } : r)));
  }

  function removeRow(key: string) {
    setStatus("idle");
    setRows((prev) => prev.filter((r) => r.key !== key));
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();

    const cleaned: SocialLink[] = [];
    for (const row of rows) {
      const url = withScheme(row.url);
      if (!url) continue; // silently drop empty rows
      if (!isValidUrl(url)) {
        setStatus("error");
        setErrorMessage(`The ${platformLabel(row.platform)} link doesn't look like a valid address.`);
        return;
      }
      if (row.platform === "other" && !row.label.trim()) {
        setStatus("error");
        setErrorMessage('Give your "Other" link a name.');
        return;
      }
      cleaned.push({
        platform: row.platform,
        label: row.platform === "other" ? row.label.trim() : "",
        url,
      });
    }

    // What is on screen becomes what is about to be stored.
    setRows((prev) => prev.map((row) => ({ ...row, url: withScheme(row.url) })));
    setStatus("loading");
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      setStatus("error");
      setErrorMessage(SESSION_EXPIRED);
      return;
    }

    const { error } = await supabase
      .from("profiles")
      .update({ social_links: cleaned })
      .eq("id", user.id);

    if (error) {
      setStatus("error");
      setErrorMessage(error.message);
      return;
    }

    setStatus("saved");
    // Social links are part of the public profile, which is cached and
    // prerendered like the rest of /u/[username] — without this the new links
    // only appear there once the 5-minute cache expires.
    void revalidateAuthorCaches();
    router.refresh();
  }

  return (
    // noValidate: pressing Enter in the field submits before onBlur has added
    // the scheme, and the browser would turn "github.com/someone" away as not a
    // URL. onSubmit completes it and does the checking itself.
    <form onSubmit={onSubmit} noValidate className="mt-3 flex max-w-3xl flex-col gap-3">
      {rows.map((row) => (
        <div key={row.key} className="grid grid-cols-[1fr_auto] gap-2 sm:flex sm:items-center">
          <select
            aria-label="Platform"
            value={row.platform}
            onChange={(e) => updateRow(row.key, { platform: e.target.value })}
            className="field sm:w-36"
          >
            {SOCIAL_PLATFORMS.map((p) => (
              <option key={p.value} value={p.value}>
                {p.label}
              </option>
            ))}
          </select>
          {row.platform === "other" && (
            <input
              type="text"
              value={row.label}
              onChange={(e) => updateRow(row.key, { label: e.target.value })}
              placeholder="Name"
              aria-label="Link name"
              maxLength={30}
              className="field max-sm:order-3 max-sm:col-span-2 sm:w-32"
            />
          )}
          <input
            type="url"
            value={row.url}
            onChange={(e) => updateRow(row.key, { url: e.target.value })}
            onBlur={() => {
              const url = withScheme(row.url);
              if (url !== row.url) updateRow(row.key, { url });
            }}
            placeholder="https://…"
            aria-label={`${platformLabel(row.platform)} address`}
            className="field min-w-0 flex-1 max-sm:order-4 max-sm:col-span-2"
          />
          <button
            type="button"
            onClick={() => removeRow(row.key)}
            aria-label={`Remove the ${platformLabel(row.platform)} link`}
            className="btn-ghost shrink-0 max-sm:order-2"
          >
            Remove
          </button>
        </div>
      ))}

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => setRows((prev) => [...prev, newRow()])}
          className="btn-ghost"
        >
          + Add a link
        </button>
        <button type="submit" disabled={status === "loading"} className="btn-primary">
          {status === "loading" ? "Saving…" : "Save links"}
        </button>
        {status === "error" && <p role="alert" className="text-sm text-danger">{errorMessage}</p>}
        {status === "saved" && <p role="status" className="text-sm text-accent">Saved.</p>}
      </div>
    </form>
  );
}
