import type { CSSProperties } from "react";
import { textDirection } from "./bidi";

/**
 * Direction for a box somebody is typing in.
 *
 * The browser gives each line of a text box the direction of its first letter, so
 * "@shehawey شكرا" and "Ubuntu مش شغال" are typed on the left and only move to the
 * right once they are posted. When every line reads one way, that way is set on the
 * box itself. When the lines disagree the browser decides line by line: nothing can
 * be marked inside a text box.
 *
 * An empty box is on the side of the discussion it belongs to: on an Arabic question the
 * cursor waits on the right, where an answer to it will most likely start.
 */
export function typingDirection(value: string): { dir?: string; style?: CSSProperties } {
  if (!value.trim()) return { style: { unicodeBidi: "isolate" } };
  const dirs = new Set(value.split("\n").map((line) => textDirection(line)));
  dirs.delete(null);
  const [dir] = dirs;
  // The stylesheet's `unicode-bidi: plaintext` on text boxes would override dir.
  return dir && dirs.size === 1 ? { dir, style: { unicodeBidi: "isolate" } } : { dir: "auto" };
}
