"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { api, can, useApi } from "./client";
import { useProblem } from "./Auth";
import { PageHead, useStudio } from "./Shell";
import { Button, Input, Leader, Notice, Spinner, TextArea } from "./ui";

// The site's own text (content/site.json): its name and tagline, the menu, the footer, the channels and the lesson
// readers start with. The form is drawn from the file itself, so a new setting there shows up here with no code.
// Owners edit; everyone else reads. Below it, the studio's own setup: GitHub and email.

type Json = string | number | boolean | null | Json[] | { [k: string]: Json };
const human = (k: string) => k.replace(/([a-z])([A-Z])/g, "$1 $2").replace(/[_-]/g, " ").replace(/^./, (c) => c.toUpperCase());
const LOCKED = new Set(["site.url"]);

function blankLike(v: Json): Json {
  if (typeof v === "string") return "";
  if (typeof v === "number") return 0;
  if (typeof v === "boolean") return false;
  if (Array.isArray(v)) return [];
  if (v && typeof v === "object") return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, blankLike(x)]));
  return null;
}

function Node({ path, value, onChange, readOnly, depth = 0 }: { path: string; value: Json; onChange: (v: Json) => void; readOnly: boolean; depth?: number }) {
  const key = path.split(".").at(-1)!;
  const label = /^\d+$/.test(key) ? `${Number(key) + 1}` : human(key);
  const locked = readOnly || LOCKED.has(path);
  if (typeof value === "string")
    return (
      <label className="grid gap-1.5 sm:grid-cols-[180px_minmax(0,1fr)] sm:items-start sm:gap-4">
        <span className="label pt-3">{label}</span>
        {value.length > 70 ? (
          <TextArea rows={2} value={value} disabled={locked} onChange={(e) => onChange(e.target.value)} className="field-sizing-content" />
        ) : (
          <Input value={value} disabled={locked} onChange={(e) => onChange(e.target.value)} />
        )}
      </label>
    );
  if (typeof value === "number")
    return (
      <label className="grid gap-1.5 sm:grid-cols-[180px_minmax(0,1fr)] sm:items-center sm:gap-4">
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
      <fieldset className="space-y-3">
        {depth > 0 ? <legend className="label text-ink">{label}</legend> : null}
        <ol className="space-y-3">
          {value.map((item, i) => (
            <li key={i} className="flex gap-2">
              <div className="min-w-0 flex-1 rounded-sm border-l-2 border-line pl-4">
                <Node path={`${path}.${i}`} value={item} readOnly={readOnly} depth={depth + 1} onChange={(v) => onChange(value.map((x, j) => (j === i ? v : x)))} />
              </div>
              {!readOnly ? (
                <div className="flex shrink-0 flex-col">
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
        {!readOnly && value.length ? (
          <Button kind="quiet" size="sm" onClick={() => onChange([...value, blankLike(value[0])])}>
            + Add
          </Button>
        ) : null}
      </fieldset>
    );
  if (value && typeof value === "object")
    return (
      <fieldset className={depth === 0 ? "space-y-4" : "space-y-3"}>
        {depth > 0 && !/^\d+$/.test(key) ? <legend className="label text-ink">{label}</legend> : null}
        {Object.entries(value).map(([k, v]) => (
          <Node key={k} path={`${path}.${k}`} value={v} readOnly={readOnly} depth={depth + 1} onChange={(nv) => onChange({ ...value, [k]: nv })} />
        ))}
      </fieldset>
    );
  return null;
}

export default function SiteSettings() {
  const { overview: ov, user, refresh } = useStudio();
  const [site, setSite] = useState<Record<string, Json> | null>(null);
  const [draft, setDraft] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState<number | null>(null);
  const state = useApi<{ mail: boolean; github: boolean }>("state");
  const { fail, clear, show } = useProblem();
  useEffect(() => {
    if (ov && !site) setSite(structuredClone(ov.site) as Record<string, Json>);
  }, [ov, site]);
  if (!ov || !site) return <Spinner />;
  const owner = can(user, "owner");
  const changed = Object.keys(site).filter((k) => JSON.stringify(site[k]) !== JSON.stringify((ov.site as Record<string, Json>)[k]));

  const save = async () => {
    setBusy(true);
    clear();
    try {
      const r = await api<{ draft: number }>("site", { patch: Object.fromEntries(changed.map((k) => [k, site[k]])), draft: draft ?? undefined });
      setDraft(r.draft);
      setSaved(r.draft);
      await refresh();
    } catch (e) {
      fail(e);
    }
    setBusy(false);
  };

  return (
    <>
      <PageHead title="Site" lede="The site’s own words: its name, the menu, the footer, the channels and where readers start. Counts are worked out from the library, never typed." />
      <div className="mx-auto mt-12 grid max-w-[1000px] gap-12 border-t border-line pt-9 lg:grid-cols-[minmax(0,1fr)_280px]">
        <div className="min-w-0 space-y-10">
          {!owner ? <Notice kind="note">Only an owner changes the site’s own text. You can read it here.</Notice> : null}
          {Object.entries(site).map(([k, v]) => (
            <section key={k} className="space-y-4">
              <h2 className="flex items-baseline gap-3">
                <span className="text-xl font-medium tracking-tight">{human(k)}</span>
                <span className="flex-1 border-b-[1.5px] border-dotted border-line-2" />
                {changed.includes(k) ? <span className="label text-blue">changed</span> : null}
              </h2>
              {k === "startLesson" && typeof v === "string" ? (
                <label className="grid gap-1.5 sm:grid-cols-[180px_minmax(0,1fr)] sm:items-center sm:gap-4">
                  <span className="label">The first lesson</span>
                  <select value={v} disabled={!owner} onChange={(e) => setSite({ ...site, [k]: e.target.value })} className="h-11 rounded-sm bg-sheet px-3 shadow-[inset_0_0_0_1px_var(--color-line-2)]">
                    {Object.values(ov.lessons).map((l) => (
                      <option key={l.slug} value={l.slug}>
                        {l.title}
                      </option>
                    ))}
                  </select>
                </label>
              ) : (
                <Node path={k} value={v} readOnly={!owner} onChange={(nv) => setSite({ ...site, [k]: nv })} />
              )}
            </section>
          ))}
          {owner ? (
            <div className="sticky bottom-4 z-10 flex flex-wrap items-center gap-3 rounded-md bg-sheet/95 p-3 shadow-[0_0_0_1px_var(--color-line),0_20px_40px_-24px_rgb(48_36_22/0.5)] backdrop-blur">
              <Button onClick={save} busy={busy} disabled={!changed.length || !ov.connected}>
                {draft ? `Save to draft #${draft}` : "Save as a draft"}
              </Button>
              <span className="text-sm text-ink-2">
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
                <Button kind="quiet" size="sm" onClick={() => setSite(structuredClone(ov.site) as Record<string, Json>)}>
                  Undo changes
                </Button>
              ) : null}
            </div>
          ) : null}
          {show}
        </div>

        <aside id="setup" className="scroll-mt-24 lg:sticky lg:top-[calc(var(--spacing-header)+32px)] lg:self-start">
          <h2 className="label text-ink">Setting up</h2>
          <dl className="mt-3 grid gap-1.5 font-mono text-2xs uppercase tracking-label">
            <Leader k="GitHub" v={ov.connected ? "Connected" : "Not connected"} tone={ov.connected ? "text-green" : "text-pen"} />
            <Leader k="Email" v={state.data?.mail ? "On" : "Not set up"} tone={state.data?.mail ? "text-green" : "text-pen"} />
            <Leader k="Two-factor" v="Required" tone="text-green" />
          </dl>
          <div className="mt-5 space-y-3 text-sm text-ink-2">
            <p>
              <b className="font-medium text-ink">GitHub</b> lets the studio save drafts. Make a fine-grained token for this repository only, with Contents and Pull requests set to read and write, and Checks to read-only, then run:
            </p>
            <pre className="overflow-x-auto rounded-sm bg-sheet-2 p-3 font-mono text-2xs">npx wrangler secret put GITHUB_TOKEN</pre>
            <p>
              <b className="font-medium text-ink">Email</b> sends password resets and invites, through Resend. Verify the domain there, then:
            </p>
            <pre className="overflow-x-auto rounded-sm bg-sheet-2 p-3 font-mono text-2xs">npx wrangler secret put RESEND_API_KEY</pre>
            <p className="text-muted">Without email, invites give you a link to pass on yourself. Step by step: docs/admin.md.</p>
          </div>
        </aside>
      </div>
    </>
  );
}
