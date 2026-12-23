"use client";

import Link from "next/link";
import { useMemo, useState, type CSSProperties } from "react";
import { toneVars } from "@/lib/color";
import type { CourseData, Tone } from "@/lib/content-schema";
import { api, can, prefetch, type Overview } from "./client";
import { PageHead, useStudio } from "./Shell";
import { useProblem } from "./Auth";
import { Button, Input, Leader, Marker, Spinner, Swatch, type Mark } from "./ui";

// The studio's front page: the whole library as one contents page, in the same style readers see. Each row says
// where it stands (live, draft, planned, or what needs fixing). Point at a row to see more; click it to open it.

type Row = {
  key: string;
  title: string;
  mark: Mark;
  status: string;
  statusTone: string;
  href: string;
  /** a sentence under the title: the question a planned lesson will answer */
  note?: string;
  facts: [string, string, string?][];
};
type Part = { title: string; n: number; rows: Row[] };
type CourseView = { c: CourseData; live: number; total: number; parts: Part[] };

function build(ov: Overview): { courses: CourseView[]; attention: { title: string; href: string; tone: Tone; fixes: string[] }[] } {
  const draftFor = (path: string) => ov.drafts.find((d) => d.touches.includes(path));
  const attention: { title: string; href: string; tone: Tone; fixes: string[] }[] = [];
  const courses = ov.courses.map((c) => {
    let live = 0;
    let total = 0;
    const parts = c.modules.map((m, mi) => ({
      title: m.title,
      n: mi + 1,
      rows: m.lessons.map((s, si): Row => {
        total++;
        if (typeof s !== "string")
          return {
            key: `${c.slug}-${mi}-${si}`,
            title: s.planned,
            mark: "planned",
            status: "Planned",
            statusTone: "text-muted",
            href: `/admin/lesson?course=${c.slug}&part=${mi + 1}&slot=${si + 1}`,
            note: s.question,
            facts: [["Next", "Write it"]],
          };
        live++;
        const meta = ov.lessons[s];
        const h = ov.health[s];
        const failing = h?.rules.filter((r) => !r.ok) ?? [];
        const d = draftFor(`content/lessons/${s}.mdx`);
        if (failing.length) attention.push({ title: meta?.title ?? s, href: `/admin/lesson?slug=${s}`, tone: c.tone, fixes: failing.map((r) => `${r.label}: ${r.hint}`) });
        return {
          key: s,
          title: meta?.title ?? s,
          mark: d ? "draft" : failing.length ? "flag" : "live",
          status: d ? `Draft #${d.number}` : failing.length ? `${failing.length} to fix` : "Live",
          statusTone: d ? "text-blue" : failing.length ? "text-pen" : "text-ink",
          href: `/admin/lesson?slug=${s}`,
          facts: [
            ["House rules", `${(h?.rules.length ?? 0) - failing.length} / ${h?.rules.length ?? 0} pass`, failing.length ? "text-pen" : "text-green"],
            ["Words", h ? `${h.stats.words.toLocaleString("en")} · ${meta?.minutes} min` : "–"],
            ["Drawings", String(h ? h.stats.visuals + h.stats.labs : "–")],
            ["Updated", meta?.updated ?? meta?.published ?? "–"],
          ],
        };
      }),
    }));
    return { c, live, total, parts };
  });
  return { courses, attention };
}

