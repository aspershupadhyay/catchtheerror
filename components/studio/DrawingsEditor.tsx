"use client";

import { useMemo, useState } from "react";
import { ROOM, svg } from "@/lib/drawings";
import { checkDrawing, KINDS } from "@/lib/drawings/check";
import { paint, said } from "@/lib/drawings/paint";
import type { Drawing, Drawings, Item } from "@/lib/drawings/spec";
import { Button, Field, Input, Notice, TextArea } from "./ui";

// A lesson's drawings: each one drawn as you type, as a page and a phone will show it, with whatever's wrong with it said in
// words. A drawing is a list of instructions, one on a line; the buttons add one of each kind to change.

const lines = (items: readonly Item[] | undefined) => (items ?? []).map((i) => JSON.stringify(i)).join("\n");
/** one instruction on a line. The first line that isn't one is said by its number */
function read(text: string): { items: Item[]; wrong?: string } {
  const items: Item[] = [];
  const rows = text.split("\n");
  for (let i = 0; i < rows.length; i++) {
    const row = rows[i].trim().replace(/,$/, "");
    if (!row) continue;
    try {
      items.push(JSON.parse(row));
    } catch {
      return { items, wrong: `Line ${i + 1} isn’t finished: each line is one instruction, like ${JSON.stringify(KINDS.arrow.example)}` };
    }
  }
  return { items };
}

const NEW: Record<string, Drawing> = {
  hero: { alt: "", wide: [{ box: [40, 40, 200, 60], text: "what goes in", fill: "blue", part: "in" }, { arrow: [[250, 70], [330, 70]] }, { box: [340, 40, 200, 60], text: "what comes out", fill: "orange", part: "out" }], narrow: [{ box: [80, 20, 200, 60], text: "what goes in", fill: "blue", part: "in" }, { arrow: [[180, 90], [180, 130]] }, { box: [80, 140, 200, 60], text: "what comes out", fill: "orange", part: "out" }] },
  card: { alt: "", wide: [{ box: [40, 40, 130, 60], text: "in", fill: "blue" }, { arrow: [[180, 70], [220, 70]] }, { box: [230, 40, 130, 60], text: "out", fill: "orange" }] },
};

export function DrawingsEditor({ drawings, onChange, onInsert, disabled }: { drawings: Drawings; onChange: (next: Drawings) => void; onInsert: (snippet: string) => void; disabled?: boolean }) {
  const names = Object.keys(drawings);
  const [at, setAt] = useState<string | null>(null);
  const [name, setName] = useState("");
  const open = at && drawings[at] ? at : names[0];
  const add = (n: string) => {
    if (!n || drawings[n]) return;
    onChange({ ...drawings, [n]: structuredClone(NEW[n] ?? NEW.hero) });
    setAt(n);
    setName("");
  };
  const tidy = name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-/, "");
  return (
    <section aria-label="Drawings" className="mt-8">
      <div className="flex items-baseline gap-3">
        <p className="label text-ink">Drawings</p>
        <span className="flex-1 border-b-[1.5px] border-dotted border-line-2" />
        <span className="label">{names.length || "None yet"}</span>
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-1.5">
        {names.map((n) => (
          <button key={n} type="button" aria-pressed={n === open} onClick={() => setAt(n)} className="chip aria-pressed:bg-ink aria-pressed:text-desk">
            {n}
            {checkDrawing(n, drawings[n]).length ? <i className="ml-1.5 inline-block size-2 rotate-[14deg] rounded-[2px] bg-red" title="Needs a fix" /> : null}
          </button>
        ))}
        {disabled ? null : (
          <>
            {["hero", "card"].filter((n) => !drawings[n]).map((n) => (
              <button key={n} type="button" onClick={() => add(n)} className="chip">
                + {n}
              </button>
            ))}
            <span className="flex items-center gap-1">
              <Input aria-label="A new drawing's name" value={name} onChange={(e) => setName(e.target.value)} onKeyDown={(e) => e.key === "Enter" && add(tidy.replace(/-$/, ""))} placeholder="where-it-breaks" className="h-9 w-40 text-sm" />
              <Button size="sm" kind="quiet" disabled={!tidy || !!drawings[tidy]} onClick={() => add(tidy.replace(/-$/, ""))}>
                Add
              </Button>
            </span>
          </>
        )}
      </div>
      {open ? <One key={open} name={open} drawing={drawings[open]} disabled={disabled} onInsert={onInsert} onChange={(d) => onChange({ ...drawings, [open]: d })} onRemove={() => (setAt(null), onChange(Object.fromEntries(Object.entries(drawings).filter(([k]) => k !== open))))} /> : null}
    </section>
  );
}

