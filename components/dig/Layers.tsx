"use client";

import { useEffect, useRef, useState } from "react";
import { Bones, Bucket } from "@/components/dig/Pictures";
import { useYou } from "@/components/dig/progress";
import { Edge, rockVars } from "@/components/dig/Rock";
import { SlipLine } from "@/components/dig/SlipLine";
import { useDone } from "@/components/learn/progress";
import Link from "@/components/SmartLink";
import copy from "@/content/dig.json";
import { cap, count, fill } from "@/lib/dig/words";
import type { Layer, PlanLesson } from "@/lib/plan";

// A course as a hole in the ground. Each layer is a topic and holds a skeleton; each of its lessons is a bone. Point at a bone and its lesson lights up, point at a lesson and its bone does; dig them all up and the
// animal stands there in colour.

const bonesSaid = (n: number) => `${count(n)} bone${n === 1 ? "" : "s"}`;

function useWords(l: Layer) {
  const done = useDone();
  const you = useYou();
  const t = copy.bones;
  const n = l.lessons.length;
  const out = l.lessons.filter((x) => x.slug && done.includes(x.slug)).length;
  if (out === n) return fill(t.whole, { dino: cap(l.dino ?? you?.name ?? "") || cap(copy.bones.you) });
  if (out) return fill(t.some, { out: cap(bonesSaid(out)), left: n - out });
  return fill(l.ready === n ? t.ready : l.ready ? t.few : t.none, { bones: cap(bonesSaid(n)), ready: count(l.ready) });
}

function Row({ lesson: l, done }: { lesson: PlanLesson; done: boolean }) {
  const words = (
    <>
      <b>{l.title}</b>
      <span>{l.minutes ? fill(copy.course.minutes, { n: l.minutes }) : l.question}</span>
    </>
  );
  if (!l.href)
    return (
      <div>
        {words}
        <i>{copy.course.planned}</i>
      </div>
    );
  return (
    <Link href={l.href}>
      {words}
      <em>{done ? copy.course.again : l.play ? copy.course.play : copy.course.read}</em>
    </Link>
  );
}

function LayerRow({ layer: l, i, behind }: { layer: Layer; i: number; behind: string }) {
  const c = copy.course;
  const box = useRef<HTMLDetailsElement>(null);
  const [hot, setHot] = useState(-1);
  const done = useDone();
  const state = useWords(l);
  // a link to one layer (the list at the top, the home page, a lesson) opens its lessons
  useEffect(() => {
    const open = () => {
      if (location.hash === `#${l.id}` && box.current) box.current.open = true;
    };
    open();
    addEventListener("hashchange", open);
    return () => removeEventListener("hashchange", open);
  }, [l.id]);
  const at = hot >= 0 ? l.lessons[hot] : undefined;

  const pick = (k: number, touch: boolean) => {
    const d = box.current;
    if (!d) return;
    d.open = true;
    const row = d.querySelectorAll("li")[k];
    const link = row?.querySelector("a");
    if (link && !touch) link.click();
    else row?.scrollIntoView({ block: "nearest" });
  };

  return (
    <li id={l.id} className={`layer${l.side ? " side" : ""}`} style={{ ...rockVars(l.rock), "--behind": behind } as React.CSSProperties}>
      {l.side ? null : <Edge i={i} />}
      <div className="cave">
        <div>
          {l.side ? <p className="turn">{c.side}</p> : null}
          <h2>{l.title}</h2>
          <p className="why">{l.blurb}</p>
          {l.fault ? <p className="until">{fill(c.fault, { fault: l.fault.charAt(0).toLowerCase() + l.fault.slice(1) })}</p> : null}
          {l.says ? <SlipLine says={l.says} /> : null}
          <details ref={box} open={!i}>
            <summary>{fill(c.lessons, { n: count(l.lessons.length) })}</summary>
            <ul>
              {l.lessons.map((x, k) => (
                <li
                  key={x.title}
                  className={k === hot ? "hot" : undefined}
                  onPointerEnter={() => setHot(k)}
                  onPointerLeave={() => setHot(-1)}
                  onFocus={() => setHot(k)}
                  onBlur={() => setHot(-1)}
                >
                  <Row lesson={x} done={!!x.slug && done.includes(x.slug)} />
                </li>
              ))}
            </ul>
          </details>
        </div>
        <figure>
          <Bones rock={l.rock} dino={l.dino} lessons={l.lessons.map((x) => x.slug)} hot={hot} onHot={setHot} onPick={pick} />
          <figcaption>{at ? `${at.title}${at.href ? "" : `, ${c.planned}`}` : state}</figcaption>
        </figure>
      </div>
    </li>
  );
}

export default function Layers({ layers, rope }: { layers: Layer[]; /** you go down beside them in a bucket */ rope: boolean }) {
  // the rock a side tunnel is cut into is the layer above it
  const above = layers.map((_, i) => layers.slice(0, i).findLast((x) => !x.side)?.rock.bg ?? "var(--color-desk)");
  return (
    <>
      {rope ? (
        <div className="lane" aria-hidden="true">
          <div>
            <Bucket />
          </div>
        </div>
      ) : null}
      <ol>
        {layers.map((l, i) => (
          <LayerRow key={l.id} layer={l} i={i} behind={above[i]} />
        ))}
      </ol>
    </>
  );
}

/** Every part of a long course on one screen, with how far you've got in each. */
export function Parts({ layers }: { layers: Layer[] }) {
  const done = useDone();
  const c = copy.course;
  return (
    <nav className="layer-list" aria-labelledby="parts-h">
      <h2 id="parts-h">{c.jump}</h2>
      <ol>
        {layers.map((l) => {
          const out = l.lessons.filter((x) => x.slug && done.includes(x.slug)).length;
          return (
            <li key={l.id}>
              <a href={`#${l.id}`}>
                {l.title}
                {out ? <span>{fill(c.dug, { out, n: l.lessons.length })}</span> : l.side ? <span>{c.side}</span> : null}
              </a>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

/** The big button: the next lesson you haven't done, or nothing once you've done them all. */
export function Next({ lessons }: { lessons: { slug: string; title: string; href: string }[] }) {
  const done = useDone();
  const next = lessons.find((l) => !done.includes(l.slug));
  if (!next) return null;
  return (
    <Link className="go" href={next.href}>
      {lessons.some((l) => done.includes(l.slug)) ? fill(copy.course.next, { title: next.title }) : copy.course.start}
    </Link>
  );
}
