import Once from "@/components/Once";
import Link from "@/components/SmartLink";
import copy from "@/content/words.json";
import { paint } from "@/lib/drawings/paint";
import type { Item } from "@/lib/drawings";
import { keep } from "@/lib/once";

// The two cards in the shelf that aren't papers: how to open any paper, and the daily one.

/** a pile of sheets and a glass over the top one */
const PILE: Item[] = [
  { thing: "page", at: [66, 58], size: 120 },
  { thing: "page", at: [224, 58], size: 120 },
  { thing: "page", at: [140, 26], size: 130 },
  { glass: [252, 172, 52] },
];
/** a month, with the day you're on ringed */
const MONTH: Item[] = [
  { grid: [["1", "2", "3", "4", "5"], ["8", "9", "10", "11", "12"], ["15", "16", "17", "18", "19"]], at: [46, 22], cell: [62, 46], size: 26 },
  { oval: [263, 137, 30, 24], edge: "red" },
];

const art = (items: Item[], name: string) => keep(paint({ alt: "", wide: items }, name));

export function AnyPaper() {
  const w = copy.papers.any;
  return (
    <li className="pcard promo">
      <h3>{w.title}</h3>
      <Once k={art(PILE, "papers/pile")} className="promo-art" />
      <p>{w.text}</p>
      <a className="go" href="#find">
        {w.go}
      </a>
    </li>
  );
}

export function DailyOne({ latest }: { latest?: string }) {
  const w = copy.papers.daily;
  return (
    <li className="pcard promo">
      <Once k={art(MONTH, "papers/month")} className="promo-art" />
      <h3>{w.title}</h3>
      <ul>
        {w.items.map((t) => (
          <li key={t}>{t}</li>
        ))}
      </ul>
      <div className="promo-go">
        {latest ? (
          <Link className="go" href={latest}>
            {w.go}
          </Link>
        ) : null}
        <Link className="quiet" href="/papers/daily">
          {w.more}
        </Link>
      </div>
    </li>
  );
}
