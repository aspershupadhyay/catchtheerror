import Image from "next/image";
import Link from "next/link";
import Cover from "@/components/Cover";
import { Phone, Receipt, Sticky } from "@/components/Desk";
import Divider from "@/components/Divider";
import { Icon } from "@/components/Icon";
import JsonLd from "@/components/JsonLd";
import Linter, { type LintItem } from "@/components/Linter";
import { Circled, Correct } from "@/components/Proof";
import VideoCard from "@/components/VideoCard";
import { cap, day, sentence } from "@/lib/format";
import { courseMinutes, LESSONS, MODULES } from "@/lib/lessons";
import { RULES } from "@/lib/rules";
import { graph } from "@/lib/seo";
import { latest, thumb, VIDEOS } from "@/lib/videos";

export const metadata = { alternates: { canonical: "/" } };

const STEPS = [
  ["The claim, at its best", "We start where the launch post starts, and pitch it fairly. If it's impressive, we say so. No strawmen."],
  ["Then we find the catch", "The fine print, the missing baseline, who ran the test, what it costs. The part the launch video skips."],
  ["The receipts, on screen", "Every number comes with a source you can open: changelogs, papers, system cards, filings."],
  ["Then you decide", "We end on a question, not a verdict. You have the claim, the catch and the sources. Your call."],
] as const;

const FAQ = [
  [
    "What is Catch the Error?",
    "A small tech media house for AI and software. We make short videos and free lessons that take a big claim at its best, find the catch, and show the sources so you can check our work.",
  ],
  [
    "Are you against AI?",
    "No. Most of what we cover is genuinely impressive, and we say so first. A catch isn't a takedown: it's the fine print you need to decide whether a thing is right for you.",
  ],
  [
    "Where do the sources come from?",
    "Primary material wherever we can get it: papers, system cards, changelogs, pricing pages, filings and official posts. Every video's page lists them, numbered, so you can open each one.",
  ],
  ["Are the lessons free?", "Yes, all of them, with no account. Your progress is saved in your own browser and never leaves it."],
  [
    "What if you get something wrong?",
    "Tell us in the comments. Corrections get a pinned comment on the video and a note on its page here, saying what was wrong and what's right. We don't quietly delete.",
  ],
  ["Do you track visitors?", "No cookies, no analytics, no trackers. Videos only load from YouTube after you press play."],
] as const;

