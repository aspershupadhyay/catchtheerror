import type { Metadata } from "next";
import Link from "next/link";
import Cover from "@/components/Cover";
import Divider from "@/components/Divider";
import { Icon } from "@/components/Icon";
import JsonLd from "@/components/JsonLd";
import { Correct } from "@/components/Proof";
import { courseMinutes, LESSONS, lessonsIn, MODULES } from "@/lib/lessons";
import { breadcrumbs, graph } from "@/lib/seo";
import { absolute, SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Learn AI from its errors: a free course",
  description:
    "A free course on AI that starts at the mistake. Tokens, benchmarks, AI agents and prompt injection, each lesson built around the thing most people get wrong.",
  alternates: { canonical: "/learn" },
};

const HOW = [
  ["Start at the mistake", "Each lesson opens on the belief most people hold, struck through, and why it's so easy to hold."],
  ["Touch the idea", "Calculators and code you can run in the page. You feel the number before you memorise it."],
  ["Check yourself", "One question at the end. Get it wrong and the explanation tells you exactly where it slipped."],
];

export default function Learn() {
  return (
    <>
      {/* the course, as a shelf of notebooks */}
      <section className="wrap grid items-center gap-12 pb-16 pt-12 md:pt-20 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] lg:gap-8 lg:pb-24">
        <div>
          <p className="label inline-flex items-center gap-2">
            <span className="size-1.5 rounded-full bg-green" aria-hidden="true" /> the course · always free
          </p>
          <h1 className="head mt-9 text-display">
            Learn AI from
            <br />
            its <Correct wrong="hype" right="errors" />.
          </h1>
          <p className="mt-6 max-w-[50ch] text-lede text-ink-2">
            The fastest way to understand a technology is to understand how it fails. Each lesson takes one mistake almost
            everyone makes, shows why it happens, and leaves you with the fix.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-4">
            <Link href={`/learn/${LESSONS[0].slug}`} className="btn btn-ink">
              Start with lesson {LESSONS[0].code} <Icon name="arrow" size={16} />
            </Link>
            <p className="label">
              {MODULES.length} modules · {LESSONS.length} lessons · {courseMinutes()} min · no sign-up
            </p>
          </div>
        </div>
        <div className="relative mx-auto h-[300px] w-full max-w-[520px] sm:h-[380px]" aria-hidden="true">
          {LESSONS.map((l, k) => {
            const spots = [
              "left-[0%] top-[16%] -rotate-[8deg] z-10",
              "left-[21%] top-[3%] -rotate-[2deg] z-20",
              "left-[43%] top-[9%] rotate-[4deg] z-30",
              "left-[64%] top-[21%] rotate-[10deg] z-40",
            ];
            return (
              <Link
                key={l.slug}
                href={`/learn/${l.slug}`}
                tabIndex={-1}
                className={`absolute w-[36%] transition-transform duration-500 ease-spring hover:-translate-y-3 hover:rotate-0 ${spots[k % spots.length]}`}
              >
                <Cover slug={l.slug} className="w-full drop-shadow-[0_24px_24px_rgb(48_36_22/0.2)]" />
              </Link>
            );
          })}
          <p className="pen-note absolute -bottom-2 right-[4%] rotate-[-4deg] text-xl">four notebooks, one habit →</p>
        </div>
      </section>

      {/* course structure: the map before the territory */}
      <section className="wrap" aria-labelledby="structure-h">
        <div className="rounded-xl bg-sheet p-6 shadow-paper ring-1 ring-line sm:p-8">
          <div className="flex flex-wrap items-baseline justify-between gap-3">
            <h2 id="structure-h" className="label">
              course structure
            </h2>
            <p className="font-mono text-2xs text-muted">
              {LESSONS.length} lessons · {courseMinutes()} min total
            </p>
          </div>
          <ol className="mt-5 grid gap-3 md:grid-cols-3">
            {MODULES.map((m, k) => (
              <li key={m.n}>
                <a
                  href={`#module-${m.n}`}
                  className="group flex h-full flex-col rounded-md p-5 no-underline ring-1 ring-ink/5 transition-[translate] duration-300 ease-out hover:-translate-y-0.5"
                  style={{ background: ["var(--color-sky)", "var(--color-butter)", "var(--color-sage)", "var(--color-rose)"][k % 4] }}
                >
                  <span className="flex items-center justify-between font-mono text-xs text-paper-ink/70">
                    <span>module {String(m.n).padStart(2, "0")}</span>
                    <Icon name="arrow" size={14} className="rotate-90 transition-transform group-hover:translate-y-0.5" />
                  </span>
                  <span className="mt-8 text-xl font-semibold leading-tight tracking-tight text-paper-ink">{m.title}</span>
                  <span className="mt-1.5 text-sm leading-snug text-paper-ink/75">{m.blurb}</span>
                  <span className="mt-auto pt-5 font-mono text-[10.5px] uppercase tracking-label text-paper-ink/70">
                    {m.slugs.length} {m.slugs.length === 1 ? "lesson" : "lessons"}
                  </span>
                </a>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <Divider label="full curriculum" className="mt-section" />

      <div className="wrap mt-14 flex flex-col gap-20">
        {MODULES.map((m) => {
          const ls = lessonsIn(m);
          return (
            <section key={m.n} id={`module-${m.n}`} aria-labelledby={`m${m.n}-h`} className="grid gap-8 lg:grid-cols-[300px_minmax(0,1fr)] lg:gap-12">
              <header className="lg:sticky lg:top-[calc(var(--spacing-header)+32px)] lg:self-start">
                <p className="font-mono text-[56px] font-light leading-none tracking-tighter text-faint">{String(m.n).padStart(2, "0")}</p>
                <h2 id={`m${m.n}-h`} className="head mt-4 text-h2">
                  {m.title}
                </h2>
                <p className="mt-2.5 max-w-[36ch] text-ink-2">{m.blurb}</p>
                <p className="mt-4 flex gap-1.5">
                  <span className="chip">
                    <Icon name="clock" size={12} /> {ls.reduce((s, x) => s + x.minutes, 0)} min
                  </span>
                  <span className="chip bg-green-wash! text-green! shadow-none!">Free</span>
                </p>
              </header>
              <ol className="flex flex-col gap-4">
                {ls.map((l) => (
                  <li key={l.slug}>
                    <Link
                      href={`/learn/${l.slug}`}
                      className="group grid overflow-hidden rounded-lg bg-sheet no-underline shadow-paper ring-1 ring-line transition-shadow duration-300 hover:shadow-lift sm:grid-cols-[minmax(0,1fr)_180px]"
                    >
                      <span className="flex flex-col p-6 sm:p-7">
                        <span className="flex items-center justify-between">
                          <span className="font-mono text-xs text-muted">lesson {l.code}</span>
                          <span className="flex gap-1.5">
                            <span className="chip">
                              <Icon name="clock" size={12} /> {l.minutes} min
                            </span>
                            <span className="chip hidden sm:inline-flex">{l.level}</span>
                          </span>
                        </span>
                        <span className="mt-5 text-[23px] font-[560] leading-[1.15] tracking-tight text-ink decoration-line-2 underline-offset-4 group-hover:underline">
                          {l.title}
                        </span>
                        <span className="mt-2 text-[14.5px] leading-relaxed text-ink-2">{l.description}</span>
                        <span className="mt-5 border-t border-dashed border-line-2 pt-4">
                          <span className="label text-pen!">the common error</span>
                          <span className="mt-1.5 block font-serif text-[17px] leading-snug text-muted">
                            <s className="decoration-red/70 decoration-[1.5px]">{l.mistake}</s>
                          </span>
                        </span>
                        <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-ink">
                          Open lesson <Icon name="arrow" size={14} className="transition-transform group-hover:translate-x-1" />
                        </span>
                      </span>
                      <span className="relative hidden items-center justify-center overflow-hidden bg-sheet-2 sm:flex">
                        <span className="grid-paper absolute inset-0 opacity-60" />
                        <Cover
                          slug={l.slug}
                          className="relative w-[132px] rotate-[4deg] drop-shadow-[0_16px_18px_rgb(48_36_22/0.2)] transition-transform duration-500 ease-spring group-hover:-translate-y-1.5 group-hover:rotate-0"
                        />
                      </span>
                    </Link>
                  </li>
                ))}
              </ol>
            </section>
          );
        })}
      </div>

      <section className="wrap mt-section" aria-labelledby="how-h">
        <div className="grid gap-10 border-t border-line pt-12 lg:grid-cols-[300px_minmax(0,1fr)] lg:gap-12">
          <h2 id="how-h" className="head text-h2">
            How a lesson works
          </h2>
          <ol className="grid gap-8 sm:grid-cols-3">
            {HOW.map(([t, b], i) => (
              <li key={t}>
                <span className="font-mono text-xs text-pen">0{i + 1}</span>
                <h3 className="mt-2 text-lg font-semibold tracking-tight">{t}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-ink-2">{b}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <JsonLd
        data={graph(
          breadcrumbs([
            { name: "Home", path: "/" },
            { name: "Learn", path: "/learn" },
          ]),
          {
            "@type": "Course",
            "@id": absolute("/learn#course"),
            name: `${SITE.name}: learn AI from its errors`,
            description: metadata.description,
            url: absolute("/learn"),
            provider: { "@id": absolute("/#org") },
            isAccessibleForFree: true,
            inLanguage: SITE.locale,
            hasCourseInstance: { "@type": "CourseInstance", courseMode: "online", courseWorkload: `PT${courseMinutes()}M` },
            offers: { "@type": "Offer", price: 0, priceCurrency: "USD", category: "Free" },
            syllabusSections: MODULES.map((m) => ({ "@type": "Syllabus", name: m.title, description: m.blurb })),
          },
          {
            "@type": "ItemList",
            name: `${SITE.name} lessons`,
            itemListElement: LESSONS.map((l, i) => ({ "@type": "ListItem", position: i + 1, url: absolute(`/learn/${l.slug}`), name: l.title })),
          },
        )}
      />
    </>
  );
}
