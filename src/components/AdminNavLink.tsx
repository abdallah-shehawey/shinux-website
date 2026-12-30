"use client";

import Link from "./Link";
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
      scroll={false}
      aria-current={active ? "true" : undefined}
      className="tab px-2.5 py-2 font-semibold lg:px-3.5"
    >
      Admin
    </Link>
  );
}