export default function Home() {
  const lint: LintItem[] = VIDEOS.filter((v) => v.catch)
    .slice(0, 6)
    .map((v) => ({
      slug: v.slug,
      claim: v.claim,
      catch: cap(sentence(v.catch.replace(/^\d+\.\s*/, ""), 190)),
      sources: v.sources.length,
      date: day(v.published),
    }));
  const newest = VIDEOS[0];
  const receipts = VIDEOS.reduce((n, v) => n + v.sources.length, 0);
  const caseFile = VIDEOS.find((v) => v.sources.length >= 4) ?? newest;

  return (
    <>
      {/* ================================================================ hero: the desk */}
      <section className="relative mx-auto max-w-[1520px] overflow-x-clip px-gutter pb-16 pt-14 sm:pt-20 xl:pb-24 xl:pt-24">
        {/* objects on the desk (decorative; wide screens only) */}
        <div className="pointer-events-none absolute inset-0 hidden xl:block" aria-hidden="true">
          <Receipt v={newest} no={VIDEOS.length} className="absolute left-[2%] top-[9%] origin-top-left -rotate-[7deg] scale-[0.78] 2xl:left-[3%] 2xl:scale-[0.92]" />
          <div className="absolute bottom-[10%] left-[5%] origin-bottom-left rotate-[4deg] scale-[0.85] 2xl:left-[8%] 2xl:scale-100">
            <Sticky>so, what&apos;s the catch?</Sticky>
          </div>
          <div className="absolute right-[3%] top-[7%] origin-top-right rotate-[7deg] scale-[0.8] 2xl:right-[5%] 2xl:scale-100">
            <Phone v={VIDEOS[1] ?? newest} />
          </div>
          <div className="absolute bottom-[6%] right-[7%] w-[118px] -rotate-[6deg] 2xl:right-[14%] 2xl:w-[150px]">
            <Cover slug={LESSONS[0].slug} className="w-full drop-shadow-[0_20px_22px_rgb(48_36_22/0.22)]" />
          </div>
          <div className="absolute right-[2%] top-[50%] flex origin-right rotate-[-2deg] scale-90 2xl:right-[3%] 2xl:top-[56%] 2xl:scale-100 items-center gap-3 rounded-full bg-night py-2 pl-3.5 pr-4 font-mono text-[11px] text-chalk shadow-float">
            <span className="size-1.5 animate-pulse-dot rounded-full bg-[#ff5b4b]" />
            checking sources
            <span className="flex gap-0.5">
              <i className="h-3 w-1.5 rounded-[1px] bg-chalk" />
              <i className="h-3 w-1.5 rounded-[1px] bg-chalk" />
              <i className="h-3 w-1.5 rounded-[1px] bg-chalk" />
              <i className="h-3 w-1.5 rounded-[1px] bg-chalk/25" />
            </span>
            3/4
          </div>
        </div>

        <div className="relative mx-auto max-w-[900px] text-center">
          <Link
            href={`/watch/${newest.slug}`}
            className="group inline-flex max-w-full items-center gap-2 rounded-full bg-sheet py-1.5 pl-2 pr-3.5 text-[13px] no-underline shadow-paper ring-1 ring-line transition-shadow hover:ring-line-2"
          >
            <span className="rounded-full bg-red-wash px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-label text-pen">new</span>
            <span className="truncate text-ink-2">{newest.claim}</span>
            <Icon name="arrow" size={13} className="text-muted transition-transform group-hover:translate-x-0.5" />
          </Link>

          <h1 className="head mt-14 text-hero tracking-hero">
            Every <Correct wrong="insane" right="big" /> claim
            <br className="hidden sm:block" /> has a <Circled>catch</Circled>.
          </h1>

          <p className="mx-auto mt-8 max-w-[52ch] text-lede text-ink-2">
            Short videos and free lessons on AI and software. We take the hype at its best, find the catch, and show you the
            receipts.
          </p>

          <div className="mt-9 flex flex-wrap items-center justify-center gap-3">
            <Link className="btn btn-ink" href={`/watch/${newest.slug}`}>
              <Icon name="play" size={14} /> Watch the latest
            </Link>
            <Link className="btn btn-line" href="/learn">
              Start learning <Icon name="arrow" size={16} />
            </Link>
          </div>

          <p className="label mt-10 flex flex-wrap items-center justify-center gap-x-4 gap-y-2">
            <span>{VIDEOS.length} catches</span>
            <span aria-hidden="true">·</span>
            <span>{receipts} sources filed</span>
            <span aria-hidden="true">·</span>
            <span>{LESSONS.length} free lessons</span>
          </p>
        </div>
      </section>

      {/* ================================================================ the linter */}
      <section className="wrap" aria-labelledby="lint-h">
        <div className="mx-auto max-w-[920px]">
          <div className="mb-5 flex items-end justify-between gap-4">
            <h2 id="lint-h" className="label">
              live from the channel · claims, linted
            </h2>
            <span className="pen-note hidden rotate-[-2deg] text-lg sm:inline">hover to pause</span>
          </div>
          <Linter items={lint} />
        </div>
      </section>

      {/* ================================================================ three ways in */}
      <section className="wrap mt-section" aria-labelledby="ways-h">
        <div className="max-w-[640px]">
          <p className="label">the house</p>
          <h2 id="ways-h" className="head mt-4 text-display">
            One question.
            <br />
            Three ways in.
          </h2>
          <p className="mt-5 text-lede text-ink-2">Watch it in a minute. Learn it in ten. Check it yourself with the receipts.</p>
        </div>

        <ul className="mt-12 grid gap-4 lg:grid-cols-3">
          {/* catches */}
          <li>
            <Link href="/watch" className="group flex h-full flex-col overflow-hidden rounded-xl bg-rose p-2 no-underline ring-1 ring-ink/5">
              <span className="relative block h-[230px] overflow-hidden rounded-lg bg-paper/35" aria-hidden="true">
                {latest(3).map((v, k) => (
                  <Image
                    key={v.id}
                    src={thumb(v)}
                    alt=""
                    width={270}
                    height={480}
                    sizes="140px"
                    className={`absolute top-8 w-[112px] rounded-[14px] shadow-lift ring-4 ring-night transition-transform duration-500 ease-spring ${
                      ["left-[14%] -rotate-[10deg] group-hover:-rotate-[14deg]", "left-[36%] z-10 -rotate-[1deg] group-hover:-translate-y-2", "left-[58%] rotate-[9deg] group-hover:rotate-[13deg]"][k]
                    }`}
                  />
                ))}
              </span>
              <span className="flex flex-1 flex-col px-5 pb-5 pt-6 text-paper-ink">
                <span className="flex items-center justify-between">
                  <span className="text-[26px] font-semibold tracking-tight">Catches</span>
                  <span className="font-mono text-[10.5px] uppercase tracking-label opacity-70">{VIDEOS.length} videos</span>
                </span>
                <span className="mt-4 flex flex-col gap-1.5 text-[14.5px] leading-snug opacity-85">
                  <span>+ sixty seconds each</span>
                  <span>+ the claim at its best, then the catch</span>
                  <span>+ the sources on screen</span>
                </span>
                <span className="mt-auto inline-flex items-center gap-1.5 pt-6 text-sm font-semibold">
                  Open <Icon name="arrow" size={14} className="transition-transform group-hover:translate-x-1" />
                </span>
              </span>
            </Link>
          </li>
          {/* lessons */}
          <li>
            <Link href="/learn" className="group flex h-full flex-col overflow-hidden rounded-xl bg-sky p-2 no-underline ring-1 ring-ink/5">
              <span className="relative block h-[230px] overflow-hidden rounded-lg bg-paper/35" aria-hidden="true">
                {LESSONS.slice(0, 3).map((l, k) => (
                  <span
                    key={l.slug}
                    className={`absolute top-7 w-[126px] transition-transform duration-500 ease-spring ${
                      ["left-[8%] -rotate-[8deg] group-hover:-rotate-[12deg]", "left-[33%] z-10 rotate-[1deg] group-hover:-translate-y-2", "left-[58%] rotate-[9deg] group-hover:rotate-[13deg]"][k]
                    }`}
                  >
                    <Cover slug={l.slug} className="w-full drop-shadow-[0_14px_14px_rgb(20_40_80/0.2)]" />
                  </span>
                ))}
              </span>
              <span className="flex flex-1 flex-col px-5 pb-5 pt-6 text-paper-ink">
                <span className="flex items-center justify-between">
                  <span className="text-[26px] font-semibold tracking-tight">Lessons</span>
                  <span className="font-mono text-[10.5px] uppercase tracking-label opacity-70">
                    {MODULES.length} modules · free
                  </span>
                </span>
                <span className="mt-4 flex flex-col gap-1.5 text-[14.5px] leading-snug opacity-85">
                  <span>+ each one starts at a common mistake</span>
                  <span>+ labs you can play with, in the page</span>
                  <span>+ {courseMinutes()} minutes for the whole course</span>
                </span>
                <span className="mt-auto inline-flex items-center gap-1.5 pt-6 text-sm font-semibold">
                  Open <Icon name="arrow" size={14} className="transition-transform group-hover:translate-x-1" />
                </span>
              </span>
            </Link>
          </li>
          {/* receipts */}
          <li>
            <Link
              href={`/watch/${caseFile.slug}#receipts`}
              className="group flex h-full flex-col overflow-hidden rounded-xl bg-butter p-2 no-underline ring-1 ring-ink/5"
            >
              <span className="relative block h-[230px] overflow-hidden rounded-lg bg-paper/35" aria-hidden="true">
                <span className="absolute left-1/2 top-6 block -translate-x-1/2 rotate-[-3deg] transition-transform duration-500 ease-spring group-hover:-translate-y-2 group-hover:rotate-0">
                  <Receipt v={caseFile} no={VIDEOS.length - VIDEOS.indexOf(caseFile)} className="scale-[0.82] origin-top" />
                </span>
              </span>
              <span className="flex flex-1 flex-col px-5 pb-5 pt-6 text-paper-ink">
                <span className="flex items-center justify-between">
                  <span className="text-[26px] font-semibold tracking-tight">Receipts</span>
                  <span className="font-mono text-[10.5px] uppercase tracking-label opacity-70">{receipts} sources</span>
                </span>
                <span className="mt-4 flex flex-col gap-1.5 text-[14.5px] leading-snug opacity-85">
                  <span>+ every number has a source</span>
                  <span>+ numbered, on each video&apos;s page</span>
                  <span>+ check our work instead of trusting it</span>
                </span>
                <span className="mt-auto inline-flex items-center gap-1.5 pt-6 text-sm font-semibold">
                  See an example <Icon name="arrow" size={14} className="transition-transform group-hover:translate-x-1" />
                </span>
              </span>
            </Link>
          </li>
        </ul>
      </section>

      {/* ================================================================ latest */}
      <section className="wrap mt-section" aria-labelledby="latest-h">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="label">watch</p>
            <h2 id="latest-h" className="head mt-4 text-h1">
              The latest catches
            </h2>
          </div>
          <Link className="link inline-flex items-center gap-1.5 text-sm font-semibold" href="/watch">
            All {VIDEOS.length} videos <Icon name="arrow" size={14} />
          </Link>
        </div>
        <ul className="mt-10 grid grid-cols-2 gap-x-5 gap-y-12 md:grid-cols-3 lg:grid-cols-5">
          {latest(5).map((v, k) => (
            <li key={v.id} className={`reveal ${k === 4 ? "hidden lg:block" : ""} ${k === 3 ? "md:hidden lg:block" : ""}`}>
              <VideoCard v={v} priority={k < 2} />
            </li>
          ))}
        </ul>
      </section>

      {/* ================================================================ the method: a case file */}
      <section className="wrap mt-section" aria-labelledby="method-h">
        <div className="grid gap-12 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:items-center">
          <div>
            <p className="label">the method</p>
            <h2 id="method-h" className="head mt-4 text-display">
              How a catch
              <br />
              is made.
            </h2>
            <p className="mt-5 max-w-[44ch] text-lede text-ink-2">
              Every video goes through the same four steps, and the paper trail goes on its page. This is the file for one
              of them.
            </p>
            <Link href={`/watch/${caseFile.slug}`} className="link mt-6 inline-flex items-center gap-1.5 text-sm font-semibold">
              Open this case <Icon name="arrow" size={14} />
            </Link>
          </div>

          {/* the folder */}
          <div className="relative pt-9">
            <span className="absolute left-0 top-0 h-10 w-[42%] rounded-t-lg bg-kraft-2" aria-hidden="true" />
            <span className="absolute left-5 top-2.5 font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-paper-ink/80">
              case file · no. {String(VIDEOS.length - VIDEOS.indexOf(caseFile)).padStart(3, "0")}
            </span>
            <div className="relative rounded-b-xl rounded-tr-xl bg-kraft p-4 shadow-lift sm:p-6">
              <div className="rotate-[0.6deg] rounded-md bg-paper p-6 text-paper-ink shadow-paper sm:p-8">
                <p className="font-mono text-[10.5px] uppercase tracking-label text-[#6b6862]">subject</p>
                <p className="mt-1 text-xl font-semibold leading-snug tracking-tight">{caseFile.claim}</p>
                <ol className="mt-6 flex flex-col">
                  {STEPS.map(([t, b], i) => (
                    <li key={t} className="grid grid-cols-[2rem_1fr_auto] gap-3 border-t border-dashed border-[#d2cec5] py-4">
                      <span className="font-mono text-xs text-[#6b6862]">0{i + 1}</span>
                      <span>
                        <span className="block text-[15px] font-semibold">{t}</span>
                        <span className="mt-1 block text-sm leading-relaxed text-[#3b3a36]">{b}</span>
                      </span>
                      <span className="grid size-6 place-items-center rounded-full bg-[#e6f2eb] text-[#157347]" aria-label="done">
                        <Icon name="check" size={13} />
                      </span>
                    </li>
                  ))}
                </ol>
                <p className="mt-2 flex items-center justify-between border-t border-[#1c1b19] pt-4 font-mono text-[11px] uppercase tracking-wide">
                  <span>{caseFile.sources.length} sources filed</span>
                  <span className="rotate-[-6deg] rounded-[3px] border-2 border-[#c0291d] px-2 py-0.5 font-bold tracking-[0.14em] text-[#c0291d]">
                    caught
                  </span>
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ================================================================ the question */}
      <section className="wrap mt-section text-center" aria-label="The question">
        <p className="mx-auto max-w-[14ch] font-serif text-[clamp(48px,30px+5vw,120px)] font-[380] italic leading-[0.98] tracking-[-0.03em] text-ink">
          So… what&apos;s the <span className="text-pen">catch</span>?
        </p>
        <p className="label mt-8">the question at the turn of every video. ask it everywhere.</p>
      </section>

      {/* ================================================================ house rules */}
      <section className="wrap mt-section" aria-labelledby="rules-h">
        <div className="grid gap-12 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:items-center">
          <div>
            <p className="label">house rules</p>
            <h2 id="rules-h" className="head mt-4 text-display">
              We lint
              <br />
              ourselves too.
            </h2>
            <p className="mt-5 max-w-[44ch] text-lede text-ink-2">
              Every video and lesson has to pass these before it ships. If one of ours fails them, tell us: corrections go
              where you&apos;ll see them.
            </p>
            <Link className="link mt-6 inline-flex items-center gap-1.5 text-sm font-semibold" href="/about#rules">
              The rules, explained <Icon name="arrow" size={14} />
            </Link>
          </div>
          <figure className="code shadow-lift">
            <figcaption className="flex h-10 items-center justify-between border-b border-line bg-sheet-2/60 px-4">
              <span className="label inline-flex items-center gap-2">
                <span className="flex gap-1" aria-hidden="true">
                  <i className="size-2 rounded-full bg-line-2" />
                  <i className="size-2 rounded-full bg-line-2" />
                  <i className="size-2 rounded-full bg-line-2" />
                </span>
                <span className="normal-case tracking-normal">.catchrc.json</span>
              </span>
              <span className="inline-flex items-center gap-1.5 font-mono text-2xs text-green">
                <Icon name="check" size={12} /> 0 problems
              </span>
            </figcaption>
            <pre className="text-[clamp(12px,1.05vw,14px)]!">
              <code>
                <span style={{ color: "var(--sh-sign)" }}>{"{"}</span>
                {"\n  "}
                <span style={{ color: "var(--sh-property)" }}>&quot;rules&quot;</span>
                <span style={{ color: "var(--sh-sign)" }}>: {"{"}</span>
                {RULES.map(({ id: rule, level, short: why }) => (
                  <span key={rule}>
                    {"\n    "}
                    <span style={{ color: "var(--sh-comment)" }}>{`// ${why}`}</span>
                    {"\n    "}
                    <span style={{ color: "var(--sh-property)" }}>&quot;{rule}&quot;</span>
                    <span style={{ color: "var(--sh-sign)" }}>: </span>
                    <span style={{ color: level === "error" ? "var(--sh-keyword)" : "var(--sh-class)" }}>&quot;{level}&quot;</span>
                    <span style={{ color: "var(--sh-sign)" }}>,</span>
                  </span>
                ))}
                {"\n  "}
                <span style={{ color: "var(--sh-sign)" }}>{"}"}</span>
                {"\n"}
                <span style={{ color: "var(--sh-sign)" }}>{"}"}</span>
              </code>
            </pre>
          </figure>
        </div>
      </section>

      <Divider label="questions" className="mt-section" />

      {/* ================================================================ FAQ */}
      <section className="wrap mt-12" aria-labelledby="faq-h">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]">
          <h2 id="faq-h" className="head text-h1">
            Asked, answered.
          </h2>
          <div className="border-t border-line">
            {FAQ.map(([q, a]) => (
              <details key={q} className="group border-b border-line">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-5 text-[17px] font-medium tracking-snug [&::-webkit-details-marker]:hidden">
                  {q}
                  <span className="grid size-7 flex-none place-items-center rounded-full ring-1 ring-line-2 transition-transform duration-300 group-open:rotate-45" aria-hidden="true">
                    <Icon name="plus" size={14} />
                  </span>
                </summary>
                <p className="max-w-[60ch] pb-6 text-ink-2">{a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <JsonLd
        data={graph({
          "@type": "FAQPage",
          mainEntity: FAQ.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })),
        })}
      />
    </>
  );
}
