import UserPhoto from "@/components/UserPhoto";

export default function ProfileIdentity({
  displayName,
  username,
  avatarUrl,
  role,
  createdAt,
}: {
  displayName: string;
  username?: string;
  avatarUrl: string | null;
  role?: string;
  createdAt?: string;
}) {
  const isOwner = role === "admin";
  const memberSince = createdAt
    ? new Date(createdAt).toLocaleDateString("en-US", { year: "numeric", month: "long" })
    : null;

  return (
    <div className="flex min-w-0 items-center gap-5">
      <span className="about-photo">
        {avatarUrl ? (
          <UserPhoto src={avatarUrl} alt={displayName} />
        ) : (
          displayName.trim().charAt(0).toUpperCase()
        )}
      </span>
      <div className="min-w-0 wrap-anywhere">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
          <h1 className="text-[1.7rem] font-bold leading-tight text-fg" dir="auto">
            {displayName}
          </h1>
          {isOwner && (
            <span className="tag-chip" data-active="true">
              Owner
            </span>
          )}
        </div>
        {username && <p className="mt-1 text-sm text-muted">@{username}</p>}
        {memberSince && (
          <p className="text-sm text-muted">{isOwner ? "Owner" : "Member"} since {memberSince}</p>
        )}
      </div>
    </div>
  );
}
