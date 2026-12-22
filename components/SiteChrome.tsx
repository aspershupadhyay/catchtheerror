import Footer from "@/components/Footer";
import Header from "@/components/Header";
import JsonLd from "@/components/JsonLd";
import { playedLessons } from "@/lib/nav";
import { graph, organization, website } from "@/lib/seo";

/** The first stop for a keyboard: past the menu, to what the page is about. */
export function SkipLink({ to, children }: { to: string; children: React.ReactNode }) {
  return (
    <a
      href={to}
      className="fixed left-4 top-3 z-[100] -translate-y-[200%] rounded-sm bg-ink px-4 py-2 font-head text-desk transition-transform focus-visible:translate-y-0"
    >
      {children}
    </a>
  );
}

// The public site's frame: the menu, the page and the footer. Every page has it (app/(site)/layout.tsx, the 404 and
// the lessons you play); the studio at /admin has its own bar instead. Pages start at the very top, under the menu.
export default function SiteChrome({ children }: { children: React.ReactNode }) {
  return (
    <>
      <SkipLink to="#main">Skip to content</SkipLink>
      <Header played={playedLessons()} />
      <main id="main" tabIndex={-1} className="outline-none">
        {children}
      </main>
      <Footer />
      <JsonLd data={graph(organization(), website())} />
    </>
  );
}
