import Link from "next/link";
import { Icon } from "@/components/Icon";
import { EMAIL } from "@/components/Legal";
import { Mark, Wordmark } from "@/components/Logo";
import { TileRow } from "@/components/Tiles";
import { COURSES } from "@/lib/courses";
import { LABS } from "@/lib/labs";
import { CHANNELS, SITE } from "@/lib/site";

const col = "flex flex-col gap-2.5 text-sm";
const a = "text-ink-2 no-underline transition-colors hover:text-ink";

export default function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer className="mt-section bg-night text-chalk">
      <div className="wrap">
        {/* the sign-off: the mark, big, with the tile still out of place */}
        <div className="grid gap-10 border-b border-white/10 py-16 md:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] md:items-end">
          <div>
            <p className="head max-w-[16ch] text-[clamp(34px,24px+2.6vw,64px)] leading-[0.98]">
              Learn one thing today. <span className="text-chalk/45">Most lessons take under ten minutes.</span>
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/learn" className="btn bg-chalk text-night shadow-key hover:bg-white">
                Browse the courses <Icon name="arrow" size={16} />
              </Link>
              <a className="btn text-chalk ring-1 ring-white/20 hover:ring-white/50" href={SITE.youtube.subscribe} target="_blank" rel="noopener noreferrer">
                <Icon name="youtube" size={18} /> Follow on YouTube
              </a>
            </div>
          </div>
          <div className="text-chalk/80 md:justify-self-end" aria-hidden="true">
            <TileRow states={["done", "done", "done", "done", "here", "open", "open", "soon"]} className="text-[22px] text-chalk" tile="w-[1em]" />
            <p className="mt-3 font-mono text-2xs uppercase tracking-label text-chalk/45">one tile per lesson</p>
          </div>
        </div>

        <div className="grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-[1.3fr_1fr_1fr_1fr_0.8fr]">
          <div className="max-w-[34ch]">
            <Link href="/" className="group inline-flex items-center gap-2.5 text-chalk no-underline" aria-label={`${SITE.name}, home`}>
              <Mark className="h-7 w-auto" />
              <Wordmark className="h-[18px] w-auto" />
            </Link>
            <p className="mt-4 text-sm text-chalk/60">{SITE.description}</p>
          </div>
          <nav aria-labelledby="f-courses">
            <h2 id="f-courses" className="label mb-4 text-chalk/50!">
              Courses
            </h2>
            <ul className={col}>
              {COURSES.map((c) => (
                <li key={c.slug}>
                  <Link href={c.href} className={`${a} text-chalk/75! hover:text-chalk!`}>
                    {c.title}
                    {c.status === "soon" ? <span className="ml-1.5 font-mono text-[10px] uppercase text-chalk/40">soon</span> : null}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <nav aria-labelledby="f-labs">
            <h2 id="f-labs" className="label mb-4 text-chalk/50!">
              Labs
            </h2>
            <ul className={col}>
              {LABS.map((l) => (
                <li key={l.slug}>
                  <Link href={`/labs/${l.slug}`} className={`${a} text-chalk/75! hover:text-chalk!`}>
                    {l.title}
                  </Link>
                </li>
              ))}
              <li>
                <Link href="/glossary" className={`${a} text-chalk/75! hover:text-chalk!`}>
                  Glossary
                </Link>
              </li>
            </ul>
          </nav>
          <nav aria-labelledby="f-house">
            <h2 id="f-house" className="label mb-4 text-chalk/50!">
              The house
            </h2>
            <ul className={col}>
              {[
                ["/about", "About"],
                ["/about#how", "How we teach"],
                ["/about#corrections", "Corrections"],
                ["/brand", "Brand kit"],
              ].map(([href, text]) => (
                <li key={href}>
                  <Link href={href} className={`${a} text-chalk/75! hover:text-chalk!`}>
                    {text}
                  </Link>
                </li>
              ))}
              <li>
                <a href="/feed.xml" className={`${a} text-chalk/75! hover:text-chalk!`}>
                  RSS feed
                </a>
              </li>
            </ul>
          </nav>
          <nav aria-labelledby="f-follow">
            <h2 id="f-follow" className="label mb-4 text-chalk/50!">
              Follow
            </h2>
            <ul className={col}>
              {CHANNELS.map((c) => (
                <li key={c.name}>
                  <a href={c.href} target="_blank" rel="noopener noreferrer" className={`${a} text-chalk/75! hover:text-chalk!`}>
                    {c.name}
                  </a>
                </li>
              ))}
              <li>
                <a href={`mailto:${EMAIL}`} className={`${a} text-chalk/75! hover:text-chalk!`}>
                  Email us
                </a>
              </li>
            </ul>
          </nav>
        </div>

        <div className="flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-white/10 py-6 text-xs text-chalk/50">
          <p>
            © {year} {SITE.name}
          </p>
          <p className="inline-flex items-center gap-1.5">
            <Icon name="check" size={13} className="text-[#5fd39a]" /> No cookies. No trackers.
          </p>
          <nav aria-label="Legal" className="flex flex-wrap gap-x-4 gap-y-1">
            <Link href="/privacy" className="text-chalk/60 no-underline hover:text-chalk">
              Privacy
            </Link>
            <Link href="/terms" className="text-chalk/60 no-underline hover:text-chalk">
              Terms
            </Link>
            <Link href="/data-deletion" className="text-chalk/60 no-underline hover:text-chalk">
              Delete your data
            </Link>
          </nav>
          <p className="font-mono text-2xs sm:ml-auto">
            build {process.env.BUILD_COMMIT} · {process.env.BUILD_DATE}
          </p>
        </div>
      </div>
    </footer>
  );
}
