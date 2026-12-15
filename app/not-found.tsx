import type { Metadata } from "next";
import Link from "next/link";
import { Icon } from "@/components/Icon";
import Suggest from "@/components/Suggest";
import { ROUTES } from "@/lib/routes";

export const metadata: Metadata = { title: "Page not found", robots: { index: false } };

// The 404 is a compiler error, naturally. The suggestion ("did you mean") is worked out in the browser from the path
// you typed, because a static 404 page doesn't know which URL it's answering.
export default function NotFound() {
  return (
    <section className="nf surface-ink" data-surface="dark">
      <div className="container nf-inner">
        <p className="nf-code mono" aria-hidden="true">
          <span className="nf-sev">error[404]</span>: route not found
        </p>
        <h1 className="nf-title">
          We caught an <em className="squiggle">error</em>.
        </h1>
        <pre className="nf-trace mono" aria-hidden="true">
{`  --> catchtheerror.com`}
          <Suggest part="path" />
{`
   |
   = note: this page doesn't exist (or it moved)`}
          <Suggest part="help" routes={ROUTES} />
        </pre>
        <p className="nf-lede">The rest of the site is fine. Try one of these:</p>
        <div className="nf-actions">
          <Link className="btn btn-accent" href="/">
            Home <Icon name="arrow" size={18} />
          </Link>
          <Link className="btn btn-ghost" href="/watch">
            Watch
          </Link>
          <Link className="btn btn-ghost" href="/learn">
            Learn
          </Link>
        </div>
      </div>
    </section>
  );
}
