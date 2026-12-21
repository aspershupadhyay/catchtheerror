"use client";

import { useState } from "react";
import { SITE } from "@/lib/site";
import { CutName, CutWord } from "./Cut";
import Draw from "./Draw";
import Hire from "./Hire";
import { percent } from "./paper";
import { fill, HOME } from "./words";

// The three things to get wrong, and what to say about how you did.

const R = HOME.result;
const REAL = Math.round(HOME.draw.p ** HOME.trip.length * 100);
type Lesson = { href: string; title: string };

export default function Play({ lessons }: { lessons: { draw: Lesson; cut: Lesson; hire: Lesson } }) {
  const [guess, setGuess] = useState<number | null>(null);
  const [wrong, setWrong] = useState<Record<string, boolean>>({}); // each one you've tried
  const [copied, setCopied] = useState("");
  const note = (k: string, bad: boolean) => setWrong((w) => ({ ...w, [k]: bad }));

  const tried = Object.keys(wrong).length;
  const bad = Object.values(wrong).filter(Boolean).length;
  const copy = () => {
    const lines = [
      guess !== null ? fill(R.drew, { you: percent(guess), real: `${REAL}%` }) : fill(R.played, { bad, tried }),
      fill(R.turn, { site: new URL(SITE.url).host }),
    ];
    const text = lines.join("\n");
    (navigator.clipboard?.writeText(text) ?? Promise.reject()).then(
      () => setCopied(R.copied),
      () => setCopied(R.failed),
    );
  };

  return (
    <>
      <Draw
        lesson={lessons.draw}
        onDone={(g) => {
          setGuess(g);
          if (g !== null) note("draw", Math.abs(Math.round(g * 100) - REAL) > 2);
        }}
      />
      <section className="wrap mt-section">
        <CutWord lesson={lessons.cut} onDone={(right) => note("cut", !right)} />
        <CutName />
      </section>
      <section className="wrap mt-section">
        <Hire lesson={lessons.hire} onDone={() => note("hire", true)} />
      </section>
      <section className="wrap mt-section">
        <div className="flex flex-wrap items-center justify-between gap-x-10 gap-y-4 border-t border-line pt-7">
          <p className="head text-h2" role="status">
            {!tried ? R.none : bad ? fill(R.some, { bad, tried }) : R.clean}
          </p>
          {tried ? (
            <button type="button" className="btn btn-line" onClick={copy}>
              {copied || R.copy}
            </button>
          ) : null}
        </div>
      </section>
    </>
  );
}
