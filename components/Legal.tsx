// The legal pages (/privacy, /terms, /data-deletion): what Meta needs before our Instagram app can be published, and
// what anyone who messages us should be able to read. Plain prose on paper, the same header and footer as the home.
import { SITE } from "@/lib/site";

export const UPDATED = "November 12, 2026";
export const ACCOUNTS = ["@catchtheerror", "@byeliteminds"];

export function LegalPage({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <>
      <header className="wrap legal-head">
        <a href="/" aria-label="Catch the Error, home"><img src="/brand/mascot-avatar.png" alt="" width={44} height={44} className="brand-avatar" /></a>
      </header>
      <main className="wrap legal">
        <p className="kicker" style={{ textAlign: "left", marginBottom: 12 }}>Last updated {UPDATED}</p>
        <h1>{title}</h1>
        {children}
      </main>
      <LegalFoot />
    </>
  );
}

export function LegalFoot() {
  return (
    <footer className="foot wrap">
      <img src="/brand/mascot.png" alt="Catch the Error" width={140} height={123} className="foot-logo" style={{ width: 140 }} />
      <ul className="foot-links legal-links">
        <li><a href="/privacy">Privacy</a></li>
        <li><a href="/terms">Terms</a></li>
        <li><a href="/data-deletion">Delete your data</a></li>
        <li><a href="mailto:hello@catchtheerror.com">hello@catchtheerror.com</a></li>
      </ul>
      <p className="fine">© {new Date().getFullYear()} {SITE.name} · catchtheerror.com</p>
    </footer>
  );
}
