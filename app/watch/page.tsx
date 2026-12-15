import type { Metadata } from "next";
import Link from "next/link";
import { Phone, Receipt } from "@/components/Desk";
import Divider from "@/components/Divider";
import { Icon } from "@/components/Icon";
import { Circled } from "@/components/Proof";
import JsonLd from "@/components/JsonLd";
import VideoCard from "@/components/VideoCard";
import { cap, day, isoDay, month } from "@/lib/format";
import { breadcrumbs, graph } from "@/lib/seo";
import { absolute, SITE } from "@/lib/site";
import { VIDEOS } from "@/lib/videos";

export const metadata: Metadata = {
  title: "Watch: every claim, caught",
  description: `All ${VIDEOS.length} Catch the Error videos. Sixty seconds each: the claim at its best, the catch, and the sources, with a page of receipts for every one.`,
  alternates: { canonical: "/watch" },
};

export default function Watch() {
  const [first, ...rest] = VIDEOS;
  const months = new Map<string, typeof VIDEOS[number][]>();
  for (const v of rest) {
    const k = month(v.published);
    months.set(k, [...(months.get(k) ?? []), v]);
  }

  return (
    <>
      <section className="wrap pb-14 pt-12 md:pt-20">
        <p className="label inline-flex items-center gap-2">
          <span className="size-1.5 animate-pulse-dot rounded-full bg-red" aria-hidden="true" /> watch · {VIDEOS.length} catches
        </p>
        <div className="mt-8 grid items-end gap-8 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
          <h1 className="head text-display">
            Every claim, <Circled>caught</Circled>.
          </h1>
          <div className="max-w-[46ch] lg:justify-self-end">
            <p className="text-lede text-ink-2">
              Sixty seconds each. The claim at its best, the catch, and the sources on screen. Every video has a page with the full
              receipts.
            </p>
            <a className="link mt-4 inline-flex items-center gap-1.5 text-sm font-semibold" href={SITE.youtube.subscribe} target="_blank" rel="noopener noreferrer">
              Subscribe on YouTube <Icon name="arrow" size={14} />
            </a>
          </div>
        </div>
      </section>

      {/* the latest catch, laid out on the desk */}
      <section className="wrap" aria-labelledby="featured-h">
        <div className="relative grid gap-10 overflow-hidden rounded-xl bg-sheet p-6 shadow-paper ring-1 ring-line sm:p-10 md:grid-cols-[220px_minmax(0,1fr)] lg:grid-cols-[240px_minmax(0,1fr)_250px] lg:gap-12">
          <Link href={`/watch/${first.slug}`} tabIndex={-1} aria-hidden="true" className="mx-auto block w-[200px] rotate-[-3deg] transition-transform duration-500 ease-spring hover:rotate-0 md:w-full">
            <Phone v={first} className="w-full" />
          </Link>
          <div className="flex flex-col justify-center">
            <p className="label">
              latest · <time dateTime={isoDay(first.published)}>{day(first.published)}</time>
            </p>
            <h2 id="featured-h" className="head mt-3 text-[clamp(28px,20px+1.8vw,44px)] leading-[1.05]">
              <Link href={`/watch/${first.slug}`} className="no-underline hover:underline hover:decoration-line-2 hover:underline-offset-4">
                {first.claim}
              </Link>
            </h2>
            <p className="mt-4 text-lede text-ink-2">{first.hook}</p>
            {first.catch ? (
              <p className="mt-6 border-l-2 border-red pl-4 font-serif text-[19px] leading-normal text-ink">
                <span className="pen-note mr-1.5">the catch:</span>
                {cap(first.catch)}
              </p>
            ) : null}
            <div className="mt-8">
              <Link className="btn btn-ink" href={`/watch/${first.slug}`}>
                Watch it, with receipts <Icon name="arrow" size={16} />
              </Link>
            </div>
          </div>
          <div className="hidden items-center justify-center lg:flex">
            <Receipt v={first} no={VIDEOS.length} className="rotate-[3deg]" />
          </div>
        </div>
      </section>

      <Divider label="the archive" className="mt-section" />

      <section className="wrap mt-12 flex flex-col gap-16" aria-label="All videos">
        {[...months.entries()].map(([m, vs]) => (
          <div key={m}>
            <h2 className="flex items-baseline gap-3 border-b border-line pb-3">
              <span className="head text-xl">{m}</span>
              <span className="font-mono text-xs text-muted">{vs.length} {vs.length === 1 ? "catch" : "catches"}</span>
            </h2>
            <ul className="mt-8 grid grid-cols-2 gap-x-5 gap-y-12 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
              {vs.map((v) => (
                <li key={v.id} className="reveal">
                  <VideoCard v={v} />
                </li>
              ))}
            </ul>
          </div>
        ))}
      </section>
      <JsonLd
        data={graph(
          breadcrumbs([
            { name: "Home", path: "/" },
            { name: "Watch", path: "/watch" },
          ]),
          {
            "@type": "CollectionPage",
            name: "Watch",
            url: absolute("/watch"),
            hasPart: VIDEOS.map((v) => ({ "@type": "VideoObject", name: v.claim, url: absolute(`/watch/${v.slug}`) })),
          },
        )}
      />
    </>
  );
}
