import type { Direction } from "./bidi";

/**
 * What a link already knows about the page behind it. Whoever drew the card had the
 * title, the tags and the direction in hand, so while the page is on its way its loading
 * screen shows them, in the place they will have, instead of grey bars.
 */
export type PagePreview = {
  title?: string;
  /** The side the page starts from: a URL cannot say that its article is in Arabic. */
  dir?: Direction;
  /** The small line above the title: a date, a reading time. */
  note?: string;
  /** What it says under the title. */
  text?: string;
  tags?: string[];
  /** The name on the way back: the track a lesson is in. */
  parent?: string;
  author?: { name: string; username?: string | null; avatar?: string | null };
  /** When it was written. */
  time?: string;
};
