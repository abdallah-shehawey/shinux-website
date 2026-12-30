"use client";

import { useState } from "react";
import AvatarUploader from "@/components/AvatarUploader";
import DisplayNameForm from "@/components/DisplayNameForm";
import UsernameForm from "@/components/UsernameForm";
import SocialLinksForm from "@/components/SocialLinksForm";
import UserPhoto from "@/components/UserPhoto";

type SocialLink = { platform: string; label: string; url: string };

export default function ProfileEditor({
  avatarUrl,
  initial,
  headerName,
  initialDisplayName,
  username,
  email,
  memberSince,
  roleLabel,
  socialLinks,
}: {
  avatarUrl: string | null;
  initial: string;
  headerName: string;
  initialDisplayName: string;
  username: string;
  email: string;
  roleLabel: string;
  memberSince: string | null;
  socialLinks: SocialLink[];
}) {
  const [open, setOpen] = useState(false);

  return (
    <div className="card">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex min-w-0 items-center gap-4">
          <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-full bg-accent font-mono text-xl font-bold text-accent-fg">
            {avatarUrl ? (
              <UserPhoto src={avatarUrl} alt={headerName} />
            ) : (
              initial
            )}
          </div>
          <div className="min-w-0 break-words">
            <p className="font-display text-xl font-bold leading-tight text-fg">{headerName}</p>
            <p className="text-sm text-muted">@{username || "—"}</p>
            <p className="text-sm text-muted">{email}</p>
            {memberSince && (
              <p className="text-sm text-muted">{roleLabel} since {memberSince}</p>
            )}
          </div>
        </div>
        {!open && (
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="btn-ghost max-sm:w-full"
          >
            Edit profile
          </button>
        )}
      </div>

      {open && (
        <div className="mt-6 flex flex-col gap-6 border-t border-border pt-6">
          <div>
            <h2 className="section-title mb-3">Photo</h2>
            <AvatarUploader avatarUrl={avatarUrl} initial={initial} />
          </div>

          <div>
            <h2 className="section-title mb-1.5">Display name</h2>
            <DisplayNameForm initialDisplayName={initialDisplayName} />
          </div>

          <div>
            <h2 className="section-title mb-1.5">Username</h2>
            <p className="text-sm text-muted">
              This is how you appear across the site. Must be unique.
            </p>
            <UsernameForm initialUsername={username} />
          </div>

          <div>
            <h2 className="section-title mb-1.5">Social links</h2>
            <p className="text-sm text-muted">
              Add as many as you like — more than one of the same platform is fine.
            </p>
            <SocialLinksForm initialLinks={socialLinks} />
          </div>

          <button
            type="button"
            onClick={() => setOpen(false)}
            className="btn-ghost self-start"
          >
            Done editing
          </button>
        </div>
      )}
    </div>
  );
}
