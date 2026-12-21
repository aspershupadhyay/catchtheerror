import Link from "@/components/SmartLink";
import { EMAIL } from "@/components/Legal";
import { Wordmark } from "@/components/Logo";
import { countFor, type LibraryNav } from "@/lib/nav-types";
import { CHANNELS, FOOTER, SITE } from "@/lib/site";

// The footer: a sign-off, the site's own contents in plain lists, and the name as wide as the page, mistake and all.
// Words and links live in content/site.json; every count comes from the library.

type Item = { href: string; label: string; aside?: string };

function List({ id, title, items }: { id: string; title: string; items: Item[] }) {
  return (
    <nav aria-labelledby={id}>
      <h2 id={id} className="text-sm font-normal text-muted">
        {title}
      </h2>
      <ul className="mt-2 text-ui">
        {items.map(({ href, label, aside }) => {
          const away = /^https?:/.test(href);
          const cls = "group flex min-h-11 items-center gap-2 text-ink no-underline sm:min-h-8";
          const inner = (
            <>
              <span className="group-hover:text-pen">{label}</span>
              {aside ? <span className="text-sm text-muted">{aside}</span> : null}
            </>
          );
          return (
            <li key={href}>
              {away || href.startsWith("mailto:") || href.endsWith(".xml") ? (
                <a href={href} className={cls} {...(away ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
                  {inner}
                </a>
              ) : (
                <Link href={href} className={cls}>
                  {inner}
                </Link>
              )}
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

export default function Footer({ nav }: { nav: LibraryNav }) {
  return (
    <footer className="mt-section overflow-hidden border-t border-line bg-desk text-ink">
      <div className="wrap pt-12 sm:pt-16">
        <div className="grid gap-x-12 gap-y-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,2.2fr)]">
          <div>
            <p className="head text-h2">{FOOTER.signoff}</p>
            <p className="mt-2 max-w-[34ch] text-ink-2">{FOOTER.note}</p>
          </div>
          <div className="grid grid-cols-2 gap-x-8 gap-y-8 sm:grid-cols-[1.5fr_1.3fr_1fr_0.8fr]">
            <List id="f-courses" title="Courses" items={nav.courses.map((c) => ({ href: c.href, label: c.title }))} />
            <List id="f-library" title="Library" items={FOOTER.library.map((l) => ({ href: l.href, label: l.label, aside: l.count ? countFor(nav, l.count, true) : undefined }))} />
            <List id="f-house" title="The house" items={[...FOOTER.house, { href: `mailto:${EMAIL}`, label: "Email us" }].map(({ href, label }) => ({ href, label }))} />
            <List id="f-channels" title="Elsewhere" items={CHANNELS.map((c) => ({ href: c.follow, label: c.name }))} />
          </div>
        </div>

        <div className="mt-12 flex flex-wrap items-center gap-x-6 gap-y-1 border-t border-line py-5 text-sm text-muted">
          <span>
            © {new Date().getFullYear()} {SITE.name}
          </span>
          <nav aria-label="Legal" className="flex flex-wrap gap-x-5">
            {FOOTER.legal.map((l) => (
              <Link key={l.href} href={l.href} className="inline-flex min-h-8 items-center text-ink-2 no-underline hover:text-pen">
                {l.label}
              </Link>
            ))}
          </nav>
          <span className="sm:ml-auto">{FOOTER.promise}</span>
        </div>
      </div>
      <div aria-hidden="true" className="wrap pb-[3.5%] pt-4">
        <Wordmark className="h-auto w-full" />
      </div>
    </footer>
  );
}
