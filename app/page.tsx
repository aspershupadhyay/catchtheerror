import Link from "next/link";
import { Icon } from "@/components/Icon";
import JsonLd from "@/components/JsonLd";
import LearnFile from "@/components/LearnFile";
import LibraryBoard from "@/components/LibraryBoard";
import { CompoundingCalc } from "@/components/mdx/Calculators";
import { CourseCover, tone } from "@/components/Tiles";
import { COURSES, LESSONS, lessonBySlug } from "@/lib/courses";
import { TERMS } from "@/lib/glossary";
import { LABS } from "@/lib/labs";
import { graph } from "@/lib/seo";

const START = lessonBySlug("url-to-page")!;

// How a lesson works, one idea per card. The cards stack as you scroll, each on its own colour.
const STEPS = [
  {
    n: "01",
    title: "One question.",
    body: "Every lesson starts with something you've actually wondered: what happens when I press Enter? Why does the AI miscount letters?",
    tone: "sky",
    emblem: "?",
  },
  {
    n: "02",
    title: "The idea, plainly.",
    body: "Short sentences, every term defined or linked, and a diagram when words aren't enough. If most people believe something wrong here, we say so and say why.",
    tone: "butter",
    emblem: "Aa",
  },
  {
    n: "03",
    title: "Then touch it.",
    body: "A lab in the page: drag a slider, paste an address, change a number. The idea moves when you do, so it sticks.",
    tone: "sage",
    emblem: "slider",
  },
  {
    n: "04",
    title: "Check yourself.",
    body: "One question at the end. Miss it and the explanation shows exactly where the thinking slipped. Then a list of sources, so you can check us too.",
    tone: "rose",
    emblem: "✓",
  },
] as const;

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

