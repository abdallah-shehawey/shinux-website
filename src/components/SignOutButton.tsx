"use client";

import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { useNavigate } from "./NavigationPending";

export default function SignOutButton() {
  const router = useRouter();
  const navigate = useNavigate();

  async function signOut() {
    const supabase = createClient();
    await supabase.auth.signOut();
    navigate("/");
    router.refresh();
  }

  return (
    <button type="button" onClick={signOut} className="btn-ghost">
      Sign out
    </button>
  );
}
