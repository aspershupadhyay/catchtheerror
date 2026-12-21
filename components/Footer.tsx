import Link from "@/components/SmartLink";
import Cover from "@/components/Cover";
import { Icon } from "@/components/Icon";
import { EMAIL } from "@/components/Legal";
import { Mark, Wordmark } from "@/components/Logo";
import { toneVars } from "@/lib/color";
import type { Tone } from "@/lib/courses";
import { countFor, type LibraryNav } from "@/lib/nav-types";
import { CHANNELS, FOOTER, SITE } from "@/lib/site";

// The footer, set like the contents pages: a sign-off with today's lesson as a contents row, the channels drawn in
// the house's own unit (the tile), then the site's own contents in three short lists with dotted leaders, and the
// lockup large and faded underneath. Words and links live in lib/site.ts; every count comes from the library.

const MONO = "font-mono text-2xs uppercase tracking-[0.06em]";
const Leader = () => <span aria-hidden="true" className="min-w-4 flex-1 border-b-[1.5px] border-dotted border-faint" />;

function Heading({ id, children }: { id: string; children: React.ReactNode }) {
  return (
    <h2 id={id} className={`mb-2 flex items-center gap-2.5 font-medium text-ink ${MONO}`}>
      <span aria-hidden="true" className="size-2.5 rounded-[2.5px] bg-ink" />
      {children}
    </h2>
  );
}

function Row({ href, label, aside, swatch }: { href: string; label: string; aside?: string; swatch?: React.ReactNode }) {
  const external = href.startsWith("mailto:") || href.endsWith(".xml");
  const inner = (
    <>
      {swatch ?? <span aria-hidden="true" className="size-2 flex-none rounded-[2px] ring-[1.5px] ring-faint ring-inset" />}
      <span className="transition-colors group-hover:text-pen">{label}</span>
      {aside ? (
        <>
          <Leader />
          <span className="font-mono text-2xs text-muted">{aside}</span>
        </>
      ) : null}
    </>
  );
  const cls = "group flex min-h-11 items-center gap-2.5 text-ink no-underline sm:min-h-0 sm:py-[5px]";
  return (
    <li>
      {external ? (
        <a href={href} className={cls}>
          {inner}
        </a>
      ) : (
        <Link href={href} className={cls}>
          {inner}
        </Link>
      )}
    </li>
  );
}

// a play button and a grid, both drawn in tiles, with the red one out of place
const PLAY = [1, 2, 3, 4, 3, 2, 1];
const TILE = (tone: Tone) => ({ cls: "bg-tone-cover", style: toneVars(tone) });
const GRID = [TILE("butter"), TILE("sky"), { cls: "bg-ink" }, { cls: "bg-ink" }, { cls: "bg-red rotate-[14deg] scale-90" }, TILE("sage")];

function ChannelArt({ name }: { name: string }) {
  if (name === "YouTube")
    return (
      <span className="relative grid aspect-video place-items-center rounded-[10px] bg-night">
        <span aria-hidden="true" className="ml-2 flex flex-col gap-[3px]">
          {PLAY.map((n, r) => (
            <span key={r} className="flex gap-[3px]">
              {Array.from({ length: n }, (_, k) => (
                <i key={k} className={`size-2 rounded-[2px] sm:size-3 ${r === 3 && k === n - 1 ? "rotate-[14deg] bg-red" : "bg-chalk"}`} />
              ))}
            </span>
          ))}
        </span>
      </span>
    );
  return (
    <span className="grid aspect-video place-items-center rounded-[10px] bg-sheet-2">
      <span aria-hidden="true" className="grid grid-cols-3 gap-[3px] sm:gap-[5px]">
        {GRID.map((c, k) => (
          <i key={k} style={"style" in c ? c.style : undefined} className={`h-[22px] w-[18px] rounded-[3px] sm:h-[38px] sm:w-[30px] sm:rounded-[4px] ${c.cls}`} />
        ))}
      </span>
    </span>
  );
}

