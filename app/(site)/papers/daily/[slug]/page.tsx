import type { Metadata } from "next";
import { notFound } from "next/navigation";
import JsonLd from "@/components/JsonLd";
import Once from "@/components/Once";
import Link from "@/components/SmartLink";
import copy from "@/content/words.json";
import { paint, said } from "@/lib/drawings/paint";
import { explained, explainedBySlug, explainedHref, folderHref, originalHref, pdfHref, type Block, type Explained } from "@/lib/explained";
import { day, isoDay } from "@/lib/format";
import { keep } from "@/lib/once";
import { readHref } from "@/lib/papers";
import { breadcrumbs, graph } from "@/lib/seo";
import { absolute, SITE } from "@/lib/site";

const words = copy.papers;

type Params = { params: Promise<{ slug: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => explained().map((p) => ({ slug: p.slug }));

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const p = explainedBySlug((await params).slug);
  return p ? { title: `${p.title}, explained`, description: `${p.line} ${p.paper.title}, in plain words.`, alternates: { canonical: explainedHref(p) } } : {};
}

function Piece({ paper, block }: { paper: Explained; block: Block }) {
  if ("h" in block) return <h2>{block.h}</h2>;
  if ("sum" in block) return <p className="psum">{block.sum}</p>;
  if ("p" in block) return <p>{block.p}</p>;
  const art = paper.drawings[block.draw];
  return (
    <figure>
      <Once k={keep(paint(art, `${paper.slug}/${block.draw}`))} role="img" aria-label={said(art)} />
      {art.say ? <figcaption>{art.say}</figcaption> : null}
    </figure>
  );
}

export default async function Explanation({ params }: Params) {
  const p = explainedBySlug((await params).slug);
  if (!p) notFound();
  const { paper } = p;
  return (
    <article className="wrap top pexplain">
      <div className="pexplain-col">
        {/* on paper only: whose this is */}
        <p className="pexplain-by">
          {SITE.name} · {new URL(SITE.url).host}
        </p>
        <p className="pexplain-date">
          <span>
            <Link href="/papers/daily">{words.tabs[1]}</Link> ·{" "}
          </span>
          {day(p.date)}
        </p>
        <h1>{p.title}</h1>
        <p className="lead">{p.line}</p>
        <div className="pexplain-paper">
          <p className="pexplain-title">{paper.title}</p>
          <p>
            {paper.authors.join(", ")}
            {paper.venue ? ` · ${paper.venue}` : ""} · arXiv {paper.id}v{paper.version}, {day(paper.dated)}
          </p>
          <p className="pexplain-links">
            <a className="quiet" href={originalHref(p)}>
              Original paper
            </a>
            <a className="quiet" href={readHref(`${paper.id}v${paper.version}`)} data-load="">
              {words.daily.readHere}
            </a>
            <a className="quiet" href={pdfHref(p)} download>
              {words.daily.pdf}
            </a>
            <a className="quiet" href={folderHref(p)}>
              GitHub
            </a>
          </p>
        </div>
        <div className="pexplain-body">
          {p.body.map((block, i) => (
            <Piece key={i} paper={p} block={block} />
          ))}
          <h2>{words.daily.words}</h2>
          <dl>
            {p.words.map(([term, means]) => (
              <div key={term}>
                <dt>{term}.</dt>
                <dd>{means}</dd>
              </div>
            ))}
          </dl>
          <h2 id="references">{words.daily.refs}</h2>
          <ol className="prefs">
            {p.refs.map(([title, about, href]) => (
              <li key={href}>
                <a href={href}>{title}</a>
                <p>{about}</p>
              </li>
            ))}
          </ol>
          <p className="pexplain-ours">{words.daily.ours}</p>
        </div>
      </div>
      <JsonLd
        data={graph(
          {
            "@type": "Article",
            "@id": absolute(`${explainedHref(p)}#article`),
            headline: `${p.title}, explained`,
            description: p.line,
            url: absolute(explainedHref(p)),
            datePublished: isoDay(p.date),
            inLanguage: SITE.locale,
            author: { "@id": absolute("/#org") },
            publisher: { "@id": absolute("/#org") },
            isAccessibleForFree: true,
            citation: { "@type": "ScholarlyArticle", name: paper.title, url: originalHref(p), author: paper.authors.map((name) => ({ "@type": "Person", name })) },
          },
          breadcrumbs([
            { name: "Home", path: "/" },
            { name: words.title, path: "/papers" },
            { name: words.tabs[1], path: "/papers/daily" },
            { name: p.title, path: explainedHref(p) },
          ]),
        )}
      />
    </article>
  );
}
