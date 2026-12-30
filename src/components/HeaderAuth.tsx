"use client";

import dynamic from "next/dynamic";
import Link from "./Link";
import { useSession } from "@/lib/use-session";

// Only somebody signed in has notifications, so only they download the bell. The
// placeholder keeps its place in the header.
const NotificationsBell = dynamic(() => import("./NotificationsBell"), {
  ssr: false,
  loading: () => <span aria-hidden className="h-10 w-10" />,
});

// The auth-dependent corner of the header. Client-side on purpose: resolving
// the user server-side would put cookies() in the root layout and force every
// page dynamic. Anonymous visitors resolve instantly from local cookie state.
export default function HeaderAuth() {
  const session = useSession();

  if (session === null) {
    // Auth state still resolving — hold the slot so the header doesn't shift.
    return (
      <span aria-hidden className="btn-ghost header-login invisible">
        Log in
      </span>
    );
  }

  return session.user ? (
    <>
      <NotificationsBell initial={[]} userId={session.user.id} />
      {/* A compact profile icon so it doesn't crowd the header. */}
      <Link
        href="/me"
        aria-label="My account"
        title="My account"
        className="icon-btn"
      >
        <svg
          viewBox="0 0 24 24"
          width="18"
          height="18"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden
        >
          <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
          <circle cx="12" cy="7" r="4" />
        </svg>
      </Link>
    </>
  ) : (
    <Link href="/login" className="btn-ghost header-login">
      Log in
    </Link>
  );
}
