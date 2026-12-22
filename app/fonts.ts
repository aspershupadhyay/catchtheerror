import localFont from "next/font/local";

// The site's two voices, on every page: Departure Mono, a pixel monospace, for titles and code, and Newsreader, a serif
// with optical sizes, for everything you read. Both self-hosted, so no third-party font requests.
// Departure Mono loads through next/font (preloaded, with a size-adjusted fallback). Newsreader is declared by hand in
// styles/globals.css, from public/fonts, so that only its upright file is preloaded (app/layout.tsx) and its italic
// loads only on a page that sets italic text: next/font would preload both, 190KB on every page.
// Files are subset to the characters the site uses. Licences: SIL OFL 1.1, in DEPARTURE-MONO-LICENSE.txt and
// public/fonts/NEWSREADER-LICENSE.txt (Departure Mono by Helena Zhang).
export const departure = localFont({
  src: "./fonts/departure-mono.woff2",
  weight: "400",
  variable: "--font-departure",
  display: "swap",
  fallback: ["ui-monospace", "Menlo", "monospace"],
});
