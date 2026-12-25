import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Header from "@/components/Header";
import JsonLd from "@/components/JsonLd";
import { Drawn } from "@/components/mdx/kit/Drawing";
import DailyReader from "@/components/papers/DailyReader";
import PaperRail, { type Group } from "@/components/papers/PaperRail";
import { SkipLink } from "@/components/SiteChrome";
import Link from "@/components/SmartLink";
import { PhoneTools } from "@/components/ThemeSwitch";
import copy from "@/content/words.json";
import { explained, explainedBySlug, explainedHref, folderHref, originalHref, pdfHref, type Block, type Explained } from "@/lib/explained";
import { day, isoDay } from "@/lib/format";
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
    <figure className="ax-drawn">
      <Drawn spec={art} name={`${paper.slug}/${block.draw}`} />
      {art.say ? <figcaption>{art.say}</figcaption> : null}
    </figure>
  );
}

/** the explained papers down the left, a month at a time */
const months = (current: string): Group[] => {
  const out: Group[] = [];
  for (const p of explained()) {
    const title = day(p.date).replace(/^\d+ /, "");
    const item = { href: explainedHref(p), title: p.title, current: p.slug === current };
    if (out.at(-1)?.title === title) out.at(-1)!.items.push(item);
    else out.push({ title, items: [item] });
  }
  return out;
};

export default async function Explanation({ params }: Params) {
  const p = explainedBySlug((await params).slug);
  if (!p) notFound();
  const { paper } = p;
  const all = explained(); // newest first
  const at = all.findIndex((x) => x.slug === p.slug);
  const to = (x?: Explained) => x && { title: x.title, href: explainedHref(x) };
  return (
    <>
      <SkipLink to="#rd-article">{copy.lesson.skip}</SkipLink>
      <Header />
      <DailyReader
        key={p.slug}
        id={`daily/${p.slug}`}
        title={p.title}
        from={absolute(explainedHref(p))}
        data={{ current: `daily/${p.slug}`, title: p.title, part: { title: words.tabs[1], href: "/papers/daily" }, prev: to(all[at + 1]), next: to(all[at - 1]), paper: true }}
        sidebar={
          <>
            <PaperRail groups={months(p.slug)} label={words.daily.every} />
            <PhoneTools />
          </>
        }
        head={
          <header className="rd-head ax-head">
            <p className="pexplain-crumb">
              <Link href="/papers/daily">{words.tabs[1]}</Link>
            </p>
            {/* on paper only: whose this is */}
            <p className="pexplain-by">
              {SITE.name} · {new URL(SITE.url).host}
            </p>
            <h1 id="lesson-title">{p.title}</h1>
            <p className="sub">{p.line}</p>
            <p className="ax-meta">{day(p.date)}</p>
          </header>
        }
      >
        <article id="rd-article" className="rd-article pexplain" aria-labelledby="lesson-title">
          <div className="ax-paper">
            <p className="ax-paper-title">{paper.title}</p>
            <p>
              {paper.authors.join(", ")}
              {paper.venue ? ` · ${paper.venue}` : ""} · arXiv {paper.id}v{paper.version}, {day(paper.dated)}
            </p>
            <p className="ax-paper-links">
              <a href={originalHref(p)}>Original paper</a>
              <a href={readHref(`${paper.id}v${paper.version}`)} data-load="">
                {words.daily.readHere}
              </a>
              <a href={pdfHref(p)} download>
                {words.daily.pdf}
              </a>
              <a href={folderHref(p)}>GitHub</a>
            </p>
          </div>
          {p.body.map((block, i) => (
            <Piece key={i} paper={p} block={block} />
          ))}
          <section className="rd-words">
            <h2>{words.daily.words}</h2>
            <dl>
              {p.words.map(([term, means]) => (
                <div key={term}>
                  <dt>{term}</dt>
                  <dd>{means}</dd>
                </div>
              ))}
            </dl>
          </section>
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
        </article>
      </DailyReader>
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
    </>
  );
}