export default function Footer({ nav }: { nav: LibraryNav }) {
  const year = new Date().getFullYear();
  const start = nav.start;
  return (
    <footer className="mt-section overflow-hidden border-t border-line-2 bg-desk text-ink">
      <div className="wrap pt-12 sm:pt-16">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:gap-16">
          {/* the sign-off, and today's lesson as one contents row */}
          <div className="flex flex-col">
            <p className="head max-w-[15ch] text-h2">{FOOTER.signoff}</p>
            <p className="mt-3 text-ink-2">{FOOTER.note}</p>
            {start ? (
              <Link
                href={start.href}
                className="group mt-6 flex items-center gap-3.5 rounded-lg bg-sheet p-3 pr-4 no-underline shadow-paper ring-1 ring-line transition-shadow hover:shadow-lift lg:mt-auto"
              >
                <Cover slug={start.slug} className="w-10 flex-none -rotate-3 sm:w-11" />
                <span className="min-w-0 flex-1">
                  <span className={`flex items-center gap-2 text-muted ${MONO}`}>
                    <span className="whitespace-nowrap">
                      Start here
                      <span className="max-[359px]:hidden"> · {start.courseShort}</span>
                      <span className="hidden sm:inline"> {start.code}</span>
                    </span>
                    <Leader />
                    <span className="whitespace-nowrap text-ink">{start.minutes} min</span>
                  </span>
                  <span className="mt-1 block font-medium leading-snug text-ink">{start.title}</span>
                </span>
                <Icon name="arrow" size={18} className="hidden flex-none text-muted transition-transform group-hover:translate-x-1 sm:block" />
              </Link>
            ) : null}
          </div>

          {/* the channels */}
          <div>
            <p className={`mb-3.5 text-muted ${MONO}`}>{FOOTER.channels}</p>
            <ul className="grid grid-cols-2 gap-2.5 sm:gap-4">
              {CHANNELS.map((c) => (
                <li key={c.name}>
                  <a
                    href={c.follow}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex h-full flex-col rounded-lg bg-sheet p-2 no-underline shadow-paper ring-1 ring-line transition-shadow hover:shadow-lift sm:p-2.5"
                  >
                    <ChannelArt name={c.name} />
                    <span className="px-1.5 pb-1.5 pt-3 sm:px-2 sm:pt-3.5">
                      <span className="block font-medium text-ink sm:text-lg">{c.name}</span>
                      <span className={`mt-1 flex flex-wrap items-center gap-x-2 gap-y-1.5 text-muted ${MONO}`}>
                        <span className="normal-case">{c.handle}</span>
                        <Leader />
                        <span className="text-pen">{c.action} ↗</span>
                      </span>
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* the site's own contents */}
        <div className="mt-14 grid gap-x-14 gap-y-8 border-t border-line pt-7 sm:grid-cols-2 lg:grid-cols-3">
          <nav aria-labelledby="f-courses" className="sm:col-span-2 lg:col-span-1">
            <Heading id="f-courses">Courses</Heading>
            <ul className="text-sm">
              {nav.courses.map((c) => (
                <Row
                  key={c.slug}
                  href={c.href}
                  label={c.title}
                  aside={String(c.written)}
                  swatch={<span aria-hidden="true" style={c.style} className="size-2 flex-none rounded-[2px] bg-tone-cover ring-[1.5px] ring-tone-edge ring-inset" />}
                />
              ))}
            </ul>
          </nav>
          <nav aria-labelledby="f-library">
            <Heading id="f-library">Library</Heading>
            <ul className="text-sm">
              {FOOTER.library.map((l) => (
                <Row key={l.href} href={l.href} label={l.label} aside={"count" in l ? countFor(nav, l.count, true) : l.hint} />
              ))}
            </ul>
          </nav>
          <nav aria-labelledby="f-house">
            <Heading id="f-house">The house</Heading>
            <ul className="text-sm">
              {FOOTER.house.map((l) => (
                <Row key={l.href} href={l.href} label={l.label} aside={l.hint} />
              ))}
              <Row href={`mailto:${EMAIL}`} label="Email us" aside="corrections welcome" />
            </ul>
          </nav>
        </div>

        <div className={`mt-10 flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-line py-5 text-muted ${MONO}`}>
          <span>
            {/* the pixel font's © falls apart at this size */}
            <span className="font-sans">©</span> {year} {SITE.name}
          </span>
          <nav aria-label="Legal" className="flex flex-wrap gap-x-5 gap-y-1">
            {FOOTER.legal.map((l) => (
              <Link key={l.href} href={l.href} className="text-ink-2 no-underline hover:text-pen">
                {l.label}
              </Link>
            ))}
          </nav>
          <span className="sm:ml-auto">{FOOTER.promise}</span>
          <span className="w-full normal-case tracking-normal sm:w-auto">
            build {process.env.BUILD_COMMIT} · {process.env.BUILD_DATE}
          </span>
        </div>
      </div>

      {/* the colophon: the lockup as wide as the page, cut by the bottom edge */}
      <div aria-hidden="true" className="wrap mt-2 h-[clamp(48px,10vw,150px)] overflow-hidden">
        <span className="flex items-start gap-[2.2%] text-ink opacity-[0.08] dark:opacity-[0.12]">
          <Mark className="h-auto w-[11.5%] flex-none" />
          <Wordmark className="h-auto w-[86%] translate-y-[14%]" />
        </span>
      </div>
    </footer>
  );
}
