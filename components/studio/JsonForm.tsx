"use client";

import Link from "next/link";
import { useState, type ReactNode } from "react";
import { api } from "./client";
import { useProblem } from "./Auth";
import { useStudio } from "./Shell";
import { Button, Input, Notice, Select, TextArea } from "./ui";

// A form drawn from a JSON file itself, so a new setting in the file shows up here with no code: text boxes for text,
// lists you can add to and reorder, and a menu wherever `choices` says what's allowed. Saving sends only the sections
// that changed, as a draft. The site's settings and the library's fields and goals both use it.

export type Json = string | number | boolean | null | Json[] | { [k: string]: Json };
const human = (k: string) => k.replace(/([a-z])([A-Z])/g, "$1 $2").replace(/[_-]/g, " ").replace(/^./, (c) => c.toUpperCase());

/** an empty one of the same shape. A list keeps one empty line, so there's something to fill in and to add more of */
function blankLike(v: Json): Json {
  if (typeof v === "string") return "";
  if (typeof v === "number") return 0;
  if (typeof v === "boolean") return false;
  if (Array.isArray(v)) return v.slice(0, 1).map(blankLike);
  if (v && typeof v === "object") return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, blankLike(x)]));
  return null;
}

/** What a setting may be, when it isn't free text: its options, or "locked". Paths look like goals.0.courses.2. */
export type Choices = (path: string) => { value: string; label: string }[] | "locked" | undefined;

