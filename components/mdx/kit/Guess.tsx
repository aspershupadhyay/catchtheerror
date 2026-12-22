"use client";

import { useId, useState, type CSSProperties, type ReactNode } from "react";
import Raised from "@/components/mdx/Raised";
import copy from "@/content/dig.json";
import { fill } from "@/lib/dig/words";

// You go first. The reader commits to a number, or to one of a few answers, before anything is explained; then the red
// pen marks where the truth is. Nothing is scored and nothing is sent.

type Shared = { question: string; explain: ReactNode };
type Slide = Shared & { answer: number; min: number; max: number; start?: number; unit?: string; options?: undefined };
type Pick = Shared & { answer: number; options: string[] };

export function Guess(p: Slide | Pick) {
  const id = useId();
  return (
    <section className="kit guess" aria-labelledby={id}>
      <p className="kit-kind">{copy.kit.guess.kind}</p>
      <p className="ask" id={id}>
        <Raised>{p.question}</Raised>
      </p>
      {p.options ? <Picker {...p} /> : <Slider {...p} id={id} />}
    </section>
  );
}

function Slider({ answer, min, max, start = Math.round((min + max) / 2), unit = "", explain, id }: Slide & { id: string }) {
  if (!(min < max) || answer < min || answer > max) throw new Error("<Guess>: answer must be between min and max");
  const t = copy.kit.guess;
  const [v, setV] = useState(start);
  const [locked, setLocked] = useState(false);
  const at = (x: number) => `${((x - min) / (max - min)) * 100}%`;
  const off = Math.abs(v - answer) / (max - min);
  const say = (x: number) => `${x.toLocaleString("en")}${unit}`;
  return (
    <>
      <output className="big" htmlFor={`${id}-r`}>
        {locked && off > 0.02 ? <s>{say(v)}</s> : say(v)}
        {locked && off > 0.02 ? <em>{say(answer)}</em> : null}
      </output>
      <div className="track" data-locked={locked || undefined} style={{ "--fill": at(v), "--true": at(answer) } as CSSProperties}>
        <input id={`${id}-r`} className="range" type="range" min={min} max={max} value={v} disabled={locked} aria-labelledby={id} aria-valuetext={say(v)} onChange={(e) => setV(Number(e.target.value))} style={{ "--fill": at(v) } as CSSProperties} />
        {locked ? <i aria-hidden="true" /> : null}
      </div>
      {locked ? null : (
        <button type="button" className="btn btn-ink" onClick={() => setLocked(true)}>
          {t.lock}
        </button>
      )}
      <div aria-live="polite">
        {locked ? (
          <p className="told">
            <strong>{fill(off <= 0.02 ? t.right : off <= 0.1 ? t.close : t.far, { you: say(v), true: say(answer) })}</strong> <Raised>{explain}</Raised>
          </p>
        ) : null}
      </div>
    </>
  );
}

function Picker({ options, answer, explain }: Pick) {
  if (!options[answer]) throw new Error("<Guess>: answer is the 0-based place of the right option");
  const t = copy.kit.guess;
  const [picked, setPicked] = useState(-1);
  return (
    <>
      <div className="picks" role="group" aria-label={t.kind}>
        {options.map((o, i) => (
          <button key={o} type="button" aria-pressed={picked === i} disabled={picked >= 0} data-is={picked < 0 ? undefined : i === answer ? "right" : i === picked ? "wrong" : "other"} onClick={() => setPicked(i)}>
            <Raised>{o}</Raised>
          </button>
        ))}
      </div>
      <div aria-live="polite">
        {picked >= 0 ? (
          <p className="told">
            <strong><Raised>{picked === answer ? t.yes : fill(t.no, { true: options[answer] })}</Raised></strong> <Raised>{explain}</Raised>
          </p>
        ) : null}
      </div>
    </>
  );
}
