import type { Metadata } from "next";
import Link from "next/link";
import Cover from "@/components/Cover";
import { Icon } from "@/components/Icon";
import JsonLd from "@/components/JsonLd";
import LessonTile from "@/components/learn/LessonTile";
import { CourseCover, tone } from "@/components/Tiles";
import { COURSES, LESSONS, lessonBySlug } from "@/lib/courses";
import { TERMS } from "@/lib/glossary";
import { LABS } from "@/lib/labs";
import { breadcrumbs, graph } from "@/lib/seo";
import { absolute } from "@/lib/site";

export const metadata: Metadata = {
  title: "Courses: learn how technology works, free",
  description:
    "Free courses on AI, the web, Git and security. Short lessons that each answer one question, with interactive labs and a source for every number.",
  alternates: { canonical: "/learn" },
};

// A first path through the library for someone who doesn't know where to start: the web first, then AI on top of it.
const PATH = ["url-to-page", "http-basics", "tokens", "read-a-benchmark", "compounding-errors", "prompt-injection"];

export default function Learn() {
  const path = PATH.map(lessonBySlug).filter((l) => l !== undefined);
  return (
    <>
      <section className="wrap pb-14 pt-12 md:pt-20">
        <p className="label inline-flex items-center gap-2">
          <span className="size-2 rotate-[14deg] rounded-[2px] bg-red" aria-hidden="true" /> the library · free, no sign-up
        </p>
        <h1 className="head mt-8 max-w-[14ch] text-hero">Pick a shelf. Start anywhere.</h1>
        <div className="mt-8 flex flex-wrap items-end justify-between gap-6">
          <p className="max-w-[52ch] text-lede text-ink-2">
            Every course is a set of short lessons, and every lesson answers one question in under ten minutes. Each one ends with something you
            can try and a list of where the facts came from.
          </p>
          <p className="label">
            {COURSES.length} courses · {LESSONS.length} lessons · {LABS.length} labs · {TERMS.length} terms
          </p>
        </div>
      </section>

      {/* the shelves */}
      <section className="wrap" aria-label="Courses">
        <ul className="grid gap-4 md:grid-cols-2">
          {COURSES.filter((c) => c.status === "live").map((c) => {
            const i = COURSES.indexOf(c);
            return (
              <li key={c.slug}>
                <Link
                  href={c.href}
                  className="group grid h-full gap-6 rounded-xl bg-sheet p-5 no-underline shadow-paper ring-1 ring-line transition-shadow hover:shadow-lift sm:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] sm:p-6"
                >
                  <CourseCover course={c} n={i + 1} className="transition-transform duration-500 ease-spring group-hover:-translate-y-1 group-hover:-rotate-1" />
                  <span className="flex min-w-0 flex-col">
                    <span className="flex items-center gap-2">
                      <span
                        className="inline-flex h-6 items-center rounded-[6px] bg-green-wash px-2 font-mono text-2xs uppercase tracking-label text-green"
                      >
                        open
                      </span>
                      <span className="font-mono text-2xs text-muted">
                        {c.lessons.length} of {c.total} lessons open · {c.minutes} min
                      </span>
                    </span>
                    <span className="mt-3 text-[26px] font-[560] leading-[1.05] tracking-tight text-ink">{c.title}</span>
                    <span className="mt-2 text-[14.5px] leading-snug text-ink-2">{c.tagline}</span>
                    <span className="mt-4 flex flex-col gap-1.5 text-[13.5px] text-ink-2">
                      {c.modules.map((m) => (
                        <span key={m.n} className="flex gap-2.5">
                          <span className="font-mono text-faint" aria-hidden="true">
                            +
                          </span>
                          {m.title}
                        </span>
                      ))}
                    </span>
                    <span className="mt-auto inline-flex items-center gap-1.5 pt-5 text-sm font-semibold text-ink">
                      Open the course
                      <Icon name="arrow" size={15} className="transition-transform group-hover:translate-x-1" />
                    </span>
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </section>

      {/* the planned shelves: smaller, with their route */}
      <section className="wrap mt-16" aria-labelledby="soon-h">
        <div className="flex flex-wrap items-baseline justify-between gap-3">
          <h2 id="soon-h" className="text-[22px] font-semibold tracking-snug text-ink">
            Being written
          </h2>
          <p className="text-sm text-muted">Every planned lesson already has its question. Open a course to see the route.</p>
        </div>
        <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {COURSES.filter((c) => c.status !== "live").map((c) => (
            <li key={c.slug}>
              <Link href={c.href} className="group flex h-full flex-col no-underline">
                <CourseCover course={c} n={COURSES.indexOf(c) + 1} className="transition-transform duration-500 ease-spring group-hover:-translate-y-1 group-hover:-rotate-1" />
                <span className="mt-4 font-mono text-2xs text-muted">
                  soon · {c.modules.length} modules · {c.total} lessons
                </span>
                <span className="mt-1.5 text-[19px] font-semibold leading-tight tracking-snug text-ink">{c.title}</span>
                <span className="mt-1.5 text-sm text-ink-2">{c.tagline}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {/* a first path */}
      <section className="wrap mt-section" aria-labelledby="path-h">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,2fr)]">
          <div>
            <p className="label">not sure where to begin?</p>
            <h2 id="path-h" className="head mt-4 text-h1">
              Start here.
            </h2>
            <p className="mt-4 max-w-[38ch] text-ink-2">
              Six lessons, about {path.reduce((s, l) => s + l.minutes, 0)} minutes in all. How the web moves a page to your screen, then how AI reads,
              gets measured, and gets tricked. Each lesson leans on the one before it.
            </p>
          </div>
          <ol className="relative grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {path.map((l, k) => (
              <li key={l.slug}>
                <Link
                  href={l.href}
                  className="tone-field group flex h-full min-h-[200px] flex-col rounded-lg p-4 no-underline transition-transform duration-300 hover:-translate-y-0.5"
                  style={tone(l.course.tone)}
                >
                    <span className="flex items-center justify-between">
                      <span className="font-mono text-[28px] font-semibold leading-none tracking-tight">{String(k + 1).padStart(2, "0")}</span>
                      <LessonTile slug={l.slug} className="w-3.5 text-paper-ink" />
                    </span>
                    <span className="mt-6 font-mono text-2xs uppercase tracking-label opacity-70">{l.course.short}</span>
                    <span className="mt-1 text-[17px] font-semibold leading-tight tracking-snug">{l.title}</span>
                    <span className="mt-auto pt-4 font-mono text-2xs opacity-70">{l.minutes} min</span>
                </Link>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* everything else in the library */}
      <section className="wrap mt-section" aria-labelledby="else-h">
        <h2 id="else-h" className="label">
          also in the library
        </h2>
        <div className="mt-5 grid gap-4 md:grid-cols-2">
          <Link href="/labs" className="group rounded-xl bg-night p-7 text-chalk no-underline sm:p-9">
            <span className="flex items-center justify-between">
              <span className="font-mono text-2xs uppercase tracking-label text-chalk/60">{LABS.length} tools</span>
              <Icon name="flask" size={22} className="text-chalk/70" />
            </span>
            <span className="head mt-10 block text-[40px] leading-none">Labs</span>
            <span className="mt-3 block max-w-[40ch] text-chalk/75">Small tools you can poke at: drag a slider, paste an address, and watch the idea move.</span>
            <span className="mt-6 flex flex-wrap gap-2">
              {LABS.map((l) => (
                <span key={l.slug} className="inline-flex h-7 items-center rounded-full bg-chalk/10 px-3 text-xs text-chalk/90">
                  {l.title}
                </span>
              ))}
            </span>
          </Link>
          <Link href="/glossary" className="group rounded-xl bg-sticky p-7 text-paper-ink no-underline sm:p-9">
            <span className="flex items-center justify-between">
              <span className="font-mono text-2xs uppercase tracking-label opacity-60">{TERMS.length} terms</span>
              <Icon name="type" size={22} className="opacity-70" />
            </span>
            <span className="head mt-10 block text-[40px] leading-none">Glossary</span>
            <span className="mt-3 block max-w-[40ch] opacity-80">The words that get thrown around, each in one plain sentence, with a link to the lesson that explains it.</span>
            <span className="mt-6 flex flex-wrap gap-2">
              {TERMS.slice(0, 8).map((t) => (
                <span key={t.id} className="inline-flex h-7 items-center rounded-full bg-black/[0.07] px-3 text-xs">
                  {t.term}
                </span>
              ))}
              <span className="inline-flex h-7 items-center px-1 text-xs opacity-70">+{TERMS.length - 8} more</span>
            </span>
          </Link>
        </div>
        <div className="mt-4 flex items-center gap-5 overflow-hidden rounded-xl bg-sheet p-5 shadow-paper ring-1 ring-line sm:p-6">
          <Cover slug="url-to-page" className="hidden w-[64px] flex-none -rotate-3 sm:block" />
          <p className="text-ink-2">
            <strong className="text-ink">The library grows one lesson at a time.</strong> Courses marked &ldquo;soon&rdquo; show their plan, so you can
            see what&apos;s coming. Spot a mistake in a lesson?{" "}
            <Link href="/about#corrections" className="link">
              Tell us
            </Link>
            .
          </p>
        </div>
      </section>

      <JsonLd
        data={graph(
          {
            "@type": "ItemList",
            name: "Courses",
            itemListElement: COURSES.filter((c) => c.status === "live").map((c, i) => ({
              "@type": "ListItem",
              position: i + 1,
              url: absolute(c.href),
              name: c.title,
            })),
          },
          breadcrumbs([
            { name: "Home", path: "/" },
            { name: "Courses", path: "/learn" },
          ]),
        )}
      />
    </>
  );
}
