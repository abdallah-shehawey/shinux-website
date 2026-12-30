"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { revalidateAuthorCaches } from "@/lib/revalidate-authors";
import { SESSION_EXPIRED } from "@/lib/session-expired";

export default function DisplayNameForm({
  initialDisplayName,
}: {
  initialDisplayName: string;
}) {
  const router = useRouter();
  const [value, setValue] = useState(initialDisplayName);
  const [status, setStatus] = useState<"idle" | "loading" | "error" | "saved">("idle");
  const [errorMessage, setErrorMessage] = useState("");

  const trimmed = value.trim();
  const unchanged = trimmed === initialDisplayName;

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (unchanged) return;

    if (trimmed.length < 1 || trimmed.length > 60) {
      setStatus("error");
      setErrorMessage("1-60 characters.");
      return;
    }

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
      .update({ display_name: trimmed })
      .eq("id", user.id);

    if (error) {
      setStatus("error");
      setErrorMessage(error.message);
      return;
    }

    setValue(trimmed);
    setStatus("saved");
    void revalidateAuthorCaches();
    router.refresh();
  }

  return (
    <form onSubmit={onSubmit} className="mt-3 flex flex-col gap-2 sm:flex-row sm:items-center">
      <input
        type="text"
        aria-label="Display name"
        autoComplete="name"
        value={value}
        onChange={(e) => {
          setValue(e.target.value);
          setStatus("idle");
        }}
        maxLength={60}
        className="field sm:w-72"
      />
      <button
        type="submit"
        disabled={status === "loading" || unchanged}
        className="btn-ghost shrink-0"
      >
        {status === "loading" ? "Saving…" : "Save name"}
      </button>
      {status === "error" && <p role="alert" className="text-sm text-danger sm:ms-2">{errorMessage}</p>}
      {status === "saved" && <p role="status" className="text-sm text-accent sm:ms-2">Saved.</p>}
    </form>
  );
}
