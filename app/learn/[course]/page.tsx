import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Cover from "@/components/Cover";
import { Icon } from "@/components/Icon";
import JsonLd from "@/components/JsonLd";
import LessonTile from "@/components/learn/LessonTile";
import { CourseCover, Tile, TileRow, tone } from "@/components/Tiles";
import { COURSES, courseBySlug, written } from "@/lib/courses";
import { breadcrumbs, graph } from "@/lib/seo";
import { absolute, SITE } from "@/lib/site";

type Props = { params: Promise<{ course: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => COURSES.map((c) => ({ course: c.slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const c = courseBySlug((await params).course);
  if (!c) return {};
  return {
    title: `${c.title}: a free course`,
    description: c.description,
    alternates: { canonical: c.href },
    // a course that's still being written has nothing to read yet, so it stays out of search until it does
    robots: c.status === "live" ? undefined : { index: false, follow: true },
    openGraph: { title: c.title, description: c.description, url: c.href },
  };
}

export default async function CoursePage({ params }: Props) {
  const c = courseBySlug((await params).course);
  if (!c) notFound();
  const n = COURSES.indexOf(c) + 1;
  const first = c.lessons[0];
  const live = c.status === "live";

  return (
    <>
      {/* the course's colour field */}
      <section className="tone-field" style={tone(c.tone)}>
        <div className="wrap grid items-center gap-12 pb-16 pt-10 md:pt-14 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,0.75fr)] lg:pb-20">
          <div>
            <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs text-paper-ink/70">
              <Link href="/learn" className="no-underline hover:underline">
                Courses
              </Link>
              <span aria-hidden="true">/</span>
              <span>{c.title}</span>
            </nav>
            <p className="mt-10 inline-flex items-center gap-2 font-mono text-2xs uppercase tracking-label">
              <span className={`size-2 rounded-[2px] ${live ? "rotate-[14deg] bg-red" : "border border-dashed border-current"}`} aria-hidden="true" />
              course {String(n).padStart(2, "0")} · {live ? "open now · free" : "being written"}
            </p>
            <h1 className="head mt-5 text-hero leading-[0.95]">{c.title}</h1>
            <p className="mt-6 max-w-[48ch] text-lede text-paper-ink/80">{c.tagline}</p>
            <div className="mt-9 flex flex-wrap items-center gap-x-6 gap-y-4">
              {first ? (
                <Link href={first.href} className="btn btn-ink bg-paper-ink! text-paper!">
                  Start lesson {first.code} <Icon name="arrow" size={16} />
                </Link>
              ) : (
                <a href={SITE.youtube.subscribe} className="btn btn-ink bg-paper-ink! text-paper!" target="_blank" rel="noopener noreferrer">
                  Get told when it opens <Icon name="external" size={15} />
                </a>
              )}
              <p className="font-mono text-2xs uppercase tracking-label text-paper-ink/75">
                {c.modules.length} modules · {c.lessons.length} of {c.total} lessons written{live ? ` · ${c.minutes} min` : ""}
              </p>
            </div>
          </div>
          <div className="mx-auto w-full max-w-[400px] rotate-[3deg] drop-shadow-[0_30px_30px_rgb(48_36_22/0.22)]">
            <div className="rounded-[22px] bg-paper p-4 shadow-float">
              <CourseCover course={c} n={n} />
            </div>
          </div>
        </div>
      </section>

      {/* who it's for, and the map: the modules before the lessons */}
      <section className="wrap mt-12 grid gap-3 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,2fr)]" aria-labelledby="map-h">
        <div className="rounded-xl bg-sheet p-6 shadow-paper ring-1 ring-line sm:p-7">
          <p className="label">who it&apos;s for</p>
          <p className="mt-3 font-serif text-[21px] leading-snug text-ink">{c.audience}</p>
          <p className="mt-5 border-t border-line pt-4 text-sm text-ink-2">
            Free, no account. Your progress is saved in this browser: each finished lesson turns its tile solid.
          </p>
          <TileRow states={["done", "done", "here", "open", "soon"]} className="mt-3 text-[13px] text-ink" tile="w-[1em]" />
        </div>
        <div className="rounded-xl bg-sheet p-6 shadow-paper ring-1 ring-line sm:p-7">
          <h2 id="map-h" className="label">
            course map
          </h2>
          <ol className="mt-5 grid gap-3 md:grid-cols-3">
            {c.modules.map((m) => (
              <li key={m.n}>
                <a href={`#module-${m.n}`} className="flex h-full flex-col rounded-md bg-desk p-4 no-underline ring-1 ring-line transition-shadow hover:ring-line-2">
                  <span className="font-mono text-2xs text-muted">{String(m.n).padStart(2, "0")}</span>
                  <span className="mt-1 text-[17px] font-semibold leading-tight tracking-snug text-ink">{m.title}</span>
                  <span className="mt-2 text-sm leading-snug text-ink-2">{m.blurb}</span>
                  <span className="mt-auto flex items-center justify-between gap-3 pt-4">
                    <TileRow states={m.entries.map((e) => (e.kind === "lesson" ? "open" : "soon"))} className="text-[11px] text-ink" tile="w-[1em]" />
                    <span className="font-mono text-2xs text-muted">
                      {written(m).length}/{m.entries.length}
                    </span>
                  </span>
                </a>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* the full curriculum */}
      <section className="wrap mt-section" aria-labelledby="curriculum-h">
        <h2 id="curriculum-h" className="head text-h1">
          The full curriculum
        </h2>
        <div className="mt-10 flex flex-col gap-14">
          {c.modules.map((m) => (
            <section key={m.n} id={`module-${m.n}`} aria-labelledby={`module-${m.n}-h`} className="grid gap-6 lg:grid-cols-[minmax(0,0.7fr)_minmax(0,2fr)]">
              <header className="lg:sticky lg:top-[calc(var(--spacing-header)+24px)] lg:self-start">
                <p className="font-mono text-2xs uppercase tracking-label text-muted">module {String(m.n).padStart(2, "0")}</p>
                <h3 id={`module-${m.n}-h`} className="head mt-2 text-h2">
                  {m.title}
                </h3>
                <p className="mt-2 max-w-[36ch] text-ink-2">{m.blurb}</p>
              </header>
              <ol className="grid gap-3 sm:grid-cols-2">
                {m.entries.map((e) =>
                  e.kind === "lesson" ? (
                    <li key={e.lesson.slug}>
                      <Link
                        href={e.lesson.href}
                        className="group flex h-full gap-4 rounded-lg bg-sheet p-4 no-underline shadow-paper ring-1 ring-line transition-shadow hover:shadow-lift"
                      >
                        <Cover slug={e.lesson.slug} className="w-[74px] flex-none -rotate-2 transition-transform duration-500 ease-spring group-hover:rotate-0" />
                        <span className="flex min-w-0 flex-1 flex-col">
                          <span className="flex items-center justify-between gap-2">
                            <span className="font-mono text-2xs text-muted">{e.lesson.code}</span>
                            <LessonTile slug={e.lesson.slug} className="w-3 text-ink" />
                          </span>
                          <span className="mt-1 text-[17px] font-semibold leading-tight tracking-snug text-ink">{e.lesson.title}</span>
                          <span className="mt-1.5 line-clamp-3 text-[13.5px] leading-snug text-ink-2">{e.lesson.description}</span>
                          <span className="mt-auto flex flex-wrap gap-1.5 pt-3">
                            <span className="chip">
                              <Icon name="clock" size={11} /> {e.lesson.minutes} min
                            </span>
                            <span className="chip">{e.lesson.level}</span>
                            <span className="chip bg-green-wash! text-green! shadow-none!">Free</span>
                          </span>
                        </span>
                      </Link>
                    </li>
                  ) : (
                    <li key={e.planned.code} className="flex min-h-[124px] flex-col justify-between rounded-lg border-[1.5px] border-dashed border-line-2 p-4">
                      <span className="flex items-center justify-between gap-2">
                        <span className="font-mono text-2xs text-muted">{e.planned.code}</span>
                        <Tile state="soon" className="w-3 text-muted" />
                      </span>
                      <span className="mt-2 text-[16px] font-medium leading-tight text-ink-2">{e.planned.title}</span>
                      <span className="mt-3 font-mono text-2xs uppercase tracking-label text-muted">being written</span>
                    </li>
                  ),
                )}
              </ol>
            </section>
          ))}
        </div>
      </section>

      {/* the other shelves */}
      <section className="wrap mt-section" aria-labelledby="more-h">
        <h2 id="more-h" className="label">
          more courses
        </h2>
        <ul className="mt-5 grid grid-cols-2 gap-4 md:grid-cols-4">
          {COURSES.filter((x) => x.slug !== c.slug).map((x) => (
            <li key={x.slug}>
              <Link href={x.href} className="group block no-underline">
                <CourseCover course={x} n={COURSES.indexOf(x) + 1} className="transition-transform duration-500 ease-spring group-hover:-translate-y-1.5 group-hover:-rotate-1" />
                <span className="mt-3 block text-[15px] font-semibold leading-tight text-ink">{x.title}</span>
                <span className="font-mono text-2xs uppercase tracking-label text-muted">{x.status === "live" ? `${x.lessons.length} lessons` : "being written"}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <JsonLd
        data={graph(
          {
            "@type": "Course",
            "@id": absolute(`${c.href}#course`),
            name: c.title,
            description: c.description,
            url: absolute(c.href),
            inLanguage: SITE.locale,
            provider: { "@id": absolute("/#org") },
            isAccessibleForFree: true,
            offers: { "@type": "Offer", price: 0, priceCurrency: "USD", category: "Free" },
            hasCourseInstance: { "@type": "CourseInstance", courseMode: "Online", courseWorkload: `PT${Math.max(c.minutes, 1)}M` },
            hasPart: c.lessons.map((l) => ({ "@type": "LearningResource", name: l.title, url: absolute(l.href) })),
          },
          breadcrumbs([
            { name: "Home", path: "/" },
            { name: "Courses", path: "/learn" },
            { name: c.title, path: c.href },
          ]),
        )}
      />
    </>
  );
}
