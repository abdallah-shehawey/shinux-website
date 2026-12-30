import { BidiBlock } from "@/components/BidiText";
import {
  notificationLabel,
  notificationSubtitle,
  type NotificationRecord,
} from "@/lib/notification-types";

/** What happened, in one line, and the title of what it happened to. */
export default function NotificationText({
  notification,
  className = "",
}: {
  notification: NotificationRecord;
  /** For the title: how small, and whether it is cut to one line. */
  className?: string;
}) {
  const { actor, text } = notificationLabel(notification);
  const subtitle = notificationSubtitle(notification);
  return (
    <>
      <p className="text-sm font-medium text-fg">
        {actor && <bdi className="font-semibold">{actor}</bdi>} {text}
      </p>
      {/* An Arabic title reads from the right and still starts under the line above it:
          in a list of rows, one that stands at the other end belongs to nothing. */}
      {subtitle && (
        <BidiBlock text={subtitle} className={`mt-0.5 text-left text-muted ${className}`} />
      )}
    </>
  );
}
