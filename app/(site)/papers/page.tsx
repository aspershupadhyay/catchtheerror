import type { Metadata } from "next";
import JsonLd from "@/components/JsonLd";
import PaperCard from "@/components/papers/PaperCard";
import PaperTools from "@/components/papers/PaperTools";
import { AnyPaper, DailyOne } from "@/components/papers/Promos";
import Tabs from "@/components/papers/Tabs";
import copy from "@/content/words.json";
import { explained, explainedHref } from "@/lib/explained";
import { day, shortDay } from "@/lib/format";
import { sheet, subjectArt } from "@/lib/paper-sheet";
import { FEED, FETCHED, FIELDS, SHELF, TOPICS } from "@/lib/papers";
import { breadcrumbs, graph } from "@/lib/seo";

const words = copy.papers;

export const metadata: Metadata = {
  title: words.meta,
  description: words.description,
  alternates: { canonical: "/papers" },
};

export default function Papers() {
  const latest = explained()[0];
  const classics = SHELF.map((p) => (
    <PaperCard key={p.id} id={p.id} title={p.title} by={p.by} when={String(p.year)} org={p.org} topic={p.topic} sheet={sheet({ name: `papers/${p.id}`, title: p.title, by: p.by, abstract: p.abstract, art: p.drawing.wide })} />
  ));
  // the two cards that aren't papers, second and sixth in the shelf
  classics.splice(1, 0, <AnyPaper key="any" />);
  classics.splice(5, 0, <DailyOne key="daily" latest={latest && explainedHref(latest)} />);
  // the new ones, each field on its own
  const fresh = FIELDS.map((field) => [field, FEED.filter((p) => p.topic === field)] as const).filter(([, papers]) => papers.length);
  return (
    <div className="wrap top papers">
      <h1>{words.title}</h1>
      <p className="lead">{words.lead}</p>
      <Tabs on="research" />
      <PaperTools topics={TOPICS} />
      <section aria-labelledby="start">
        <h2 id="start">{words.start}</h2>
        <ul className="pgrid" data-list="shelf">
          {classics}
        </ul>
      </section>
      <section aria-labelledby="new" data-groups="">
        <h2 id="new">{words.fresh}</h2>
        {fresh.map(([field, papers]) => (
          <section key={field} className="pfield" aria-labelledby={`new-${field}`}>
            <h3 id={`new-${field}`}>{field === "Other" ? words.reader.others : field}</h3>
            <ul className="pgrid" data-list="new">
              {papers.map((p) => (
                <PaperCard key={p.id} heading="h4" id={p.id} title={p.title} by={p.by} when={shortDay(p.date)} org={p.org} topic={p.topic} date={p.date} votes={p.votes} sheet={sheet({ name: `papers/${p.id}`, title: p.title, by: p.by, abstract: p.abstract, art: subjectArt(p.title, p.abstract) })} />
              ))}
            </ul>
          </section>
        ))}
        <p className="pfrom">{words.from.replace("{date}", day(FETCHED))}</p>
      </section>
      <JsonLd data={graph(breadcrumbs([{ name: "Home", path: "/" }, { name: words.title, path: "/papers" }]))} />
    </div>
  );
}
