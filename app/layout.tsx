import type { Metadata, Viewport } from "next";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import JsonLd from "@/components/JsonLd";
import { mono, pixel, sans } from "@/app/fonts";
import { THEME_SCRIPT } from "@/lib/theme";
import { graph, organization, website } from "@/lib/seo";
import { SITE } from "@/lib/site";
import { lessonBySlug } from "@/lib/courses";
import "@/styles/globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: { default: `${SITE.name}: tech, explained until it clicks`, template: `%s · ${SITE.name}` },
  description: SITE.description,
  applicationName: SITE.name,
  authors: [{ name: SITE.name, url: SITE.url }],
  creator: SITE.name,
  publisher: SITE.name,
  keywords: ["learn AI", "how the web works", "tech explained", "free courses", "tutorials", "AI agents", "HTTP", "software"],
  alternates: {
    canonical: "/",
    types: { "application/rss+xml": [{ url: "/feed.xml", title: `${SITE.name}: new lessons` }] },
  },
  openGraph: { type: "website", siteName: SITE.name, locale: "en_GB", url: SITE.url },
  twitter: { card: "summary_large_image" },
  robots: { index: true, follow: true, "max-image-preview": "large" },
  formatDetection: { telephone: false, email: false, address: false },
  manifest: "/manifest.webmanifest",
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f4f3ef" },
    { media: "(prefers-color-scheme: dark)", color: "#111113" },
  ],
  colorScheme: "light dark",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    // suppressHydrationWarning: the theme script may set data-theme on <html> before React hydrates
    <html lang="en" className={`${sans.variable} ${mono.variable} ${pixel.variable}`} suppressHydrationWarning>
      <head>
        {/* applies a saved light/dark choice before the first paint; its hash is allowed by the page's CSP */}
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <body>
        <a
          href="#main"
          className="fixed left-4 top-3 z-[100] -translate-y-[200%] rounded-sm bg-ink px-4 py-2 font-semibold text-desk transition-transform focus-visible:translate-y-0"
        >
          Skip to content
        </a>
        <Header start={lessonBySlug("url-to-page")?.href ?? "/learn"} />
        <main id="main" tabIndex={-1} className="pt-header outline-none">
          {children}
        </main>
        <Footer />
        <JsonLd data={graph(organization(), website())} />
      </body>
    </html>
  );
}
