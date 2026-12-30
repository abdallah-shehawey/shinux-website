"use client";

import { useId, useRef, useState, type ReactNode } from "react";
import AvatarUploader from "@/components/AvatarUploader";
import DisplayNameForm from "@/components/DisplayNameForm";
import UsernameForm from "@/components/UsernameForm";
import SocialLinksForm from "@/components/SocialLinksForm";

type SocialLink = { platform: string; label: string; url: string };

export default function ProfileEditor({
  children,
  avatarUrl,
  initial,
  initialDisplayName,
  username,
  email,
  socialLinks,
}: {
  children: ReactNode;
  avatarUrl: string | null;
  initial: string;
  initialDisplayName: string;
  username: string;
  email?: string;
  socialLinks: SocialLink[];
}) {
  const [open, setOpen] = useState(false);
  const formId = useId();
  const editButton = useRef<HTMLButtonElement>(null);

  return (
    <div className="card">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        {children}
        <button
          ref={editButton}
          type="button"
          aria-expanded={open}
          aria-controls={formId}
          onClick={() => setOpen(!open)}
          className="btn-ghost shrink-0"
        >
          Edit profile
        </button>
      </div>

      <div id={formId} hidden={!open}>
        {open && (
          <div className="mt-6 flex flex-col gap-6 border-t border-border pt-6">
            {email && <p className="wrap-anywhere text-sm text-muted">{email}</p>}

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
              onClick={() => {
                setOpen(false);
                editButton.current?.focus();
              }}
              className="btn-ghost self-start"
            >
              Done editing
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
