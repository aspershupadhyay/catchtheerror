import type { Metadata, Viewport } from "next";
import { preload } from "react-dom";
import { departure } from "@/app/fonts";
import { SPECULATION } from "@/lib/ahead";
import { THEME_SCRIPT } from "@/lib/theme";
import { SITE } from "@/lib/site";
import "@/styles/globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: { default: `${SITE.name}: ${SITE.tagline}`, template: `%s · ${SITE.name}` },
  description: SITE.description,
  applicationName: SITE.name,
  authors: [{ name: SITE.name, url: SITE.url }],
  creator: SITE.name,
  publisher: SITE.name,
  keywords: ["learn AI from scratch", "free AI course", "build a language model", "PyTorch course", "machine learning maths", "how ChatGPT works", "transformers explained", "MLOps course"],
  alternates: {
    canonical: "/",
    types: { "application/rss+xml": [{ url: "/feed.xml", title: `${SITE.name}: new lessons` }] },
  },
  openGraph: { type: "website", siteName: SITE.name, locale: "en_GB", url: SITE.url },
  twitter: { card: "summary_large_image" },
  robots: { index: true, follow: true, "max-image-preview": "large" },
  formatDetection: { telephone: false, email: false, address: false },
  manifest: "/manifest.webmanifest",
  // which commit is live: read it with view-source after a deploy
  other: { build: `${process.env.BUILD_COMMIT} ${process.env.BUILD_DATE}` },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#fefefd" },
    { media: "(prefers-color-scheme: dark)", color: "#151514" },
  ],
  colorScheme: "light dark",
  width: "device-width",
  initialScale: 1,
};

// The document only: fonts, theme and styles. The public site's menu bar and footer are in app/(site)/layout.tsx; the
// studio (app/admin) has its own.
export default function RootLayout({ children }: { children: React.ReactNode }) {
  // the reading face's upright file, on every page; its italic loads only where italic text appears (styles/globals.css)
  preload("/fonts/newsreader-v1.woff2", { as: "font", type: "font/woff2", crossOrigin: "" });
  return (
    // suppressHydrationWarning: the theme script may set data-theme on <html> before React hydrates
    <html lang="en" className={departure.variable} suppressHydrationWarning>
      <head>
        {/* applies a saved light/dark choice before the first paint; its hash is allowed by the page's CSP */}
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
        <script type="speculationrules" dangerouslySetInnerHTML={{ __html: SPECULATION }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