export default function Home() {
  return (
    <>
      {/* hero: the promise on the left, the whole library on the right */}
      <section className="wrap grid items-center gap-12 pb-20 pt-12 md:pt-20 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:gap-14 lg:pb-28">
        <div>
          <p className="label inline-flex items-center gap-2">
            <span className="size-1.5 animate-pulse-dot rounded-full bg-red" aria-hidden="true" /> a free library for learning tech
          </p>
          <h1 className="head mt-8 text-hero">
            Tech, explained until it clicks
            <span className="ml-[0.06em] inline-block size-[0.36em] animate-click rounded-[0.08em] bg-red align-baseline" aria-hidden="true" />
          </h1>
          <p className="mt-7 max-w-[50ch] text-lede text-ink-2">
            Short courses on AI, the web and software. Every lesson answers one real question in under ten minutes, lets you try the idea with your
            own hands, and shows where every fact came from.
          </p>
          <div className="mt-9 flex flex-wrap items-center gap-3">
            <Link href={START.href} className="btn btn-ink">
              Start with lesson one <Icon name="arrow" size={16} />
            </Link>
            <Link href="/learn" className="btn btn-line">
              Browse courses
            </Link>
          </div>
          <p className="label mt-8">
            {COURSES.length} courses · {LESSONS.length} lessons · {LABS.length} labs · {TERMS.length} terms · no sign-up
          </p>
        </div>
        <LibraryBoard start={START.href} className="lg:rotate-[1deg]" />
      </section>

      {/* pick a path */}
      <section className="wrap" aria-labelledby="paths-h">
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
        <ul className="mt-10 grid grid-cols-2 gap-x-4 gap-y-8 lg:grid-cols-4">
          {COURSES.map((c, i) => (
            <li key={c.slug}>
              <Link href={c.href} className="group block no-underline">
                <CourseCover course={c} n={i + 1} className="transition-transform duration-500 ease-spring group-hover:-translate-y-1.5 group-hover:-rotate-1" />
                <span className="mt-4 flex items-center gap-2">
                  <span
                    className={`inline-flex h-5 items-center rounded-[5px] px-1.5 font-mono text-[10px] uppercase tracking-label ${
                      c.status === "live" ? "bg-green-wash text-green" : "bg-sheet-2 text-muted ring-1 ring-line"
                    }`}
                  >
                    {c.status === "live" ? "open" : "soon"}
                  </span>
                  <span className="font-mono text-2xs text-muted">
                    {c.lessons.length}/{c.total} lessons
                  </span>
                </span>
                <span className="mt-2 block text-[19px] font-semibold leading-tight tracking-snug text-ink">{c.title}</span>
                <span className="mt-1.5 line-clamp-2 block text-sm text-ink-2">{c.tagline}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {/* how a lesson works: one idea per card, stacking as you scroll */}
      <section className="wrap mt-section grid gap-10 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]" aria-labelledby="how-h">
        <div className="lg:sticky lg:top-[calc(var(--spacing-header)+40px)] lg:self-start">
          <p className="label">how a lesson works</p>
          <h2 id="how-h" className="head mt-4 text-display">
            Four steps. The same four, every time.
          </h2>
          <p className="mt-5 max-w-[40ch] text-ink-2">
            Once you know the shape, you stop spending attention on the page and spend it on the idea.
          </p>
          <Link href={START.href} className="btn btn-line mt-8">
            See it in a lesson <Icon name="arrow" size={16} />
          </Link>
        </div>
        <ol className="flex flex-col gap-4">
          {STEPS.map((s, k) => (
            <li
              key={s.n}
              className="tone-field sticky grid min-h-[280px] grid-cols-[minmax(0,1fr)_auto] gap-6 rounded-xl p-7 shadow-lift sm:p-9"
              style={{ ...tone(s.tone), top: `calc(var(--spacing-header) + 40px + ${k * 18}px)` }}
            >
              <div className="flex flex-col">
                <span className="font-mono text-2xs uppercase tracking-label opacity-65">step {s.n}</span>
                <h3 className="head mt-auto pt-10 text-[clamp(30px,22px+2vw,46px)] leading-none">{s.title}</h3>
                <p className="mt-4 max-w-[46ch] text-[15.5px] leading-relaxed opacity-80">{s.body}</p>
              </div>
              <span
                className="grid size-20 place-items-center self-start rounded-[22%] bg-[var(--tone-deep)] font-serif text-[34px] italic text-paper sm:size-24"
                aria-hidden="true"
              >
                {s.emblem === "slider" ? (
                  <svg viewBox="0 0 48 48" className="w-12" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round">
                    <path d="M6 16h36M6 32h36" opacity="0.45" />
                    <circle cx="30" cy="16" r="5.5" fill="currentColor" />
                    <circle cx="15" cy="32" r="5.5" fill="currentColor" />
                  </svg>
                ) : (
                  s.emblem
                )}
              </span>
            </li>
          ))}
        </ol>
      </section>

      {/* a lab, live, right here */}
      <section className="wrap mt-section grid items-center gap-10 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]" aria-labelledby="try-h">
        <div>
          <p className="label">try one now</p>
          <h2 id="try-h" className="head mt-4 text-display">
            95% sounds great. Until step 20.
          </h2>
          <p className="mt-5 max-w-[42ch] text-ink-2">
            An AI agent that gets each step right 95% of the time finishes a 20-step task cleanly about one time in three. Drag the sliders and watch
            it happen. This is a lab from the lesson on why long tasks fail.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href={lessonBySlug("compounding-errors")!.href} className="btn btn-ink">
              Read the lesson <Icon name="arrow" size={16} />
            </Link>
            <Link href="/labs" className="btn btn-line">
              All labs
            </Link>
          </div>
        </div>
        <CompoundingCalc />
      </section>

      {/* how we teach, as a file */}
      <section className="mt-section bg-sheet-2/60 py-section" aria-labelledby="rules-h">
        <div className="wrap grid items-center gap-12 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]">
          <div>
            <p className="label">the house rules</p>
            <h2 id="rules-h" className="head mt-4 text-display">
              Written down, so we can be held to them.
            </h2>
            <p className="mt-5 max-w-[42ch] text-ink-2">
              Every lesson is checked against the same short file before it goes up. If one breaks a rule, that&apos;s a bug, and you can report it.
            </p>
            <Link href="/about#how" className="link mt-6 inline-block text-sm text-ink">
              Read the rules in full →
            </Link>
          </div>
          <LearnFile />
        </div>
      </section>

      {/* the rest of the library */}
      <section className="wrap mt-section grid gap-4 md:grid-cols-2" aria-label="Labs and glossary">
        <Link href="/labs" className="group rounded-xl bg-night p-7 text-chalk no-underline sm:p-9">
          <span className="flex items-center justify-between">
            <span className="font-mono text-2xs uppercase tracking-label text-chalk/60">labs · {LABS.length} tools</span>
            <Icon name="flask" size={22} className="text-chalk/70" />
          </span>
          <span className="head mt-12 block text-[clamp(30px,24px+1.5vw,44px)] leading-none">Ideas you can push around.</span>
          <span className="mt-4 inline-flex items-center gap-1.5 text-sm text-chalk/75">
            Open the labs <Icon name="arrow" size={15} className="transition-transform group-hover:translate-x-1" />
          </span>
        </Link>
        <Link href="/glossary" className="group rounded-xl bg-sticky p-7 text-paper-ink no-underline sm:p-9">
          <span className="flex items-center justify-between">
            <span className="font-mono text-2xs uppercase tracking-label opacity-60">glossary · {TERMS.length} terms</span>
            <Icon name="type" size={22} className="opacity-70" />
          </span>
          <span className="head mt-12 block text-[clamp(30px,24px+1.5vw,44px)] leading-none">The words, without the fog.</span>
          <span className="mt-4 inline-flex items-center gap-1.5 text-sm opacity-75">
            Look something up <Icon name="arrow" size={15} className="transition-transform group-hover:translate-x-1" />
          </span>
        </Link>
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