function Node({ path, value, onChange, readOnly, choices, depth = 0 }: { path: string; value: Json; onChange: (v: Json) => void; readOnly: boolean; choices?: Choices; depth?: number }) {
  // what a new line in this list looks like, remembered so a list that's been emptied can still be added to
  const [blank] = useState(() => (Array.isArray(value) && value.length ? blankLike(value[0]) : undefined));
  const key = path.split(".").at(-1)!;
  const label = /^\d+$/.test(key) ? `${Number(key) + 1}` : human(key);
  const options = choices?.(path);
  const locked = readOnly || options === "locked";
  if (typeof value === "string")
    return (
      <label className="grid grid-cols-[minmax(0,1fr)] gap-1.5 sm:grid-cols-[180px_minmax(0,1fr)] sm:items-start sm:gap-4">
        <span className="label pt-3">{label}</span>
        {Array.isArray(options) ? (
          <Select value={value} disabled={locked} onChange={(e) => onChange(e.target.value)}>
            {options.some((o) => o.value === value) ? null : <option value={value}>{value || "Choose one"}</option>}
            {options.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </Select>
        ) : value.length > 70 ? (
          <TextArea rows={2} value={value} disabled={locked} onChange={(e) => onChange(e.target.value)} className="field-sizing-content" />
        ) : (
          <Input value={value} disabled={locked} onChange={(e) => onChange(e.target.value)} />
        )}
      </label>
    );
  if (typeof value === "number")
    return (
      <label className="grid grid-cols-[minmax(0,1fr)] gap-1.5 sm:grid-cols-[180px_minmax(0,1fr)] sm:items-center sm:gap-4">
        <span className="label">{label}</span>
        <Input type="number" value={value} disabled={locked} onChange={(e) => onChange(Number(e.target.value))} className="w-32" />
      </label>
    );
  if (typeof value === "boolean")
    return (
      <label className="flex items-center gap-3">
        <input type="checkbox" checked={value} disabled={locked} onChange={(e) => onChange(e.target.checked)} className="size-4 accent-ink" />
        <span className="label">{label}</span>
      </label>
    );
  if (Array.isArray(value))
    return (
      <fieldset className="min-w-0 space-y-3">
        {depth > 0 ? <legend className="label text-ink">{label}</legend> : null}
        <ol className={typeof value[0] === "object" ? "space-y-8" : "space-y-2.5"}>
          {value.map((item, i) => (
            <li key={i} className="flex gap-2">
              <div className="min-w-0 flex-1 rounded-sm border-l-2 border-line pl-4">
                <Node path={`${path}.${i}`} value={item} readOnly={readOnly} choices={choices} depth={depth + 1} onChange={(v) => onChange(value.map((x, j) => (j === i ? v : x)))} />
              </div>
              {!readOnly ? (
                <div className={`flex shrink-0 ${typeof item === "object" ? "flex-col" : "items-center"}`}>
                  <Button kind="quiet" size="sm" aria-label="Move up" disabled={i === 0} onClick={() => onChange([...value.slice(0, i - 1), value[i], value[i - 1], ...value.slice(i + 1)])}>
                    ↑
                  </Button>
                  <Button kind="quiet" size="sm" aria-label="Remove" onClick={() => onChange(value.filter((_, j) => j !== i))}>
                    ×
                  </Button>
                </div>
              ) : null}
            </li>
          ))}
        </ol>
        {!readOnly && blank !== undefined ? (
          <Button kind="quiet" size="sm" onClick={() => onChange([...value, structuredClone(blank)])}>
            + Add
          </Button>
        ) : null}
      </fieldset>
    );
  if (value && typeof value === "object")
    return (
      <fieldset className={`min-w-0 ${depth === 0 ? "space-y-4" : "space-y-3"}`}>
        {depth > 0 && !/^\d+$/.test(key) ? <legend className="label text-ink">{label}</legend> : null}
        {Object.entries(value).map(([k, v]) => (
          <Node key={k} path={`${path}.${k}`} value={v} readOnly={readOnly} choices={choices} depth={depth + 1} onChange={(nv) => onChange({ ...value, [k]: nv })} />
        ))}
      </fieldset>
    );
  return null;
}


type Props = {
  /** what's live now, by section */
  live: Record<string, Json>;
  /** where the changed sections go */
  save: (changed: Record<string, Json>, draft?: number) => { path: string; body: Record<string, unknown> };
  canEdit: boolean;
  /** what somebody who can't edit is told */
  locked: string;
  choices?: Choices;
  /** things that must be put right before it can be saved */
  check?: (now: Record<string, Json>) => string[];
};

export default function JsonForm({ live, save: where, canEdit, locked, choices, check }: Props) {
  const { overview: ov, refresh } = useStudio();
  const [now, setNow] = useState(() => structuredClone(live));
  const [draft, setDraft] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState<number | null>(null);
  const { fail, clear, show } = useProblem();
  const changed = Object.keys(now).filter((k) => JSON.stringify(now[k]) !== JSON.stringify(live[k]));
  const problems = changed.length ? (check?.(now) ?? []) : [];

  const save = async () => {
    setBusy(true);
    clear();
    try {
      const to = where(Object.fromEntries(changed.map((k) => [k, now[k]])), draft ?? undefined);
      const r = await api<{ draft: number }>(to.path, to.body);
      setDraft(r.draft);
      setSaved(r.draft);
      await refresh();
    } catch (e) {
      fail(e);
    }
    setBusy(false);
  };

  return (
    <div className="min-w-0 space-y-10">
      {!canEdit ? <Notice kind="note">{locked}</Notice> : null}
      {Object.entries(now).map(([k, v]) => (
        <section key={k} className="space-y-4">
          <h2 className="flex items-baseline gap-3">
            <span className="text-xl font-medium tracking-tight">{human(k)}</span>
            <span className="flex-1 border-b-[1.5px] border-dotted border-line-2" />
            {changed.includes(k) ? <span className="label text-blue">changed</span> : null}
          </h2>
          <Node path={k} value={v} readOnly={!canEdit} choices={choices} onChange={(nv) => setNow({ ...now, [k]: nv })} />
        </section>
      ))}
      {problems.length ? <Notice problems={problems}>Before it can be saved</Notice> : null}
      {canEdit ? (
        <div className="sticky bottom-4 z-10 flex flex-wrap items-center gap-3 rounded-md bg-sheet/95 p-3 shadow-[0_0_0_1px_var(--color-line),0_20px_40px_-24px_rgb(48_36_22/0.5)] backdrop-blur">
          <Button onClick={save} busy={busy} disabled={!changed.length || !ov?.connected || problems.length > 0}>
            {draft ? `Save to draft #${draft}` : "Save as a draft"}
          </Button>
          <span className="text-sm text-ink-2" aria-live="polite">
            {saved ? (
              <>
                Saved to draft #{saved}.{" "}
                <Link href="/admin/review" className="link">
                  Review and publish
                </Link>
              </>
            ) : changed.length ? (
              `${changed.length} section${changed.length > 1 ? "s" : ""} changed`
            ) : (
              "No changes"
            )}
          </span>
          <span className="flex-1" />
          {changed.length ? (
            <Button kind="quiet" size="sm" onClick={() => setNow(structuredClone(live))}>
              Undo changes
            </Button>
          ) : null}
        </div>
      ) : null}
      {show}
    </div>
  );
}