export default function Contents() {
  const { overview: ov, user, refresh } = useStudio();
  const [view, setView] = useState<"contents" | "attention">("contents");
  const [peek, setPeek] = useState<{ row: Row; x: number; y: number; tone: Tone } | null>(null);
  const data = useMemo(() => (ov ? build(ov) : null), [ov]);
  if (!ov || !data) return <Spinner />;

  const lessons = Object.values(ov.lessons);
  const last = lessons.map((l) => l.updated ?? l.published).sort().at(-1);
  const planned = data.courses.reduce((n, c) => n + c.total - c.live, 0);
  const facts: [string, string, string?][] = [
    ["Live", String(lessons.length)],
    ["Needs attention", data.attention.length ? `${data.attention.length} · ${data.attention[0].title}` : "Nothing", data.attention.length ? "text-pen" : "text-green"],
    ["Drafts", String(ov.drafts.length)],
    ["Planned", String(planned)],
    ["Courses", String(ov.courses.length)],
    ["Last published", last ? new Date(last).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }) : "–"],
  ];

  const enter = (e: React.PointerEvent | React.FocusEvent, row: Row, tone: Tone) => {
    if (row.mark !== "planned") prefetch(`lesson?slug=${row.key}`);
    if ("pointerType" in e && e.pointerType !== "mouse") return;
    const r = (e.currentTarget as HTMLElement).getBoundingClientRect();
    const right = r.right + 316 < window.innerWidth;
    setPeek({ row, tone, x: right ? r.right + 16 : Math.max(8, r.left - 316), y: Math.min(r.top - 8, window.innerHeight - 220) });
  };

  return (
    <>
      <PageHead title="Studio." lede="The whole library as one contents page. Point at a row to see where it stands; click it to open it.">
        <div role="group" aria-label="View" className="mt-7 flex justify-center gap-3 font-mono text-xs uppercase tracking-label">
          {(
            [
              ["contents", "Contents"],
              ["attention", `Needs attention${data.attention.length ? ` ${data.attention.length}` : ""}`],
            ] as const
          ).map(([k, label], i) => (
            <span key={k} className="flex items-center gap-3">
              {i ? <span className="text-faint">·</span> : null}
              <button type="button" aria-pressed={view === k} onClick={() => setView(k)} className={`px-0.5 py-1 uppercase ${view === k ? "text-pen underline decoration-[1.5px] underline-offset-[7px]" : "text-ink-2 hover:text-ink"}`}>
                {label}
              </button>
            </span>
          ))}
        </div>
      </PageHead>

      <dl className="mx-auto mt-9 grid max-w-[760px] gap-x-14 gap-y-2.5 font-mono text-2xs uppercase tracking-label sm:grid-cols-2">
        {facts.map(([k, v, t]) => (
          <Leader key={k} k={k} v={v} tone={t} className="min-w-0 [&_dd]:truncate" />
        ))}
      </dl>

      {view === "attention" ? (
        <Attention items={data.attention} ov={ov} />
      ) : (
        <div className="mt-12 gap-12 border-t border-line pt-9 [column-width:300px] [columns:3_300px]">
          {data.courses.map(({ c, live, total, parts }) => (
            <div key={c.slug} style={toneVars(c.tone)}>
              {parts.map((p, pi) => (
                <section key={p.n} className="break-inside-avoid pb-6">
                  {pi === 0 ? (
                    <div className="flex items-center gap-2.5 pb-3">
                      <Swatch tone={c.tone} />
                      <h2 className="text-xl font-medium tracking-tight">
                        <Link href={`/admin/course?slug=${c.slug}`} className="text-ink no-underline hover:underline hover:decoration-tone-vivid hover:decoration-[1.5px] hover:underline-offset-[5px]">
                          {c.title}
                        </Link>
                      </h2>
                      <span className="flex-1" />
                      <span className="label">
                        {live} live · {total}
                      </span>
                    </div>
                  ) : null}
                  <h3 className="label flex items-center gap-2.5 text-ink-2">
                    <i className="size-2.5 rounded-[2.5px] bg-tone-vivid" aria-hidden="true" />
                    {p.n} · {p.title}
                  </h3>
                  <ol className="mt-1.5">
                    {p.rows.map((r) => (
                      <li key={r.key} className={`relative ${peek?.row.key === r.key ? "z-[61]" : ""}`}>
                        <Link
                          href={r.href}
                          onPointerEnter={(e) => enter(e, r, c.tone)}
                          onPointerLeave={() => setPeek(null)}
                          onFocus={(e) => enter(e, r, c.tone)}
                          onBlur={() => setPeek(null)}
                          className="group flex items-baseline gap-2 rounded-xs py-[5px] pl-5 text-ink no-underline"
                        >
                          <Marker mark={r.mark} className="absolute left-px top-[12px]" />
                          <span className={`toc-title-sm text-balance ${r.mark === "planned" ? "text-ink-2" : ""} group-hover:underline group-hover:decoration-tone-vivid group-hover:decoration-[1.5px] group-hover:underline-offset-[5px]`}>{r.title}</span>
                          <span aria-hidden="true" className="min-w-3 flex-1 border-b-[1.5px] border-dotted border-line-2" />
                          <span className={`shrink-0 font-mono text-2xs uppercase tracking-label ${r.statusTone}`}>{r.status}</span>
                        </Link>
                      </li>
                    ))}
                  </ol>
                  <PlanHere course={c} part={p.n} onDone={refresh} disabled={!ov.connected} />
                </section>
              ))}
            </div>
          ))}
          {can(user, "editor") ? (
            <section className="break-inside-avoid pb-6">
              <Link href="/admin/new-course" className="flex items-center gap-2.5 rounded-md border-[1.5px] border-dashed border-line-2 px-4 py-5 text-ink-2 no-underline hover:border-ink hover:text-ink">
                <i className="size-3.5 rounded-[4px] border-[1.5px] border-dashed border-current" aria-hidden="true" />
                <span className="text-xl font-medium tracking-tight">New course</span>
              </Link>
            </section>
          ) : null}
        </div>
      )}

      {/* the wash and the peek, as on the public contents pages */}
      <div aria-hidden="true" className={`pointer-events-none fixed inset-0 z-[60] bg-desk/[0.84] transition-opacity duration-300 motion-reduce:transition-none ${peek ? "opacity-100" : "opacity-0"}`} />
      {peek ? (
        <aside
          aria-hidden="true"
          className="pointer-events-none fixed z-[62] w-[300px] animate-pop motion-reduce:animate-none rounded-md bg-sheet p-3.5 shadow-[0_0_0_1px_var(--color-line),0_30px_56px_-24px_rgb(48_36_22/0.45)]"
          style={{ left: peek.x, top: peek.y, ...(toneVars(peek.tone) as CSSProperties) }}
        >
          <p className={`label ${peek.row.statusTone}`}>{peek.row.status}</p>
          <p className="mt-1.5 text-ui leading-snug">{peek.row.title}</p>
          {peek.row.note ? <p className="mt-1.5 text-sm leading-snug text-ink-2">{peek.row.note}</p> : null}
          <dl className="mt-3 grid gap-1.5 font-mono text-2xs uppercase tracking-label">
            {peek.row.facts.map(([k, v, t]) => (
              <Leader key={k} k={k} v={v} tone={t} />
            ))}
          </dl>
          <p className="label mt-3 text-ink">Click to open →</p>
        </aside>
      ) : null}
    </>
  );
}

