"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { Icon } from "@/components/Icon";
import copy from "@/content/words.json";
import { box, corners, hatch, line, seedOf, swing } from "@/lib/draw";

// The drawing at the top of the home page, and what the whole course is about: a sentence, the words that could come next,
// and how likely a real model thought each one was. It writes a few words by itself, then it's the reader's. The tree of
// words is GPT-2's own (scripts/next-word.py measured it), and it's fetched after the page has drawn its first three.

type Branch = [word: string, chance: number, next?: Branch[]];
const FIRST: Branch[] = [["to", 60.5], ["by", 10.7], ["through", 5.2]];
const t = copy.home.toy;
const WIDE = 400;
const ends = (w: string) => w === ".";

export default function NextWord() {
  const [tree, setTree] = useState<Branch[] | null>(null);
  const [said, setSaid] = useState<number[]>([]);
  const mine = useRef(false); // somebody has tapped a word, so it stops writing by itself

  useEffect(() => {
    let gone = false;
    let timer = 0;
    fetch("/next-word.json")
      .then((r) => r.json() as Promise<Branch[]>)
      .then((all) => {
        if (gone) return;
        setTree(all);
        if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
        // three words of its own, always its favourite: under five seconds, so nobody has to stop it
        const write = (left: number) => {
          timer = window.setTimeout(() => {
            if (gone || mine.current) return;
            setSaid((s) => [...s, 0]);
            if (left > 1) write(left - 1);
          }, 1400);
        };
        write(3);
      })
      .catch(() => {});
    return () => {
      gone = true;
      clearTimeout(timer);
    };
  }, []);

  const words: string[] = [];
  let at: Branch[] | undefined = tree ?? FIRST;
  for (const i of said) {
    const b: Branch | undefined = at?.[i];
    if (!b) break;
    words.push(b[0]);
    at = b[2];
  }
  const over = !at?.length;
  const take = (i: number) => {
    if (!tree) return;
    mine.current = true;
    setSaid([...said, i]);
  };

  return (
    <figure className="fig next-word">
      <p className="fig-name">{t.title}</p>
      <p className="sentence" aria-live="polite">
        <span>
        {t.open}
        {words.map((w, i) => (
          <span key={i} className={i === words.length - 1 ? "new" : undefined}>
            {ends(w) ? w : ` ${w}`}
          </span>
        ))}
        {over ? null : <span className="gap" aria-hidden="true" />}
        </span>
      </p>
      <svg className="from" viewBox="0 0 60 44" aria-hidden="true">
        <path data-pen="ink" strokeWidth={1.8} d={swing([12, 4], [34, 38], 12, { seed: 4 })} />
      </svg>
      <ul>
        {(at ?? []).map(([w, p], i) => {
          const wide = Math.max(12, (p / 100) * WIDE);
          const seed = seedOf(w) + i;
          return (
            <li key={`${said.length}-${w}`}>
              <button type="button" onClick={() => take(i)}>
                {ends(w) ? (
                  <>
                    <span className="w" aria-hidden="true">
                      ( . )
                    </span>
                    <span className="sr-only">{t.stop}</span>
                  </>
                ) : (
                  <span className="w">{w}</span>
                )}{" "}
                <span className="b" style={{ "--p": Math.max(0.03, p / 100) } as CSSProperties}>
                  <svg className="stretch" viewBox={`0 0 ${wide} 30`} preserveAspectRatio="none" aria-hidden="true">
                    <path data-pen={i ? "soft" : "blue"} strokeWidth={1.5} d={hatch(corners(1, 3, wide - 2, 24), { seed, gap: 6.5 })} />
                    <path data-pen="ink" strokeWidth={1.7} d={box(0, 2, wide, 26, { seed })} />
                  </svg>
                  <span className="p">{p}%</span>
                </span>
              </button>
            </li>
          );
        })}
      </ul>
      {over ? (
        <p className="ended">
          {t.end}
          <svg viewBox="0 0 200 10" preserveAspectRatio="none" aria-hidden="true">
            <path data-pen="red" strokeWidth={2.2} d={line([2, 5], [198, 5], { seed: 12 })} />
          </svg>
        </p>
      ) : null}
      <figcaption>
        <span>{over ? null : t.hint}</span>
        {said.length ? (
          <button
            type="button"
            className="again"
            onClick={() => {
              mine.current = true;
              setSaid(over ? [] : said.slice(0, -1));
            }}
          >
            <Icon name="again" size={16} />
            {over ? t.again : t.undo}
          </button>
        ) : null}
        <span className="credit">{t.who}</span>
      </figcaption>
    </figure>
  );
}
