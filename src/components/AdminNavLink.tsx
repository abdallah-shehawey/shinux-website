"use client";

import Link from "next/link";
import { useNavigationTarget } from "./NavigationPending";
import { useSession } from "@/lib/use-session";

/** Shows the Admin nav item only to admins, resolved client-side (see
 *  use-session.ts — keeps the header, and with it every page, static). */
export default function AdminNavLink() {
  const session = useSession();
  const pathname = useNavigationTarget();

  if (!session?.isAdmin) return null;

  const active = pathname.startsWith("/admin");

  return (
    <Link
      href="/admin/questions"
      prefetch={true}
      scroll={false}
      aria-current={active ? "true" : undefined}
      className={`flex h-full items-center px-3 font-medium transition-colors ${
        active ? "text-accent" : "text-muted hover:text-accent"
      }`}
    >
      Admin
    </Link>
  );
}

