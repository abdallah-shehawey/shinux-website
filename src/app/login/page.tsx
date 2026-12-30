import type { Metadata } from "next";
import { pageMetadata } from "@/lib/metadata";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/supabase/server";
import LoginForm from "@/components/LoginForm";
import { LoginHead } from "@/components/PageHeads";
import { safeNext } from "@/lib/safe-next";

export const metadata: Metadata = pageMetadata({
  title: "Log in",
  description: "Sign in to shinux to ask a question, answer one, or join a discussion.",
  path: "/login",
  noindex: true,
});

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; error?: string }>;
}) {
  const { next: rawNext, error } = await searchParams;
  const next = safeNext(rawNext);

  const user = await getCurrentUser();
  if (user) redirect(next);

  return (
    <div className="mx-auto max-w-sm px-4 pt-10 pb-12 sm:px-8">
      <LoginHead />
      {error === "auth" && (
        <p role="alert" className="notice-bad mb-6">
          That sign-in link didn&apos;t work — it may have expired or already been
          used. Please try again.
        </p>
      )}
      <LoginForm next={next} />
    </div>
  );
}