function One({ name, drawing, onChange, onInsert, onRemove, disabled }: { name: string; drawing: Drawing; onChange: (d: Drawing) => void; onInsert: (s: string) => void; onRemove: () => void; disabled?: boolean }) {
  // what's being typed, which isn't always a drawing yet
  const [text, setText] = useState({ wide: lines(drawing.wide), narrow: lines(drawing.narrow) });
  const [wrong, setWrong] = useState<{ wide?: string; narrow?: string }>({});
  const card = name === "card";
  const problems = useMemo(() => checkDrawing(name, drawing), [name, drawing]);
  const type = (k: "wide" | "narrow", value: string) => {
    setText((t) => ({ ...t, [k]: value }));
    const { items, wrong: w } = read(value);
    setWrong((o) => ({ ...o, [k]: w }));
    if (!w) onChange({ ...drawing, [k]: k === "narrow" && !items.length ? undefined : items });
  };
  // only instructions that make sense can be drawn
  const drawable = !problems.some((p) => /, line \d+/.test(p) || /is the list/.test(p));
  return (
    <div className="mt-4">
      <div className="overflow-hidden rounded-md bg-desk p-4 shadow-[inset_0_0_0_1px_var(--color-line-2)]">
        {!drawable ? (
          <p className="text-sm text-muted">Nothing to show until the lines below make sense.</p>
        ) : card ? (
          <CardView spec={drawing} />
        ) : (
          <div className="grid gap-6 [&_.drawing]:!m-0">
            <div className="[&_.narrow]:hidden [&_.wide]:!block">
              <Sheet spec={drawing} name={name} />
            </div>
            <div className="mx-auto w-[360px] max-w-full border-t border-line pt-5 [&_.narrow]:!block [&_.wide]:!hidden">
              <Sheet spec={drawing} name={name} />
            </div>
          </div>
        )}
      </div>
      {wrong.wide || wrong.narrow || problems.length ? (
        <div className="mt-3">
          <Notice problems={[wrong.wide, wrong.narrow, ...problems].filter((p): p is string => !!p)}>To fix in “{name}”</Notice>
        </div>
      ) : null}
      <Field label="What’s in it, for somebody who can’t see it" count={drawing.alt.length} max={420} className="mt-4">
        {(id) => <TextArea id={id} rows={2} value={drawing.alt} readOnly={disabled} onChange={(e) => onChange({ ...drawing, alt: e.target.value })} className="field-sizing-content" />}
      </Field>
      {card ? null : (
        <Field label="The sentence under it when a reader opens it" count={(drawing.say ?? "").length} max={110} className="mt-4">
          {(id) => <Input id={id} value={drawing.say ?? ""} readOnly={disabled} onChange={(e) => onChange({ ...drawing, say: e.target.value || undefined })} />}
        </Field>
      )}
      {(card ? (["wide"] as const) : (["wide", "narrow"] as const)).map((k) => (
        <Field key={k} label={card ? `What to draw, ${ROOM.card} across` : k === "wide" ? `What to draw on a page, ${ROOM.wide} across` : `And on a phone, ${ROOM.narrow} across`} className="mt-4">
          {(id) => <textarea id={id} value={text[k]} readOnly={disabled} spellCheck={false} onChange={(e) => type(k, e.target.value)} className="field-sizing-content block max-h-[46svh] min-h-24 w-full resize-y overflow-x-auto rounded-md bg-sheet p-4 font-mono text-code leading-[1.7] whitespace-pre text-ink shadow-[inset_0_0_0_1px_var(--color-line-2)] outline-none focus:shadow-[inset_0_0_0_1.5px_var(--color-ink)]" />}
        </Field>
      ))}
      {disabled ? null : (
        <>
          <div role="toolbar" aria-label="Add to this drawing" className="mt-3 flex flex-wrap gap-1.5">
            {Object.entries(KINDS).map(([k, v]) => (
              <button key={k} type="button" title={v.use} onClick={() => type("wide", `${text.wide.trimEnd()}\n${JSON.stringify(v.example)}`)} className="chip">
                + {k}
              </button>
            ))}
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            {card || name === "hero" ? null : (
              <Button size="sm" onClick={() => onInsert(`<Drawing name="${name}" />\n\n`)}>
                Put it in the text
              </Button>
            )}
            {name === "hero"
              ? [...new Set(drawing.wide.flatMap((i) => (i?.part ? [i.part] : [])))].map((p) => (
                  <Button key={p} size="sm" kind="quiet" onClick={() => onInsert(`<Drawing name="hero" lit="${p}" />\n\n`)}>
                    Show it with “{p}” picked out
                  </Button>
                ))
              : null}
            <Button size="sm" kind="quiet" onClick={onRemove}>
              Take this drawing out
            </Button>
          </div>
        </>
      )}
    </div>
  );
}

function CardView({ spec }: { spec: Drawing }) {
  const { box, inner } = svg(spec.wide, "card", ROOM.card);
  return <svg className="sketch mx-auto max-w-[400px]" viewBox={box} role="img" aria-label={spec.alt || "The card"} dangerouslySetInnerHTML={{ __html: inner }} />;
}

/** A drawing as the page will have it, drawn again whenever it changes. */
const Sheet = ({ spec, name }: { spec: Drawing; name: string }) => <div className="drawing" role="img" aria-label={said(spec)} dangerouslySetInnerHTML={{ __html: paint(spec, name) }} />;
