import { describe, expect, it } from "vitest";
import { notificationLabel, type NotificationRecord } from "../src/lib/notification-types";

const record = (type: string, actor_name?: string): NotificationRecord => ({
  id: "1",
  type,
  payload: { actor_name },
  is_read: false,
  created_at: "2026-12-30T12:00:00Z",
});

describe("notificationLabel", () => {
  it("keeps the name apart from the sentence, so an Arabic one does not turn it", () => {
    expect(notificationLabel(record("mention", " عمر "))).toEqual({
      actor: "عمر",
      text: "mentioned you",
    });
  });

  it("has a whole sentence for an event without a name", () => {
    expect(notificationLabel(record("mention"))).toEqual({ text: "Someone mentioned you" });
    expect(notificationLabel(record("question_submitted", "Omar"))).toEqual({
      text: "A new question needs review",
    });
  });
});
