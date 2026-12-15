import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Icon } from "@/components/Icon";
import JsonLd from "@/components/JsonLd";
import VideoCard from "@/components/VideoCard";
import { cap, day, isoDay, month } from "@/lib/format";
import { breadcrumbs, graph } from "@/lib/seo";
import { absolute, SITE } from "@/lib/site";
import { thumb, VIDEOS } from "@/lib/videos";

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
      <section className="page-head surface-paper" data-hud="watch">
        <div className="container">
          <p className="eyebrow mono">watch / {VIDEOS.length} catches</p>
          <h1 className="page-title">
            Every claim,
            <br />
            <em>caught.</em>
          </h1>
          <p className="page-lede">
            Sixty seconds each. We show the claim at its best, find the catch, and put the sources on screen. Every video
            has a page with the full receipts.
          </p>
          <a className="link-arrow" href={SITE.youtube.subscribe} target="_blank" rel="noopener noreferrer">
            Subscribe on YouTube <Icon name="arrow" size={16} />
          </a>
        </div>
      </section>

      <section className="surface-ink featured" data-surface="dark" data-hud="latest" aria-labelledby="featured-h">
        <div className="container featured-grid">
          <Link href={`/watch/${first.slug}`} className="featured-media" aria-hidden="true" tabIndex={-1}>
            <Image src={thumb(first)} alt="" width={540} height={960} priority sizes="(max-width: 900px) 60vw, 380px" />
            <span className="player-play">
              <Icon name="play" size={28} />
            </span>
          </Link>
          <div className="featured-text">
            <p className="eyebrow mono">
              latest · <time dateTime={isoDay(first.published)}>{day(first.published)}</time>
            </p>
            <h2 id="featured-h" className="featured-title">
              <Link href={`/watch/${first.slug}`}>{first.claim}</Link>
            </h2>
            <p className="featured-hook">{first.hook}</p>
            {first.catch ? (
              <div className="featured-catch">
                <p className="mono">the catch</p>
                <p>{cap(first.catch)}</p>
              </div>
            ) : null}
            <Link className="btn btn-accent" href={`/watch/${first.slug}`}>
              Watch it, with receipts <Icon name="arrow" size={18} />
            </Link>
          </div>
        </div>
      </section>

      <section className="section surface-paper archive" aria-label="All videos">
        <div className="container">
          {[...months.entries()].map(([m, vs]) => (
            <div key={m} className="archive-month">
              <h2 className="archive-h mono">
                {m} <span>{vs.length}</span>
              </h2>
              <ul className="archive-grid">
                {vs.map((v) => (
                  <li key={v.id} className="reveal">
                    <VideoCard v={v} />
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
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
