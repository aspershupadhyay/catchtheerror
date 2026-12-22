import type { ReactNode } from "react";

// The legal pages (/privacy, /terms, /data-deletion). Meta reviews these before our Instagram app (the studio's
// automatic replies) can be published, and anyone who messages us should be able to read them. Plain prose, nothing
// else. When the wording changes, change that page's `updated` date with it.
export const ACCOUNTS = ["@catchtheerror", "@byeliteminds"];
export const EMAIL = "hello@catchtheerror.com";

export function LegalPage({ title, updated, children }: { title: string; updated: string; children: ReactNode }) {
  return (
    <section className="wrap plain">
      <div className="max-w-[44rem]">
        <h1 className="head text-h1">{title}</h1>
        <p className="mt-4 text-lede">Last updated {updated}</p>
        <div className="prose mt-10 [&>:first-child]:mt-0">{children}</div>
        <nav aria-label="Legal" className="mt-10 flex flex-wrap gap-x-5 gap-y-2 text-sm text-ink-2">
          <a className="link" href="/privacy">
            Privacy Policy
          </a>
          <a className="link" href="/terms">
            Terms of Service
          </a>
          <a className="link" href="/data-deletion">
            Delete your data
          </a>
          <a className="link" href={`mailto:${EMAIL}`}>
            {EMAIL}
          </a>
        </nav>
      </div>
    </section>
  );
}
