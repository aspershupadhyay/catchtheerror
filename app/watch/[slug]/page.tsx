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

  return (
    <>
      <article className="video surface-paper" data-hud={v.claim.toLowerCase()}>
        <div className="container video-grid">
          <aside className="video-player">
            <Player id={v.id} title={v.title} poster={thumb(v)} href={watchUrl(v)} />
          </aside>

          <div className="video-text">
            <nav className="crumbs mono" aria-label="Breadcrumb">
              <Link href="/watch">watch</Link> <span aria-hidden="true">/</span> <span aria-current="page">{v.slug}</span>
            </nav>
            <p className="video-meta mono">
              <time dateTime={isoDay(v.published)}>{day(v.published)}</time> · {v.short ? "60-second catch" : "video"} ·{" "}
              {v.sources.length} {v.sources.length === 1 ? "source" : "sources"}
            </p>
            <h1 className="video-title">{v.claim}</h1>
            <p className="video-hook">{linkify(v.hook)}</p>

            {v.context.length ? (
              <section className="video-sec" aria-labelledby="claim-h">
                <h2 id="claim-h" className="video-h mono">
                  <span>01</span> the claim, at its best
                </h2>
                {v.context.map((p, i) => (
                  <Block key={i} text={p} />
                ))}
              </section>
            ) : null}

            {v.catch ? (
              <section className="video-sec" aria-labelledby="catch-h">
                <h2 id="catch-h" className="video-h mono">
                  <span>02</span> the catch
                </h2>
                <div className="video-catch">
                  <Block text={cap(v.catch)} />
                </div>
                {v.after.map((p, i) => (
                  <Block key={i} text={p} />
                ))}
              </section>
            ) : null}

            {v.question ? (
              <div className="video-ask">
                <p className="mono">your call</p>
                <p className="video-ask-q">{v.question}</p>
                <a href={watchUrl(v)} target="_blank" rel="noopener noreferrer" className="link-arrow">
                  Answer in the comments <Icon name="external" size={16} />
                </a>
              </div>
            ) : null}

            {v.sources.length ? (
              <section className="video-sec" id="receipts" aria-labelledby="receipts-h">
                <h2 id="receipts-h" className="video-h mono">
                  <span>03</span> the receipts
                </h2>
                <ol className="receipts">
                  {v.sources.map((s, i) => (
                    <li key={i}>
                      <Icon name="check" size={16} className="receipt-tick" />
                      <span>{linkify(s)}</span>
                    </li>
                  ))}
                </ol>
                {v.credits.map((c, i) => (
                  <p key={i} className="video-credits">
                    {linkify(c)}
                  </p>
                ))}
              </section>
            ) : null}

            {v.tags.length ? (
              <p className="tags mono" aria-label="Topics">
                {v.tags.map((t) => (
                  <span key={t}>#{t}</span>
                ))}
              </p>
            ) : null}

            <p className="video-fix">
              Spotted an error? Say so in the comments on{" "}
              <a href={watchUrl(v)} target="_blank" rel="noopener noreferrer">
                the video
              </a>
              . Corrections are pinned there and noted here. <Link href="/about#corrections">How we correct</Link>.
            </p>

            <nav className="pager" aria-label="More videos">
              {older ? (
                <Link href={`/watch/${older.slug}`} className="pager-link">
                  <span className="mono">
                    <Icon name="prev" size={14} /> older
                  </span>
                  <span>{older.claim}</span>
                </Link>
              ) : (
                <span />
              )}
              {newer ? (
                <Link href={`/watch/${newer.slug}`} className="pager-link pager-next">
                  <span className="mono">
                    newer <Icon name="next" size={14} />
                  </span>
                  <span>{newer.claim}</span>
                </Link>
              ) : null}
            </nav>
          </div>
        </div>
      </article>

      <section className="section surface-paper more" aria-labelledby="more-h">
        <div className="container">
          <div className="more-head">
            <h2 id="more-h" className="more-title">
              More <em>catches</em>
            </h2>
            <Link className="link-arrow" href="/watch">
              All videos <Icon name="arrow" size={16} />
            </Link>
          </div>
          <div className="rail rail-4">
            {more.map((m) => (
              <VideoCard key={m.id} v={m} />
            ))}
          </div>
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
