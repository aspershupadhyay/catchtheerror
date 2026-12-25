"use client";

import { useState } from "react";
import Link from "@/components/SmartLink";
import { Icon } from "@/components/Icon";
import { oval } from "@/lib/draw";

export type Day = { date: string; href: string; title: string };

const MONTH = new Intl.DateTimeFormat("en-GB", { month: "long", year: "numeric", timeZone: "UTC" });
const RING = oval(22, 22, 19, 18, { seed: 5 });

/** A month of daily papers. Every day with one is a link; the newest is ringed in red pen. */
export default function Calendar({ days }: { days: Day[] }) {
  // the months that have a paper, newest first
  const months = [...new Set(days.map((d) => d.date.slice(0, 7)))].sort().reverse();
  const [at, setAt] = useState(0);
  const month = months[at];
  if (!month) return null;
  const [y, m] = month.split("-").map(Number);
  const first = (new Date(Date.UTC(y, m - 1, 1)).getUTCDay() + 6) % 7; // Monday first
  const length = new Date(Date.UTC(y, m, 0)).getUTCDate();
  const latest = days.map((d) => d.date).sort().at(-1);
  return (
    <div className="cal">
      <div className="cal-top">
        <h2>{MONTH.format(Date.UTC(y, m - 1, 1))}</h2>
        {months.length > 1 ? (
          <>
            <button type="button" aria-label="Month before" disabled={at === months.length - 1} onClick={() => setAt(at + 1)}>
              <Icon name="prev" />
            </button>
            <button type="button" aria-label="Month after" disabled={at === 0} onClick={() => setAt(at - 1)}>
              <Icon name="next" />
            </button>
          </>
        ) : null}
      </div>
      <ol className="cal-grid">
        {["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"].map((d) => (
          <li key={d} className="cal-head" aria-hidden="true">
            {d}
          </li>
        ))}
        {Array.from({ length }, (_, i) => {
          const date = `${month}-${String(i + 1).padStart(2, "0")}`;
          const paper = days.find((d) => d.date === date);
          return (
            <li key={date} style={i ? undefined : { gridColumnStart: first + 1 }}>
              {paper ? (
                <Link href={paper.href} aria-label={`${i + 1}: ${paper.title}`}>
                  {i + 1}
                  {date === latest ? (
                    <svg viewBox="0 0 44 44" aria-hidden="true">
                      <path d={RING} />
                    </svg>
                  ) : null}
                </Link>
              ) : (
                <span>{i + 1}</span>
              )}
            </li>
          );
        })}
      </ol>
      <p className="cal-key">A dot means there’s a paper that day.</p>
    </div>
  );
}
