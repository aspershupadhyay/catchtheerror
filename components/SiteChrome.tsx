import Footer from "@/components/Footer";
import Header from "@/components/Header";
import JsonLd from "@/components/JsonLd";
import { graph, organization, website } from "@/lib/seo";
import { libraryNav } from "@/lib/nav";

// The public site's frame: the menu bar, the page and the footer. Every reader-facing page has it (app/(site)/layout.tsx
// and the 404); the studio at /admin has its own bar instead.
export default function SiteChrome({ children }: { children: React.ReactNode }) {
  const nav = libraryNav();
  return (
    <>
      <a
        href="#main"
        className="fixed left-4 top-3 z-[100] -translate-y-[200%] rounded-sm bg-ink px-4 py-2 font-medium text-desk transition-transform focus-visible:translate-y-0"
      >
        Skip to content
      </a>
      <Header nav={nav} />
      <main id="main" tabIndex={-1} className="pt-header outline-none">
        {children}
      </main>
      <Footer nav={nav} />
      <JsonLd data={graph(organization(), website())} />
    </>
  );
}
