import Link from "next/link";
import { Icon } from "@/components/Icon";
import { Mark, Wordmark } from "@/components/Logo";
import { LESSONS } from "@/lib/lessons";
import { CHANNELS, SITE } from "@/lib/site";
import { latest } from "@/lib/videos";

const col = "flex flex-col gap-2.5 text-sm";
const a = "text-ink-2 no-underline transition-colors hover:text-ink";

export default function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer className="mt-section border-t border-line">
      <div className="wrap">
        {/* the ask, as a sheet on the desk */}
        <div className="relative -mt-12 grid gap-8 overflow-hidden rounded-lg bg-sheet p-7 shadow-lift ring-1 ring-line sm:p-10 lg:grid-cols-[1.4fr_1fr] lg:items-end">
          <div>
            <p className="label">send us a claim</p>
            <p className="head mt-3 text-[clamp(26px,20px+1.6vw,40px)] leading-[1.08]">
              Saw a big claim?{" "}
              <span className="pen-note block text-[0.82em] tracking-normal sm:inline">we&apos;ll read the fine print.</span>
            </p>
            <p className="mt-4 max-w-[46ch] text-ink-2">
              The best catches come from viewers. Drop it in the comments under any video, or send a DM.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 lg:justify-end">
            <a className="btn btn-ink" href={SITE.youtube.subscribe} target="_blank" rel="noopener noreferrer">
              <Icon name="youtube" size={18} /> Subscribe
            </a>
            <a className="btn btn-line" href={SITE.instagram.href} target="_blank" rel="noopener noreferrer">
              <Icon name="instagram" size={18} /> DM on Instagram
            </a>
          </div>
        </div>

        <div className="grid gap-10 py-16 sm:grid-cols-2 lg:grid-cols-[1.3fr_1.2fr_1fr_0.8fr_0.7fr]">
          <div className="max-w-[34ch]">
            <Link href="/" className="group inline-flex items-center gap-2.5 no-underline" aria-label={`${SITE.name}, home`}>
              <Mark className="h-7 w-auto" />
              <Wordmark className="mt-0.5 h-[19px] w-auto" />
            </Link>
            <p className="mt-4 text-sm text-muted">
              A tech media house for AI and software. Every big claim at its best, then the catch, with receipts.
            </p>
          </div>
          <nav aria-labelledby="f-watch">
            <h2 id="f-watch" className="label mb-4">
              Latest catches
            </h2>
            <ul className={col}>
              {latest(4).map((v) => (
                <li key={v.id}>
                  <Link href={`/watch/${v.slug}`} className={`${a} line-clamp-1`}>
                    {v.claim}
                  </Link>
                </li>
              ))}
              <li>
                <Link href="/watch" className={`${a} font-medium text-ink!`}>
                  All catches →
                </Link>
              </li>
            </ul>
          </nav>
          <nav aria-labelledby="f-learn">
            <h2 id="f-learn" className="label mb-4">
              Lessons
            </h2>
            <ul className={col}>
              {LESSONS.map((l) => (
                <li key={l.slug}>
                  <Link href={`/learn/${l.slug}`} className={a}>
                    {l.short}
                  </Link>
                </li>
              ))}
              <li>
                <Link href="/learn" className={`${a} font-medium text-ink!`}>
                  The course →
                </Link>
              </li>
            </ul>
          </nav>
          <nav aria-labelledby="f-house">
            <h2 id="f-house" className="label mb-4">
              The house
            </h2>
            <ul className={col}>
              <li><Link href="/about" className={a}>About</Link></li>
              <li><Link href="/about#rules" className={a}>House rules</Link></li>
              <li><Link href="/about#corrections" className={a}>Corrections</Link></li>
              <li><Link href="/brand" className={a}>Brand kit</Link></li>
              <li><Link href="/privacy" className={a}>Privacy</Link></li>
              <li><a href="/feed.xml" className={a}>RSS feed</a></li>
            </ul>
          </nav>
          <nav aria-labelledby="f-follow">
            <h2 id="f-follow" className="label mb-4">
              Follow
            </h2>
            <ul className={col}>
              {CHANNELS.map((c) => (
                <li key={c.name}>
                  <a href={c.href} target="_blank" rel="noopener noreferrer" className={a}>
                    {c.name}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </div>

        <div className="flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-line py-6 text-xs text-muted">
          <p>
            © {year} {SITE.name}
          </p>
          <p className="inline-flex items-center gap-1.5">
            <Icon name="check" size={13} className="text-green" /> No cookies. No trackers.
          </p>
          <p className="font-mono text-2xs sm:ml-auto">
            build {process.env.BUILD_COMMIT} · {process.env.BUILD_DATE}
          </p>
        </div>
      </div>
    </footer>
  );
}
