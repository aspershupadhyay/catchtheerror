import Link from "next/link";
import { Notebooks } from "@/components/home/Artifacts";
import LessonAnatomy from "@/components/home/LessonAnatomy";
import { Icon } from "@/components/Icon";
import JsonLd from "@/components/JsonLd";
import LibraryBoard from "@/components/LibraryBoard";
import { CompoundingCalc } from "@/components/mdx/Calculators";
import { CourseCover } from "@/components/Tiles";
import { COURSES, LESSONS, lessonBySlug } from "@/lib/courses";
import { TERMS } from "@/lib/glossary";
import { LABS } from "@/lib/labs";
import { graph } from "@/lib/seo";

const START = lessonBySlug("url-to-page")!;
const NEWEST = COURSES.find((c) => c.slug === "web")!;

const FAQ = [
  [
    "What is Catch the Error?",
    "A free library for learning how technology works: short courses on AI, the web and software, interactive labs, and a plain-language glossary. We also make short videos on YouTube and Instagram.",
  ],
  ["Is it really free?", "Yes. No account, no paywall, no ads and no trackers. Every lesson and lab is open to anyone."],
  [
    "Do I need to know how to code?",
    "No. The starter lessons assume nothing. A few include optional code you can run, and they explain every line.",
  ],
  [
    "How do I know a lesson is right?",
    "Every number and claim that isn't common knowledge has a source listed at the end of the lesson. If you spot a mistake, tell us: we fix it, update the date and say what changed.",
  ],
  ["Does it save my progress?", "Yes, in your own browser only. Each finished lesson turns its tile solid. Nothing is sent to us, and clearing your browser data clears it."],
  ["Where should I start?", `With "${START.title}". It takes ${START.minutes} minutes and the rest of the library builds on it.`],
] as const;

// the rest of the library: four doors, each with a glimpse of what's behind it
const MORE = [
  {
    n: "01",
    href: "/labs",
    kicker: "tools",
    title: "Labs",
    line: `${LABS.length} ideas you can push around`,
    bg: "bg-night text-chalk",
    visual: (
      <span className="flex h-20 items-end gap-1">
        {[1, 0.95, 0.9, 0.86, 0.81, 0.77, 0.74, 0.7, 0.66, 0.63, 0.6, 0.57, 0.54, 0.51, 0.49, 0.46].map((h, i) => (
          <i key={i} className={`flex-1 rounded-t-[2px] ${h < 0.5 ? "bg-red" : "bg-chalk/70"}`} style={{ height: `${h * 100}%` }} />
        ))}
      </span>
    ),
  },
  {
    n: "02",
    href: "/glossary",
    kicker: "words",
    title: "Glossary",
    line: `${TERMS.length} terms, in plain words`,
    bg: "bg-sticky text-paper-ink",
    visual: (
      <span className="block font-[480] tracking-snug">
        <span className="text-[30px] font-semibold leading-none">token</span> <i className="text-[15px] opacity-60">noun</i>
        <span className="mt-2 block text-[15px] leading-snug opacity-80">A chunk of text from a model&apos;s fixed vocabulary: a word, part of a word, or punctuation.</span>
      </span>
    ),
  },
  {
    n: "03",
    href: "/about#how",
    kicker: "method",
    title: "House rules",
    line: "how every lesson is made",
    bg: "bg-clay text-paper-ink",
    visual: (
      <span className="block rounded-lg bg-paper-ink p-4 font-mono text-[11.5px] leading-[1.8] text-paper/80">
        <span className="block text-paper/45"># LEARN.md</span>
        <span className="block">
          <b className="text-[#ff8a7f]">###</b> one question per lesson
        </span>
        <span className="block">
          <b className="text-[#ff8a7f]">###</b> a source for every number
        </span>
        <span className="block">
          <b className="text-[#ff8a7f]">###</b> fix mistakes in public
        </span>
      </span>
    ),
  },
  {
    n: "04",
    href: "/about#corrections",
    kicker: "honesty",
    title: "Corrections",
    line: "what we got wrong, in public",
    bg: "bg-sheet text-ink ring-1 ring-line",
    visual: (
      <span className="block font-[480] tracking-snug text-[18px] leading-snug">
        <span className="mb-2 block font-mono text-[10px] uppercase tracking-label text-muted">how a fix looks</span>
        <s className="decoration-red decoration-2 opacity-60">Tokens are whole words.</s>
        <span className="mt-1 block -rotate-[1.5deg] font-medium italic text-pen">Often parts of words. Fixed, with a note.</span>
      </span>
    ),
  },
];

