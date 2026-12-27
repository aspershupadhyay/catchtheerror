import type { Metadata } from "next";
import JsonLd from "@/components/JsonLd";
import Once from "@/components/Once";
import Link from "@/components/SmartLink";
import Calendar from "@/components/papers/Calendar";
import Tabs from "@/components/papers/Tabs";
import copy from "@/content/words.json";
import { paint, said } from "@/lib/drawings/paint";
import { explained, explainedHref, folder, folderHref, originalHref, pdfHref } from "@/lib/explained";
import { day, shortDay } from "@/lib/format";
import { keep } from "@/lib/once";
import { breadcrumbs, explainedList, graph, pageHead } from "@/lib/seo";

const words = copy.papers;

export const metadata: Metadata = pageHead("/papers/daily", words.daily.meta, words.daily.description);

export default function Daily() {
  const all = explained();
  const [latest] = all;
  return (
    <div className="wrap top papers">
      <h1>{words.title}</h1>
      <p className="lead">{words.daily.lead}</p>
      <Tabs on="daily" />
      <section className="pday">
        <Calendar days={all.map((p) => ({ date: p.date, href: explainedHref(p), title: p.title }))} />
        <article>
          <p className="pday-date">{day(latest.date)}</p>
          <Once k={keep(paint(latest.drawings.card, `${latest.slug}/card`))} className="pday-art" role="img" aria-label={said(latest.drawings.card)} />
          <h2>
            <Link href={explainedHref(latest)}>{latest.title}</Link>
          </h2>
          <p className="pday-line">{latest.line}</p>
          <p className="pday-paper">
            The paper: <em>{latest.paper.title}</em>. {latest.paper.by}
            {latest.paper.venue ? `, ${latest.paper.venue}` : ""}.
          </p>
          <div className="go-row">
            <Link className="go" href={explainedHref(latest)}>
              {words.daily.read}
            </Link>
            <a className="quiet" href={originalHref(latest)}>
              {words.daily.original}
            </a>
            <a className="quiet" href={pdfHref(latest)} download>
              PDF
            </a>
            <a className="quiet" href={folderHref(latest)}>
              GitHub
            </a>
          </div>
        </article>
      </section>
      <section aria-labelledby="every">
        <h2 id="every">{words.daily.every}</h2>
        <ul className="pday-list">
          {all.map((p) => (
            <li key={p.slug}>
              <span>{shortDay(p.date)}</span>
              <Link href={explainedHref(p)}>{p.title}</Link>
              <i aria-hidden="true" />
              <a href={pdfHref(p)} download>
                PDF
              </a>
            </li>
          ))}
        </ul>
      </section>
      <section aria-labelledby="keep" id="github" className="pkeep">
        <div>
          <h2 id="keep">{words.daily.keep.title}</h2>
          <p>{words.daily.keep.text}</p>
          <p>
            <a className="quiet" href={folderHref(latest).replace(/\/[^/]+$/, "")}>
              {words.daily.keep.go}
            </a>
          </p>
        </div>
        <pre tabIndex={0}>
          {`content/papers/daily/\n  ${folder(latest)}/\n    explained.pdf   our words and drawings\n    README.md       the same words, to read on GitHub\n    paper.json      what both are made from`}
        </pre>
      </section>
      <JsonLd data={graph(explainedList(all, words.daily.title, words.daily.description), breadcrumbs([{ name: "Home", path: "/" }, { name: words.title, path: "/papers" }, { name: words.tabs[1], path: "/papers/daily" }]))} />
    </div>
  );
}