/** "+ Plan a lesson here": a title and its question, saved as a draft. */
function PlanHere({ course, part, onDone, disabled }: { course: CourseData; part: number; onDone: () => Promise<void>; disabled: boolean }) {
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [question, setQuestion] = useState("");
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState<string | null>(null);
  const { fail, clear, show } = useProblem();
  if (!open)
    return (
      <button type="button" disabled={disabled} title={disabled ? "Connect GitHub to save" : undefined} onClick={() => setOpen(true)} className="label mt-1 pl-5 text-muted hover:text-ink disabled:hover:text-muted">
        {saved ? `Planned in draft #${saved}` : "+ Plan a lesson here"}
      </button>
    );
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    clear();
    try {
      const r = await api<{ draft: number }>("lesson/plan", { course: course.slug, part, title, question });
      setSaved(String(r.draft));
      setOpen(false);
      setTitle("");
      setQuestion("");
      await onDone();
    } catch (err) {
      fail(err);
    }
    setBusy(false);
  };
  return (
    <form onSubmit={submit} className="mt-2 space-y-2 pl-5">
      <Input aria-label="Working title" placeholder="Working title" value={title} onChange={(e) => setTitle(e.target.value)} autoFocus className="h-9 text-sm" />
      <Input aria-label="The question it will answer" placeholder="The question it will answer?" value={question} onChange={(e) => setQuestion(e.target.value)} className="h-9 text-sm" />
      {show}
      <div className="flex gap-2">
        <Button type="submit" size="sm" busy={busy} disabled={title.length < 3 || question.length < 8}>
          Plan it
        </Button>
        <Button kind="quiet" size="sm" onClick={() => setOpen(false)}>
          Cancel
        </Button>
      </div>
    </form>
  );
}

function Attention({ items, ov }: { items: { title: string; href: string; tone: Tone; fixes: string[] }[]; ov: Overview }) {
  return (
    <div className="mx-auto mt-12 max-w-[760px] border-t border-line pt-9">
      {!ov.connected ? (
        <section className="mb-9" style={toneVars("rose")}>
          <h2 className="flex items-center gap-2.5 text-lg font-medium">
            <Marker mark="flag" /> GitHub isn’t connected
          </h2>
          <p className="mt-1.5 pl-[17px] text-sm text-ink-2">
            You can read everything, but saving needs a GitHub token. An owner sets it once: <Link className="link" href="/admin/site#setup">see how</Link>.
          </p>
        </section>
      ) : null}
      {items.length === 0 ? <p className="text-center text-sm text-muted">Every live lesson passes the house rules.</p> : null}
      {items.map((a) => (
        <section key={a.href} className="mb-7" style={toneVars(a.tone)}>
          <h2 className="flex items-center gap-2.5 text-lg font-medium">
            <Marker mark="flag" />
            <Link href={a.href} className="text-ink no-underline hover:underline">
              {a.title}
            </Link>
          </h2>
          <ul className="mt-2 space-y-1 pl-[17px] text-sm text-ink-2">
            {a.fixes.map((f) => (
              <li key={f}>{f}</li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