export default function Home() {
  return (
    <>
      {/* hero: one line in the middle of a desk covered in pieces of real lessons */}
      <section className="relative isolate overflow-hidden" aria-labelledby="hero-h">
        <div
          className="grid-paper absolute inset-0 -z-10 opacity-70 [mask-image:radial-gradient(ellipse_60%_55%_at_50%_45%,#000_20%,transparent_75%)]"
          aria-hidden="true"
        />
        <div className="relative mx-auto flex min-h-[min(860px,calc(100svh-var(--spacing-header)))] max-w-[1480px] flex-col items-center justify-center px-gutter py-20 text-center">
          {/* the desk, on screens wide enough to keep it clear of the headline: real lesson notebooks, each with its
              question on top. They drift a little; the far ones sit out of focus. */}
          <div className="pointer-events-none absolute inset-0 hidden select-none min-[1400px]:block" aria-hidden="true">
            <Notebooks slugs={["url-to-page", "http-basics"]} className="absolute left-[3%] top-[7%] animate-bob" />
            <Notebooks slugs={["compounding-errors", "read-a-benchmark"]} note="sky" tilt={7} className="absolute right-[3%] top-[6%] animate-bob [animation-delay:-3s]" />
            <Notebooks slugs={["prompt-injection"]} note="rose" tilt={-5} className="absolute bottom-[3%] left-[13%] scale-[0.82] opacity-90 blur-[0.5px] animate-bob [animation-delay:-5s]" />
            <Notebooks slugs={["tokens"]} note="sage" tilt={6} className="absolute bottom-[2%] right-[12%] scale-[0.78] opacity-80 blur-[0.8px] animate-bob [animation-delay:-2s]" />
          </div>

          <Link
            href={START.href}
            className="relative inline-flex items-center gap-2.5 rounded-full bg-sheet py-1 pl-1 pr-3.5 text-[13px] text-ink-2 no-underline shadow-paper ring-1 ring-line transition-shadow hover:shadow-lift"
          >
            <span className="rounded-full bg-red px-2 py-0.5 font-mono text-[10px] uppercase tracking-label text-white">new</span>
            <span>
              <b className="font-semibold text-ink">{NEWEST.title}</b> is open
            </span>
            <Icon name="arrow" size={14} className="text-muted" />
          </Link>

          <h1 id="hero-h" className="head relative mt-9 max-w-[12ch] text-hero">
            Tech, explained until it <span className="font-pixel font-normal tracking-[-0.02em]">clicks</span>
            <span className="ml-[0.06em] inline-block size-[0.36em] animate-click rounded-[0.08em] bg-red align-baseline" aria-hidden="true" />
          </h1>
          <p className="relative mt-7 max-w-[46ch] text-lede text-ink-2">
            Free ten-minute lessons on AI, the web and software. One question each, a lab to poke at, and a source for every fact.
          </p>
          <div className="relative mt-9 flex flex-wrap items-center justify-center gap-x-6 gap-y-3">
            <Link href={START.href} className="btn btn-ink">
              Start learning free <Icon name="arrow" size={16} />
            </Link>
            <Link href="#map" className="inline-flex items-center gap-2 text-[15px] font-medium text-ink-2 no-underline hover:text-ink">
              <Icon name="tiles" size={16} /> See the whole map
            </Link>
          </div>
          <p className="label relative mt-10">
            {COURSES.length} courses · {LESSONS.length} lessons open · {LABS.length} labs · {TERMS.length} terms · no sign-up
          </p>

          {/* on narrower screens the same pieces sit in a row you can swipe */}
          <div
            className="relative -mx-gutter mt-14 flex w-[calc(100%+2*var(--spacing-gutter))] snap-x snap-mandatory items-center gap-4 overflow-x-auto px-gutter pb-6 text-left [scrollbar-width:none] min-[1400px]:hidden"
            aria-hidden="true"
          >
            <Notebooks slugs={["url-to-page", "http-basics"]} className="relative flex-none snap-center" />
            <Notebooks slugs={["compounding-errors", "read-a-benchmark"]} note="sky" tilt={7} className="relative flex-none snap-center" />
            <Notebooks slugs={["prompt-injection"]} note="rose" tilt={-5} className="relative flex-none snap-center" />
            <Notebooks slugs={["tokens"]} note="sage" tilt={6} className="relative flex-none snap-center" />
          </div>
        </div>
      </section>

      {/* pick a path: open courses lead, planned ones follow */}
      <section className="wrap mt-section" aria-labelledby="paths-h">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="label">pick a path</p>
            <h2 id="paths-h" className="head mt-4 text-display">
              Choose where to start.
            </h2>
          </div>
          <Link href="/learn" className="link text-sm text-ink-2">
            All courses →
          </Link>
        </div>
        <ul className="mt-10 grid gap-x-4 gap-y-10 sm:grid-cols-2 lg:grid-cols-6">
          {COURSES.map((c, i) => {
            const live = c.status === "live";
            return (
              <li key={c.slug} className={live ? "lg:col-span-3" : "lg:col-span-2"}>
                <Link href={c.href} className="group flex h-full flex-col no-underline">
                  <CourseCover
                    course={c}
                    n={i + 1}
                    className={`transition-transform duration-500 ease-spring group-hover:-translate-y-1.5 group-hover:-rotate-1 ${live ? "" : "saturate-[0.85]"}`}
                  />
                  <span className="mt-5 flex items-center gap-2">
                    <span
                      className={`inline-flex h-5 items-center rounded-[5px] px-1.5 font-mono text-[10px] uppercase tracking-label ${
                        live ? "bg-green-wash text-green" : "bg-sheet-2 text-muted ring-1 ring-line"
                      }`}
                    >
                      {live ? "open" : "soon"}
                    </span>
                    <span className="font-mono text-2xs text-muted">
                      {c.modules.length} modules · {c.total} lessons{live ? ` · ${c.lessons.length} open` : ""}
                    </span>
                  </span>
                  <span className={`mt-2 block font-semibold leading-tight tracking-snug text-ink ${live ? "text-[24px]" : "text-[19px]"}`}>{c.title}</span>
                  {live ? (
                    <ul className="mt-3 flex flex-col gap-1.5 text-[14.5px] text-ink-2">
                      {c.outcomes.map((o) => (
                        <li key={o} className="flex gap-2.5">
                          <span className="mt-[8px] size-1.5 flex-none rotate-[14deg] rounded-[2px] bg-ink" aria-hidden="true" />
                          {o}
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <span className="mt-1.5 line-clamp-2 block text-sm text-ink-2">{c.tagline}</span>
                  )}
                </Link>
              </li>
            );
          })}
        </ul>
      </section>

      {/* how a lesson works, in four cut-outs */}
      <section className="wrap mt-section" aria-labelledby="how-h">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="label">how a lesson works</p>
            <h2 id="how-h" className="head mt-4 text-display">
              Same four steps. Every lesson.
            </h2>
          </div>
          <Link href={START.href} className="link text-sm text-ink-2">
            See it in lesson one →
          </Link>
        </div>
        <div className="mt-10">
          <LessonAnatomy />
        </div>
      </section>

      {/* a lab, live, right here */}
      <section className="wrap mt-section grid items-center gap-10 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]" aria-labelledby="try-h">
        <div>
          <p className="label">try one now</p>
          <h2 id="try-h" className="head mt-4 text-display">
            95% sounds great. Until step 20.
          </h2>
          <p className="mt-5 max-w-[40ch] text-ink-2">Drag the sliders. Every lab is like this: the idea moves when you do.</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href={lessonBySlug("compounding-errors")!.href} className="btn btn-ink">
              Read the lesson <Icon name="arrow" size={16} />
            </Link>
            <Link href="/labs" className="btn btn-line">
              All {LABS.length} labs
            </Link>
          </div>
        </div>
        <CompoundingCalc />
      </section>

      {/* the map: every course, module and lesson, written or planned */}
      <section id="map" className="mt-section bg-sheet-2/60 py-section" aria-labelledby="map-h">
        <div className="wrap">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="label">the map</p>
              <h2 id="map-h" className="head mt-4 text-display">
                Every lesson, written or planned.
              </h2>
            </div>
            <p className="max-w-[38ch] text-sm text-ink-2">Solid tiles are open. Dashed ones are on the way. Hover one to see what it will answer.</p>
          </div>
          <LibraryBoard start={START.href} className="mt-10" />
        </div>
      </section>

      {/* beyond the courses */}
      <section className="wrap mt-section" aria-labelledby="more-h">
        <p className="label">beyond the courses</p>
        <h2 id="more-h" className="head mt-4 text-display">
          Everything else in the library.
        </h2>
        <ul className="mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {MORE.map((x) => (
            <li key={x.n}>
              <Link href={x.href} className={`group flex aspect-[4/5] flex-col rounded-xl p-6 no-underline sm:aspect-[3/4] ${x.bg}`}>
                <span className="flex items-start justify-between">
                  <span className="font-mono text-2xs uppercase tracking-label opacity-60">{x.kicker}</span>
                  <span className="text-[44px] font-[620] leading-[0.8] tracking-[-0.04em]">{x.n}</span>
                </span>
                <span className="my-auto block py-6" aria-hidden="true">
                  {x.visual}
                </span>
                <span className="flex items-end justify-between gap-3">
                  <span>
                    <span className="block text-[24px] font-[600] leading-tight tracking-snug">{x.title}</span>
                    <span className="mt-1 block text-[13.5px] opacity-70">{x.line}</span>
                  </span>
                  <span className="grid size-9 flex-none place-items-center rounded-full bg-current/10 transition-transform group-hover:translate-x-1">
                    <Icon name="arrow" size={16} />
                  </span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {/* questions */}
      <section className="wrap mt-section grid gap-10 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]" aria-labelledby="faq-h">
        <div>
          <p className="label">questions</p>
          <h2 id="faq-h" className="head mt-4 text-display">
            Before you start.
          </h2>
        </div>
        <div className="border-t border-line">
          {FAQ.map(([q, a]) => (
            <details key={q} className="group border-b border-line">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-5 text-[17px] font-semibold tracking-snug text-ink [&::-webkit-details-marker]:hidden">
                {q}
                <span
                  className="grid size-6 flex-none place-items-center rounded-[22%] text-ink ring-[1.5px] ring-ink transition-[rotate,background-color,color] duration-500 ease-spring group-open:rotate-[14deg] group-open:bg-red group-open:text-white group-open:ring-red"
                  aria-hidden="true"
                >
                  <Icon name="plus" size={14} className="transition-transform duration-500 group-open:rotate-45" />
                </span>
              </summary>
              <p className="max-w-[62ch] pb-6 text-ink-2">{a}</p>
            </details>
          ))}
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
