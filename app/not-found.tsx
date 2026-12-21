import type { Metadata } from "next";
import Link from "@/components/SmartLink";
import { Icon } from "@/components/Icon";
import SiteChrome from "@/components/SiteChrome";
import Suggest from "@/components/Suggest";
import { ROUTES } from "@/lib/routes";

export const metadata: Metadata = { title: "Page not found", robots: { index: false } };

// The 404 is a compiler error, naturally. The suggestion ("did you mean") is worked out in the browser from the path
// you typed, because a static 404 page doesn't know which URL it's answering.
export default function NotFound() {
  return (
    <SiteChrome>
    <section className="wrap grid min-h-[70svh] grid-cols-[minmax(0,1fr)] place-items-center py-20">
      <div className="w-full max-w-[760px]">
        <p className="font-mono text-sm" aria-hidden="true">
          <span className="font-medium text-pen">error[404]</span>
          <span className="text-ink-2">: route not found</span>
        </p>
        <h1 className="head mt-6 text-h1">
          This page doesn&apos;t <span className="squiggle">exist</span>.
        </h1>
        <pre className="mt-8 overflow-x-auto rounded-lg bg-sheet p-5 font-mono text-code leading-relaxed whitespace-pre text-ink-2 shadow-paper ring-1 ring-line [&_a]:text-blue [&_a]:underline" aria-hidden="true">
{`  --> catchtheerror.com`}
          <Suggest part="path" />
{`
   |
   = note: this page doesn't exist (or it moved)`}
          <Suggest part="help" routes={ROUTES} />
        </pre>
        <p className="mt-8 text-lede text-ink-2">The rest of the site is fine. Try one of these:</p>
        <div className="mt-5 flex flex-wrap gap-3">
          <Link className="btn btn-ink" href="/">
            Home <Icon name="arrow" size={16} />
          </Link>
          <Link className="btn btn-line" href="/learn">
            Courses
          </Link>
          <Link className="btn btn-line" href="/glossary">
            Glossary
          </Link>
        </div>
      </div>
    </section>
    </SiteChrome>
  );
}
