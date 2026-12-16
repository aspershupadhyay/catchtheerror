import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Cover from "@/components/Cover";
import { Icon } from "@/components/Icon";
import JsonLd from "@/components/JsonLd";
import LabTool from "@/components/LabTool";
import { tone } from "@/components/Tiles";
import { lessonBySlug } from "@/lib/courses";
import { labBySlug, LABS } from "@/lib/labs";
import { breadcrumbs, graph } from "@/lib/seo";
import { absolute } from "@/lib/site";

type Props = { params: Promise<{ lab: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => LABS.map((l) => ({ lab: l.slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const l = labBySlug((await params).lab);
  if (!l) return {};
  return {
    title: `${l.title}: an interactive lab`,
    description: l.description,
    alternates: { canonical: `/labs/${l.slug}` },
    openGraph: { title: l.title, description: l.description, url: `/labs/${l.slug}` },
  };
}

export default async function LabPage({ params }: Props) {
  const l = labBySlug((await params).lab);
  if (!l) notFound();
  const lesson = lessonBySlug(l.lesson);
  const others = LABS.filter((x) => x.slug !== l.slug);

  return (
    <>
      <section className="tone-field" style={tone(l.tone)}>
        <div className="wrap pb-14 pt-10 md:pt-14">
          <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs text-paper-ink/70">
            <Link href="/labs" className="no-underline hover:underline">
              Labs
            </Link>
            <span aria-hidden="true">/</span>
            <span>{l.title}</span>
          </nav>
          <p className="mt-10 font-mono text-2xs uppercase tracking-label opacity-70">lab · {l.area}</p>
          <h1 className="head mt-4 text-h1">{l.title}</h1>
          <p className="mt-4 max-w-[30ch] font-[480] tracking-snug text-[clamp(22px,19px+0.9vw,30px)] leading-snug">&ldquo;{l.ask}&rdquo;</p>
        </div>
      </section>

      <section className="wrap -mt-6 grid gap-10 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <div className="min-w-0">
          <LabTool slug={l.slug} />
          <p className="mt-4 text-sm text-ink-2">{l.description}</p>
        </div>
        <aside className="flex flex-col gap-4 pt-6 lg:pt-12">
          <div className="rounded-lg bg-sheet p-6 shadow-paper ring-1 ring-line">
            <h2 className="label">how it works</h2>
            <ul className="mt-3 flex flex-col gap-3 text-[14.5px] leading-relaxed text-ink-2">
              {l.how.map((h) => (
                <li key={h} className="flex gap-2.5">
                  <span className="mt-0.5 font-mono text-faint" aria-hidden="true">
                    +
                  </span>
                  {h}
                </li>
              ))}
            </ul>
          </div>
          {lesson ? (
            <Link href={lesson.href} className="group flex items-center gap-4 rounded-lg bg-sheet p-4 no-underline shadow-paper ring-1 ring-line hover:shadow-lift">
              <Cover slug={lesson.slug} className="w-[64px] flex-none -rotate-2" />
              <span className="min-w-0 flex-1">
                <span className="label block">the lesson behind it</span>
                <span className="mt-1 block font-semibold leading-snug text-ink">{lesson.title}</span>
                <span className="mt-0.5 block font-mono text-2xs text-muted">{lesson.minutes} min · free</span>
              </span>
              <Icon name="arrow" size={16} className="text-muted transition-transform group-hover:translate-x-1" />
            </Link>
          ) : null}
        </aside>
      </section>

      <section className="wrap mt-section" aria-labelledby="other-h">
        <h2 id="other-h" className="label">
          other labs
        </h2>
        <ul className="mt-5 grid gap-3 sm:grid-cols-3">
          {others.map((o) => (
            <li key={o.slug}>
              <Link href={`/labs/${o.slug}`} className="tone-field flex h-full flex-col rounded-lg p-5 no-underline" style={tone(o.tone)}>
                <span className="font-mono text-2xs uppercase tracking-label opacity-70">{o.area}</span>
                <span className="mt-6 text-lg font-semibold leading-tight">{o.title}</span>
                <span className="mt-1 text-sm opacity-80">{o.ask}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <JsonLd
        data={graph(
          {
            "@type": "WebApplication",
            name: l.title,
            description: l.description,
            url: absolute(`/labs/${l.slug}`),
            applicationCategory: "EducationalApplication",
            operatingSystem: "Any (runs in the browser)",
            isAccessibleForFree: true,
            offers: { "@type": "Offer", price: 0, priceCurrency: "USD" },
            publisher: { "@id": absolute("/#org") },
          },
          breadcrumbs([
            { name: "Home", path: "/" },
            { name: "Labs", path: "/labs" },
            { name: l.title, path: `/labs/${l.slug}` },
          ]),
        )}
      />
    </>
  );
}
