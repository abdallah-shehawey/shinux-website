import { preload } from "react-dom";

// The two weights declared in globals.css. The browser asks for a font only once it
// has laid out a letter that needs it, which on an Arabic page is late enough to see
// the letters change. A page that is known to be Arabic calls this to have them on
// their way with the HTML. An English page never downloads them.
const file = (weight: number) => `/fonts/plex-sans-arabic-${weight}.v1.woff2`;

export function preloadArabicFont(weights: (400 | 600)[] = [400, 600]) {
  for (const weight of weights) {
    preload(file(weight), { as: "font", type: "font/woff2", crossOrigin: "anonymous" });
  }
}
