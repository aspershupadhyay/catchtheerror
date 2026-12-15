import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Icon } from "@/components/Icon";
import JsonLd from "@/components/JsonLd";
import Player from "@/components/Player";
import { Block, linkify } from "@/components/Rich";
import VideoCard from "@/components/VideoCard";
import { cap, clip, day, isoDay, sentence } from "@/lib/format";
import { breadcrumbs, graph } from "@/lib/seo";
import { absolute, SITE } from "@/lib/site";
import { around, thumb, videoBySlug, VIDEOS, watchUrl } from "@/lib/videos";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => VIDEOS.map((v) => ({ slug: v.slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const v = videoBySlug((await params).slug);
  if (!v) return {};
  const description = clip(v.catch ? `${sentence(v.hook, 90)} The catch: ${v.catch}` : v.hook, 158);
  return {
    title: v.claim,
    description,
    alternates: { canonical: `/watch/${v.slug}` },
    keywords: v.tags,
    openGraph: { type: "video.other", title: v.claim, description, url: `/watch/${v.slug}`, videos: [{ url: watchUrl(v) }] },
    twitter: { card: "summary_large_image", title: v.claim, description },
  };
}

export default async function VideoPage({ params }: Props) {
  const v = videoBySlug((await params).slug);
  if (!v) notFound();
  const { newer, older } = around(v.slug);
  const more = VIDEOS.filter((x) => x.id !== v.id && x.catch).slice(0, 4);
  const no = VIDEOS.length - VIDEOS.findIndex((x) => x.id === v.id);
  const n = v.sources.length;
  const cite = n ? (n === 1 ? "[1]" : `[1–${n}]`) : null;
  const sec = "mt-12 first:mt-0";
  const head = "flex items-baseline gap-3 font-serif text-[22px] font-semibold leading-tight tracking-[-0.01em] text-ink";
  const num = "font-mono text-xs font-normal text-muted";
  const body = "mt-4 font-serif text-[18.5px] leading-[1.68] text-ink-2 [&>*+*]:mt-4";

  return (
    <>
      <div className="wrap flex items-center justify-between pt-8 text-sm">
        <Link href="/watch" className="group inline-flex items-center gap-2 text-ink-2 no-underline hover:text-ink">
          <Icon name="prev" size={14} className="transition-transform group-hover:-translate-x-0.5" /> All catches
        </Link>
        <span className="label">catch no. {String(no).padStart(3, "0")}</span>
      </div>

      <article className="wrap mt-6 grid gap-8 lg:grid-cols-[minmax(0,380px)_minmax(0,1fr)] lg:gap-12 xl:gap-16">
        {/* fig. 1: the video, pinned to a board */}
        <aside className="lg:sticky lg:top-[calc(var(--spacing-header)+24px)] lg:self-start">
          <figure className="relative mx-auto max-w-[380px] rotate-[-1deg] rounded-lg bg-sheet-2 p-4 shadow-lift ring-1 ring-line">
            <span className="absolute -top-3 left-1/2 h-6 w-24 -translate-x-1/2 rotate-[2deg] bg-sticky/60 shadow-[0_1px_2px_rgb(0_0_0/0.08)]" aria-hidden="true" />
            <figcaption className="mb-3 flex items-baseline justify-between">
              <span className="label text-ink!">fig. 1</span>
              <span className="font-mono text-2xs text-muted">{v.short ? "60-second catch" : "video"}</span>
            </figcaption>
            <Player id={v.id} title={v.title} poster={thumb(v)} href={watchUrl(v)} />
            {n ? (
              <span
                className="absolute -right-1 bottom-24 rotate-[-12deg] sm:-right-3 rounded-sm border-2 border-green px-2.5 py-1 font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-green opacity-90 mix-blend-multiply dark:mix-blend-normal"
                aria-hidden="true"
              >
                checked · {n} {n === 1 ? "source" : "sources"}
              </span>
            ) : null}
          </figure>
        </aside>

        {/* the note */}
        <div className="min-w-0 rounded-xl bg-sheet px-6 pb-12 pt-10 shadow-paper ring-1 ring-line sm:px-12 sm:pt-14 xl:px-16">
          <header className="mx-auto max-w-[640px] text-center">
            <p className="label">
              <time dateTime={isoDay(v.published)}>{day(v.published)}</time> · {n} {n === 1 ? "source" : "sources"}
            </p>
            <h1 className="mt-5 font-serif text-[clamp(32px,24px+2vw,50px)] font-[420] leading-[1.06] tracking-[-0.022em] text-ink">
              {v.claim}
            </h1>
            <p className="mx-auto mt-5 max-w-[52ch] text-lede text-ink-2">{linkify(v.hook)}</p>
            <p className="mt-8 font-mono text-faint" aria-hidden="true">
              · · ·
            </p>
          </header>

          <div className="mx-auto mt-8 max-w-[640px]">
            {v.context.length ? (
              <section className={sec} aria-labelledby="claim-h">
                <h2 id="claim-h" className={head}>
                  <span className={num}>§1</span> The claim, at its best
                </h2>
                <div className={body}>
                  {v.context.map((p, i) => (
                    <Block key={i} text={p} />
                  ))}
                </div>
              </section>
            ) : null}

            {v.catch ? (
              <section className={`${sec} relative`} aria-labelledby="catch-h">
                <h2 id="catch-h" className={head}>
                  <span className={num}>§2</span> The catch
                  <span className="pen-note ml-auto hidden rotate-[-3deg] text-[17px] font-normal sm:inline">read the fine print ↓</span>
                </h2>
                <div className="mt-4 border-l-2 border-red pl-5">
                  <p className="font-serif text-[21px] leading-[1.5] text-ink">
                    <mark className="hl">{linkify(cap(v.catch))}</mark>
                    {cite ? (
                      <a
                        href="#receipts"
                        className="ml-1.5 inline-block -translate-y-0.5 rounded-[4px] bg-sheet-2 px-1 align-middle font-mono text-[11px] text-ink-2 no-underline ring-1 ring-line hover:ring-ink"
                        aria-label="See the sources"
                      >
                        {cite}
                      </a>
                    ) : null}
                  </p>
                </div>
                {v.after.length ? (
                  <div className={body}>
                    {v.after.map((p, i) => (
                      <Block key={i} text={p} />
                    ))}
                  </div>
                ) : null}
              </section>
            ) : null}

            {v.question ? (
              <aside className="relative mx-auto mt-14 max-w-[440px] rotate-[1.2deg] bg-sticky px-7 pb-7 pt-8 text-paper-ink shadow-[0_1px_1px_rgb(0_0_0/0.06),0_18px_30px_-16px_rgb(80_60_0/0.5)]">
                <span className="absolute -top-2.5 left-1/2 h-5 w-20 -translate-x-1/2 rotate-[-3deg] bg-white/55" aria-hidden="true" />
                <p className="font-mono text-[10.5px] uppercase tracking-label opacity-70">your call</p>
                <p className="mt-2 font-serif text-[24px] italic leading-[1.2]">{v.question}</p>
                <a
                  href={watchUrl(v)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold underline decoration-paper-ink/30 underline-offset-4 hover:decoration-paper-ink"
                >
                  Answer in the comments <Icon name="external" size={14} />
                </a>
              </aside>
            ) : null}

            {n ? (
              <section className="mt-14" id="receipts" aria-labelledby="receipts-h">
                <h2 id="receipts-h" className={head}>
                  <span className={num}>§3</span> The receipts
                </h2>
                <ol className="mt-5 flex flex-col">
                  {v.sources.map((src, i) => (
                    <li key={i} className="grid grid-cols-[2.25rem_1fr_auto] items-baseline gap-2 border-t border-dashed border-line-2 py-3.5 text-[14.5px] leading-relaxed text-ink-2 last:border-b">
                      <span className="font-mono text-xs text-muted">[{i + 1}]</span>
                      <span className="min-w-0 break-words">{linkify(src)}</span>
                      <span className="hidden items-center gap-1 font-mono text-[10.5px] uppercase tracking-wide text-green sm:inline-flex">
                        <Icon name="check" size={12} /> read
                      </span>
                    </li>
                  ))}
                </ol>
                {v.credits.map((c, i) => (
                  <p key={i} className="mt-3 text-sm text-muted">
                    {linkify(c)}
                  </p>
                ))}
              </section>
            ) : null}

            <footer className="mt-12 flex flex-col gap-5 border-t border-line pt-6">
              {v.tags.length ? (
                <p className="flex flex-wrap gap-1.5" aria-label="Topics">
                  {v.tags.map((t) => (
                    <span key={t} className="chip">
                      #{t}
                    </span>
                  ))}
                </p>
              ) : null}
              <p className="text-sm text-muted">
                Spotted an error? Say so in the comments on{" "}
                <a href={watchUrl(v)} target="_blank" rel="noopener noreferrer" className="link text-ink-2">
                  the video
                </a>
                . Corrections are pinned there and noted here.{" "}
                <Link href="/about#corrections" className="link text-ink-2">
                  How we correct
                </Link>
                .
              </p>
            </footer>
          </div>
        </div>
      </article>

      <nav className="wrap mt-6 grid gap-3 sm:grid-cols-2 lg:pl-[calc(380px+3rem+var(--spacing-gutter))] xl:pl-[calc(380px+4rem+var(--spacing-gutter))]" aria-label="More videos">
        {older ? (
          <Link href={`/watch/${older.slug}`} className="group rounded-lg p-5 no-underline ring-1 ring-line transition-colors hover:bg-sheet">
            <span className="label inline-flex items-center gap-1">
              <Icon name="prev" size={12} /> older
            </span>
            <span className="mt-1.5 block font-medium leading-snug">{older.claim}</span>
          </Link>
        ) : (
          <span />
        )}
        {newer ? (
          <Link href={`/watch/${newer.slug}`} className="group rounded-lg p-5 text-right no-underline ring-1 ring-line transition-colors hover:bg-sheet">
            <span className="label inline-flex items-center gap-1">
              newer <Icon name="next" size={12} />
            </span>
            <span className="mt-1.5 block font-medium leading-snug">{newer.claim}</span>
          </Link>
        ) : null}
      </nav>

      <section className="wrap mt-section" aria-labelledby="more-h">
        <div className="flex items-end justify-between gap-4">
          <h2 id="more-h" className="head text-h2">
            More catches
          </h2>
          <Link href="/watch" className="link inline-flex items-center gap-1.5 text-sm font-medium">
            All videos <Icon name="arrow" size={14} />
          </Link>
        </div>
        <div className="mt-8 grid grid-cols-2 gap-x-5 gap-y-10 md:grid-cols-4">
          {more.map((m) => (
            <VideoCard key={m.id} v={m} />
          ))}
        </div>
      </section>

      <JsonLd
        data={graph(
          {
            "@type": "VideoObject",
            "@id": absolute(`/watch/${v.slug}#video`),
            name: v.title,
            description: clip([v.hook, v.catch && `The catch: ${v.catch}`].filter(Boolean).join(" "), 480),
            thumbnailUrl: [absolute(thumb(v)), `https://i.ytimg.com/vi/${v.id}/hqdefault.jpg`],
            uploadDate: v.published,
            url: absolute(`/watch/${v.slug}`),
            embedUrl: `https://www.youtube-nocookie.com/embed/${v.id}`,
            keywords: v.tags.join(", "),
            inLanguage: SITE.locale,
            publisher: { "@id": absolute("/#org") },
            citation: v.sources.slice(0, 20),
          },
          breadcrumbs([
            { name: "Home", path: "/" },
            { name: "Watch", path: "/watch" },
            { name: v.claim, path: `/watch/${v.slug}` },
          ]),
        )}
      />
    </>
  );
}
