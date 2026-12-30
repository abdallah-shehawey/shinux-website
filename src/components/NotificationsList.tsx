"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import Link from "@/components/Link";
import NotificationText from "@/components/NotificationText";
import RejectionReason from "@/components/RejectionReason";
import TimeAgo from "@/components/TimeAgo";
import { notificationHref, type NotificationRecord } from "@/lib/notification-types";

export default function NotificationsList({ initial }: { initial: NotificationRecord[] }) {
  const [notifications, setNotifications] = useState(initial);
  const hasUnread = notifications.some((n) => !n.is_read);

  async function markRead(id: string) {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, is_read: true } : n)));
    const supabase = createClient();
    await supabase.from("notifications").update({ is_read: true }).eq("id", id);
  }

  async function markAllRead() {
    const unreadIds = notifications.filter((n) => !n.is_read).map((n) => n.id);
    if (unreadIds.length === 0) return;
    setNotifications((prev) => prev.map((n) => ({ ...n, is_read: true })));
    const supabase = createClient();
    await supabase.from("notifications").update({ is_read: true }).in("id", unreadIds);
  }

  if (notifications.length === 0) {
    return <p className="text-sm text-muted">No notifications yet.</p>;
  }

  const row = "card row-card flex items-center justify-between gap-3 text-start";
  return (
    <div className="flex flex-col gap-3">
      {hasUnread && (
        <button type="button" onClick={markAllRead} className="self-end text-xs text-accent hover:underline">
          Mark all as read
        </button>
      )}
      <div className="flex flex-col gap-2">
        {notifications.map((n) => {
          const href = notificationHref(n);
          const onOpen = () => {
            if (!n.is_read) markRead(n.id);
          };
          const inner = (
            <>
              <div className="min-w-0">
                <NotificationText notification={n} className="text-sm" />
                {n.payload.rejection_reason && (
                  <RejectionReason
                    reason={n.payload.rejection_reason}
                    className="mt-1 text-sm text-muted"
                    labelClassName="font-medium text-fg"
                  />
                )}
                <p className="mt-1 font-mono text-xs text-muted">
                  <TimeAgo iso={n.created_at} />
                </p>
              </div>
              {!n.is_read && (
                <span className="h-2 w-2 shrink-0 rounded-full bg-accent">
                  <span className="sr-only">Unread</span>
                </span>
              )}
            </>
          );
          return href ? (
            <Link key={n.id} href={href} onClick={onOpen} className={row}>
              {inner}
            </Link>
          ) : (
            <button key={n.id} type="button" onClick={onOpen} className={row}>
              {inner}
            </button>
          );
        })}
      </div>
    </div>
  );
}
