import localFont from "next/font/local";

// Three voices, all self-hosted (no third-party font requests), all variable:
//   Schibsted Grotesk: the voice of the house. Built for a news media group, so it was made for headlines and UI.
//   Newsreader: the reading voice. Designed for long-form on screens; its italic carries the questions lessons answer.
//   JetBrains Mono: the machine voice. Code, diagnostics, metadata.
// next/font generates size-adjusted fallbacks, so the swap from system font to web font doesn't shift the layout.

export const sans = localFont({
  src: "./fonts/schibsted-grotesk.woff2",
  weight: "400 900",
  variable: "--font-grotesk",
  display: "swap",
  fallback: ["ui-sans-serif", "system-ui", "Helvetica Neue", "Arial", "sans-serif"],
});

export const serif = localFont({
  src: [
    { path: "./fonts/newsreader.woff2", weight: "200 800", style: "normal" },
    { path: "./fonts/newsreader-italic.woff2", weight: "200 800", style: "italic" },
  ],
  variable: "--font-newsreader",
  display: "swap",
  fallback: ["ui-serif", "Georgia", "Times New Roman", "serif"],
});

export const mono = localFont({
  src: "./fonts/jetbrains-mono.woff2",
  weight: "100 800",
  variable: "--font-jetbrains",
  display: "swap",
  preload: false,
  fallback: ["ui-monospace", "SFMono-Regular", "Menlo", "Consolas", "monospace"],
});
