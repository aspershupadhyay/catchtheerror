import localFont from "next/font/local";

// One family, four voices, all self-hosted (no third-party font requests) and all variable. Geist was drawn for
// developer tools, so it reads as technical without looking cold.
//   Geist: the house voice. Headlines, UI and reading.
//   Geist Mono: the machine voice. Code, labels, metadata.
//   Geist Pixel (Square): the accent. Its letters are built from square pixels, the same unit as our tiles, so it's
//   kept for one or two words a page.
// next/font generates size-adjusted fallbacks, so the swap from system font to web font doesn't shift the layout.
// The files are subsets: only the characters the site uses (scripts/subset-fonts.sh), about 35% smaller.
// Licence: SIL OFL 1.1, in GEIST-LICENSE.txt. It names no Reserved Font Name, so subsets may keep the name.

export const sans = localFont({
  // no italic file: Geist's italic is a slant, which the browser draws from the upright, saving 44KB a page
  src: [{ path: "./fonts/geist.woff2", weight: "100 900", style: "normal" }],
  variable: "--font-geist",
  display: "swap",
  fallback: ["ui-sans-serif", "system-ui", "Helvetica Neue", "Arial", "sans-serif"],
});

export const mono = localFont({
  src: "./fonts/geist-mono.woff2",
  weight: "100 900",
  variable: "--font-geist-mono",
  display: "swap",
  fallback: ["ui-monospace", "SFMono-Regular", "Menlo", "Consolas", "monospace"],
});

export const pixel = localFont({
  src: "./fonts/geist-pixel-square.woff2",
  variable: "--font-geist-pixel",
  display: "swap",
  preload: false,
  fallback: ["ui-monospace", "monospace"],
});

// The chapter reader's two voices (components/reader), as in its reference design: Newsreader for reading, a serif
// with optical sizes, and Departure Mono, a pixel monospace, for labels. Self-hosted like the rest.
// Licences: SIL OFL 1.1, in NEWSREADER-LICENSE.txt and DEPARTURE-MONO-LICENSE.txt (Departure Mono by Helena Zhang).
export const newsreader = localFont({
  src: [
    { path: "./fonts/newsreader.woff2", weight: "400 600", style: "normal" },
    { path: "./fonts/newsreader-italic.woff2", weight: "400 600", style: "italic" },
  ],
  variable: "--font-newsreader",
  display: "swap",
  preload: false,
  fallback: ["EB Garamond", "Georgia", "serif"],
});

export const departure = localFont({
  src: "./fonts/departure-mono.woff2",
  weight: "400",
  variable: "--font-departure",
  display: "swap",
  preload: false,
  fallback: ["ui-monospace", "Menlo", "monospace"],
});
