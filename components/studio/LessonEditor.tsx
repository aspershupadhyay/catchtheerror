"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { toneVars } from "@/lib/color";
import { checkLessonMeta, COVER_ARTS, LEARNS, LEVELS, TEMPLATE_NAMES, TONES, type CourseData, type CoverArt, type LessonMeta, type Template, type Tone } from "@/lib/content-schema";
import { checkDrawings } from "@/lib/drawings/check";
import type { Drawings } from "@/lib/drawings/spec";
import { AREAS, checkTerm, termId, TERMS, type TermRow } from "@/lib/glossary";
import { BLOCKS, houseRules, lessonStats, starter, TEMPLATES } from "@/lib/lesson-rules";
import { api, cached, load, useLocation } from "./client";
import { BookPreview } from "./BookPreview";
import { DrawingsEditor } from "./DrawingsEditor";
import { useProblem } from "./Auth";
import { useStudio } from "./Shell";
import { Button, Field, Input, Leader, Marker, Notice, Select, Spinner, TextArea } from "./ui";

// A lesson, laid out as the reader meets it: the title, the description, the question and the belief it corrects,
// then the text, with every building block a click away. The course's contents sit on the left; the house rules are
// checked on the right as you type. Saving makes (or adds to) a draft.

/** a lesson as the server sends it: its settings and text, its drawings, and what its own words mean */
type Whole = { meta: LessonMeta; body: string | null; drawings?: Drawings; terms?: TermRow[] };
type Meta = Omit<LessonMeta, "published" | "updated"> & { published?: string; updated?: string };
const empty = (title = "", question = ""): Meta => ({
  slug: "",
  title,
  line: "",
  picture: "",
  words: [],
  seo: "",
  description: "",
  question,
  answer: "",
  learn: ["", ""],
  template: "idea",
  minutes: 5,
  level: "Starter",
});

export default function LessonEditor() {
  const loc = useLocation();
  const { overview: ov, refresh } = useStudio();
  const [meta, setMeta] = useState<Meta | null>(null);
  const [body, setBody] = useState("");
  const [where, setWhere] = useState<{ course: CourseData; part: number; slot: number } | null>(null);
  const [draft, setDraft] = useState<number | null>(null);
  const [saved, setSaved] = useState<number | null>(null);
  const [readOnly, setReadOnly] = useState(false);
  const [drawings, setDrawings] = useState<Drawings>({});
  const [had, setHad] = useState<Drawings>({}); // the drawings as they were, to know which went
  const [terms0, setTerms0] = useState<TermRow[]>([]); // what the lesson's words mean on this draft
  const [added, setAdded] = useState<TermRow[]>([]); // words the glossary gets with this lesson
  const [typed, setTyped] = useState<string | null>(null); // the words as they're being typed, before they're ids
  const [busy, setBusy] = useState(false);
  const [dirty, setDirty] = useState(false);
  const area = useRef<HTMLTextAreaElement>(null);
  const touched = useRef(false);
  const { fail, clear, show } = useProblem();

  const slug = loc?.query.get("slug") ?? null;
  const isNew = !slug;

  useEffect(() => {
    // the library refreshes in the background; once you've started editing, that never resets your work
    if (!loc || !ov || touched.current) return;
    const d = loc.query.get("draft");
    if (d) setDraft(Number(d));
    if (slug) {
      const course = ov.courses.find((c) => c.modules.some((m) => m.lessons.includes(slug)));
      if (course) {
        const part = course.modules.findIndex((m) => m.lessons.includes(slug));
        setWhere({ course, part: part + 1, slot: course.modules[part].lessons.indexOf(slug) + 1 });
      }
      const live = ov.lessons[slug];
      if (live) setMeta(live);
      if (!ov.connected) setReadOnly(true);
      // the lesson opens at once from the cache (warmed when you pointed at it), then refreshes unless you've started typing
      const path = `lesson?slug=${slug}${d ? `&draft=${d}` : ""}`;
      const open = (l: Whole) => {
        setMeta(l.meta);
        setBody(l.body ?? "");
        setDrawings(l.drawings ?? {});
        setHad(l.drawings ?? {});
        setTerms0(l.terms ?? []);
      };
      const hit = cached<Whole>(path);
      if (hit) open(hit);
      load<Whole>(path).then((l) => {
        if (!touched.current) open(l);
      }, fail);
      return;
    }
    const course = ov.courses.find((c) => c.slug === loc.query.get("course"));
    const part = Number(loc.query.get("part") ?? 1);
    const slot = Number(loc.query.get("slot") ?? 0);
    const planned = course?.modules[part - 1]?.lessons[slot - 1];
    if (course) setWhere({ course, part, slot });
    const p = planned && typeof planned !== "string" ? planned : null;
    setMeta({ ...empty(p?.planned, p?.question), cover: course ? { art: course.cover.art, tone: course.tone, title: "", kicker: "" } : undefined });
    setBody(starter("idea"));
  }, [loc, ov, slug, fail]);

  // leaving with unsaved work asks first
  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  const rules = useMemo(() => (meta ? houseRules(meta, body) : []), [meta, body]);
  const stats = useMemo(() => lessonStats(body), [body]);
  // an untitled cover is left off when saving, so it isn't a problem here either
  const problems = useMemo(
    () =>
      meta
        ? [
            ...checkLessonMeta({ ...meta, cover: meta.cover?.title ? meta.cover : undefined, slug: meta.slug || "new-lesson", published: meta.published ?? "2026-01-01" }),
            ...added.filter((t) => meta.words.includes(termId(t.term))).flatMap(checkTerm),
            ...meta.words.filter((id) => ![...added, ...terms0, ...TERMS].some((t) => termId(t.term) === id)).map((id) => `“${id}” isn’t in the glossary yet: say what it means`),
            ...checkDrawings(drawings, body),
          ]
        : [],
    [meta, added, terms0, drawings, body],
  );
  if (!loc || !ov || !meta) return <Spinner />;

  const row = (id: string) => [...added, ...terms0, ...TERMS].find((t) => termId(t.term) === id);
  const terms = typed ?? meta.words.map((id) => row(id)?.term ?? id).join("\n");
  // words nobody has explained yet: they're explained here, and go into the glossary with the lesson
  const spelled = new Map((typed ?? "").split("\n").map((w) => [termId(w), w.trim()]));
  const unknown = meta.words.filter((id) => ![...terms0, ...TERMS].some((t) => termId(t.term) === id));
  const explain = (id: string, p: Partial<TermRow>) => {
    const was = added.find((t) => termId(t.term) === id) ?? { term: spelled.get(id) || id, area: "AI" as const, def: "" };
    setAdded([...added.filter((t) => termId(t.term) !== id), { ...was, ...p }]);
    touched.current = true;
    setDirty(true);
  };
  const tone: Tone = where?.course.tone ?? meta.cover?.tone ?? "sky";
  const set = (p: Partial<Meta>) => {
    setMeta({ ...meta, ...p });
    touched.current = true;
    setDirty(true);
  };
  const insert = (snippet: string) => {
    const el = area.current;
    const at = el ? el.selectionStart : body.length;
    const before = body.slice(0, at);
    const pad = before && !before.endsWith("\n\n") ? (before.endsWith("\n") ? "\n" : "\n\n") : "";
    const next = before + pad + snippet + body.slice(at);
    setBody(next);
    touched.current = true;
    setDirty(true);
    requestAnimationFrame(() => {
      el?.focus();
      const pos = (before + pad + snippet).length;
      el?.setSelectionRange(pos, pos);
    });
  };
  // another kind of lesson: an empty one is laid out again, one with words in it is left alone
  const kind = (template: Template) => {
    if (body === starter(meta.template)) setBody(starter(template));
    set({ template });
  };
  const failing = rules.filter((r) => !r.ok);
  const words = stats.words;

  const save = async () => {
    setBusy(true);
    clear();
    try {
      // everything on the form. The type makes a new setting that's missing here an error, not an edit that quietly goes nowhere
      const m: Omit<LessonMeta, "slug" | "published" | "updated"> = {
        title: meta.title,
        short: meta.short,
        line: meta.line,
        picture: meta.picture,
        words: meta.words,
        seo: meta.seo,
        description: meta.description,
        question: meta.question,
        answer: meta.answer,
        learn: meta.learn,
        template: meta.template,
        minutes: Number(meta.minutes),
        level: meta.level,
        ...(meta.cover?.title ? { cover: meta.cover } : {}),
      };
      const gone = Object.keys(had).filter((k) => !drawings[k]);
      const more = {
        ...(Object.keys(drawings).length || gone.length ? { drawings: { ...drawings, ...Object.fromEntries(gone.map((k) => [k, null])) } } : {}),
        ...(unknown.length ? { terms: added.filter((t) => unknown.includes(termId(t.term))) } : {}),
      };
      const r = isNew
        ? await api<{ draft: number }>("lesson/write", { course: where?.course.slug, part: where?.part, meta: { ...m, slug: meta.slug || undefined }, body, replace: where?.slot || undefined, draft: draft ?? undefined, ...more })
        : await api<{ draft: number }>("lesson/update", { slug, meta: m, body, draft: draft ?? undefined, ...more });
      setDraft(r.draft);
      setSaved(r.draft);
      setHad(drawings); // what's on the draft now, so taking one out later is noticed
      setDirty(false);
      await refresh();
    } catch (e) {
      fail(e);
    }
    setBusy(false);
  };

  const cover = meta.cover;

  return (
    <div style={toneVars(tone)}>
      {/* where you are, and the save state, as the lesson bar does for readers */}
      <div className="sticky top-[var(--studio-top)] z-40 -mx-gutter border-b border-line bg-desk/90 px-gutter backdrop-blur-md">
        <div className="flex h-14 items-center gap-3 overflow-hidden">
          <Link href="/admin" className="label shrink-0 text-ink-2 no-underline hover:text-ink">
            Studio
          </Link>
          {where ? <span className="hidden text-faint sm:inline">/</span> : null}
          {where ? (
            <Link href={`/admin/course?slug=${where.course.slug}`} className="label hidden min-w-0 items-center gap-2 truncate text-ink no-underline sm:flex">
              <i className="size-2.5 shrink-0 rounded-[3px] bg-tone-card ring-[1.5px] ring-tone-edge ring-inset" />
              {where.course.title}
            </Link>
          ) : null}
          <span className="text-faint">/</span>
          <span className="label truncate text-ink">{meta.short || meta.title || "New lesson"}</span>
          <span className="flex-1" />
          <span className={`label hidden shrink-0 sm:inline ${saved ? "text-green" : dirty ? "text-ink-2" : ""}`}>{saved ? `Saved · draft #${saved}` : dirty ? "Unsaved changes" : draft ? `Draft #${draft}` : isNew ? "New" : "Live"}</span>
          <Button size="sm" onClick={save} busy={busy} disabled={readOnly || !ov.connected || problems.length > 0 || !dirty} title={problems[0]}>
            Save draft{failing.length + problems.length ? <span className="font-mono text-2xs text-desk/70">{failing.length + problems.length} to fix</span> : null}
          </Button>
        </div>
        <span aria-hidden="true" className="absolute inset-x-0 -bottom-px h-0.5 origin-left bg-tone-vivid transition-transform duration-500" style={{ transform: `scaleX(${rules.length ? (rules.length - failing.length) / rules.length : 0})` }} />
      </div>

      <div className="grid gap-10 pt-8 xl:grid-cols-[230px_minmax(0,1fr)_270px]">
        {/* the course in miniature */}
        <aside aria-label="Course contents" className="hidden xl:block">
          {where ? (
            <>
              <p className="text-ui font-medium">{where.course.title}</p>
              {where.course.modules.map((m, i) => (
                <div key={i} className="mt-5">
                  <p className="label flex items-center gap-2 text-ink">
                    <span className="grid size-[18px] place-items-center rounded-[5px] bg-ink text-2xs text-desk">{i + 1}</span>
                    {m.title}
                  </p>
                  <ul className="mt-2 border-l-2 border-line pl-2">
                    {m.lessons.map((l, j) => {
                      const here = i + 1 === where.part && j + 1 === where.slot;
                      const title = typeof l === "string" ? (ov.lessons[l]?.title ?? l) : l.planned;
                      const href = typeof l === "string" ? `/admin/lesson?slug=${l}` : `/admin/lesson?course=${where.course.slug}&part=${i + 1}&slot=${j + 1}`;
                      return (
                        <li key={j}>
                          <Link href={href} aria-current={here ? "page" : undefined} className={`flex items-center gap-2.5 rounded-sm px-2 py-1.5 text-sm leading-snug no-underline ${here ? "bg-tone-card text-ink shadow-[inset_0_0_0_1px_var(--color-tone-edge)]" : typeof l === "string" ? "text-ink hover:bg-sheet" : "text-muted hover:bg-sheet"}`}>
                            <Marker mark={here ? "flag" : typeof l === "string" ? "live" : "planned"} />
                            <span className="line-clamp-2">{title}</span>
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              ))}
            </>
          ) : null}
        </aside>

        {/* the lesson, in the reader's order */}
        <main className="min-w-0 max-w-[720px] pb-24">
          {readOnly ? (
            <div className="mb-6">
              <Notice kind="note">GitHub isn’t connected, so this is the live lesson, read-only. Connect it to save changes.</Notice>
            </div>
          ) : null}
          <p className="label">{where ? `Part ${where.part} · ${where.course.modules[where.part - 1]?.title}` : "Lesson"}</p>
          <label className="mt-2 block">
            <span className="sr-only">Title</span>
            <textarea
              rows={1}
              value={meta.title}
              onChange={(e) => set({ title: e.target.value })}
              placeholder="The lesson’s title"
              className="head field-sizing-content block w-full resize-none bg-transparent text-h1 leading-tight outline-none placeholder:text-faint"
            />
          </label>
          <Field label="The line under the title" count={meta.line.length} max={95} className="mt-5">
            {(id) => <Input id={id} value={meta.line} onChange={(e) => set({ line: e.target.value })} placeholder="How fast something is changing, right now." />}
          </Field>
          <Field label="Words under the picture" hint="Shown under the picture until the lesson has a “hero” drawing of its own. Search engines always read it." count={meta.picture.length} max={160} className="mt-5">
            {(id, d) => <TextArea id={id} rows={2} value={meta.picture} onChange={(e) => set({ picture: e.target.value })} aria-describedby={d} className="field-sizing-content" placeholder="A taxi charges 3 to start and 2 for every kilometre." />}
          </Field>
          <Field label="Description" count={meta.description.length} max={160} className="mt-5">
            {(id) => <TextArea id={id} rows={2} value={meta.description} onChange={(e) => set({ description: e.target.value })} className="field-sizing-content text-lede text-ink-2" placeholder="What the reader gets, in one or two sentences. Shown in search results." />}
          </Field>

          <figure className="tone-field mt-7 rounded-lg p-5">
            <figcaption className="label flex items-center gap-2 text-[color:var(--tone-deep)]">
              <i className="size-2 rotate-[14deg] rounded-[2px] bg-tone-vivid" /> The question
            </figcaption>
            <textarea
              aria-label="The question this lesson answers"
              rows={1}
              value={meta.question}
              onChange={(e) => set({ question: e.target.value })}
              placeholder="What does the reader want to know?"
              className="field-sizing-content mt-2 block w-full resize-none bg-transparent text-xl leading-snug tracking-snug text-paper-ink outline-none placeholder:text-[color:var(--tone-deep)] placeholder:opacity-50"
            />
          </figure>

          <Field label="The short answer" hint="For search engines and AI assistants. Readers don’t see it." count={meta.answer.length} max={320} className="mt-6">
            {(id, d) => <TextArea id={id} rows={2} value={meta.answer} onChange={(e) => set({ answer: e.target.value })} aria-describedby={d} className="field-sizing-content" placeholder="The answer to the question, in a sentence or two." />}
          </Field>
          <fieldset className="mt-6">
            <legend className="label text-ink">Afterwards, you can</legend>
            <div className="mt-2 space-y-2">
              {meta.learn.map((x, i) => (
                <div key={i} className="flex items-center gap-1">
                  <Input aria-label={`Afterwards, you can, ${i + 1}`} value={x} maxLength={90} placeholder="explain what a token is" onChange={(e) => set({ learn: meta.learn.map((y, j) => (j === i ? e.target.value : y)) })} />
                  <Button kind="quiet" size="sm" aria-label={`Remove ${i + 1}`} disabled={meta.learn.length <= LEARNS[0]} onClick={() => set({ learn: meta.learn.filter((_, j) => j !== i) })}>
                    ×
                  </Button>
                </div>
              ))}
              <Button kind="quiet" size="sm" disabled={meta.learn.length >= LEARNS[1]} onClick={() => set({ learn: [...meta.learn, ""] })}>
                + Add one
              </Button>
            </div>
          </fieldset>

          <Field label="Words at the end" hint="The lesson’s own glossary: one word on a line. A word the glossary doesn’t have yet can be explained right here." className="mt-6">
            {(id, d) => <TextArea id={id} rows={4} value={terms} onChange={(e) => (setTyped(e.target.value), set({ words: e.target.value.split("\n").map(termId).filter(Boolean) }))} aria-describedby={d} className="field-sizing-content" placeholder={"Derivative\nSlope\nLimit"} />}
          </Field>

          {unknown.map((id) => {
            const t = added.find((x) => termId(x.term) === id);
            const word = t?.term ?? spelled.get(id) ?? id;
            return (
              <div key={id} className="mt-3 grid gap-2 sm:grid-cols-[minmax(0,1fr)_7.5rem]">
                <Field label={`What “${word}” means`} count={(t?.def ?? "").length} max={260}>
                  {(f) => <TextArea id={f} rows={2} value={t?.def ?? ""} readOnly={readOnly} onChange={(e) => explain(id, { def: e.target.value })} className="field-sizing-content" placeholder="In a sentence or two, for somebody who has never met it." />}
                </Field>
                <Field label="About">
                  {(f) => (
                    <Select id={f} value={t?.area ?? "AI"} onChange={(e) => explain(id, { area: e.target.value as TermRow["area"] })}>
                      {AREAS.map((a) => (
                        <option key={a}>{a}</option>
                      ))}
                    </Select>
                  )}
                </Field>
              </div>
            );
          })}

          <DrawingsEditor
            key={slug ?? "new"}
            drawings={drawings}
            disabled={readOnly}
            onInsert={insert}
            onChange={(d) => {
              setDrawings(d);
              touched.current = true;
              setDirty(true);
            }}
          />

          <div className="mt-8 flex items-baseline gap-3">
            <p className="label text-ink">The lesson</p>
            <span className="flex-1 border-b-[1.5px] border-dotted border-line-2" />
            <span className="label">
              {words.toLocaleString("en")} words · {stats.sections} sections
            </span>
          </div>
          <div role="toolbar" aria-label="Add a block" className="sticky top-[calc(var(--studio-top)+56px)] z-30 -mx-1 mt-3 flex flex-wrap gap-1.5 bg-desk/90 px-1 py-2 backdrop-blur">
            {BLOCKS.map((b) => (
              <button key={b.name} type="button" title={b.use} disabled={readOnly} onClick={() => insert(b.snippet)} className="chip hover:shadow-[inset_0_0_0_1px_var(--color-ink)] disabled:opacity-50">
                + {b.name}
              </button>
            ))}
          </div>
          <textarea
            ref={area}
            aria-label="Lesson text (Markdown with blocks)"
            value={body}
            readOnly={readOnly}
            onChange={(e) => (setBody(e.target.value), (touched.current = true), setDirty(true))}
            spellCheck
            className="field-sizing-content mt-2 block min-h-[60svh] w-full resize-y rounded-md bg-sheet p-5 font-mono text-code leading-[1.75] text-ink shadow-[inset_0_0_0_1px_var(--color-line-2)] outline-none focus:shadow-[inset_0_0_0_1.5px_var(--color-ink)]"
          />
          <p className="mt-2 text-sm text-muted">
            Markdown, plus the blocks above. Saving runs the site’s full build on the draft, so anything that wouldn’t render is caught before it can be published.
          </p>
          {show}
        </main>

        {/* the house rules, the settings, the cover */}
        <aside aria-label="Checks and settings" className="space-y-8 xl:sticky xl:top-[calc(var(--studio-top)+72px)] xl:max-h-[calc(100svh-var(--studio-top)-88px)] xl:self-start xl:overflow-y-auto xl:pb-6">
          <section>
            <p className="label text-ink">House rules</p>
            <ul className="mt-2.5">
              {rules.map((r) => (
                <li key={r.id} className="flex items-baseline gap-2.5 py-1 text-sm" title={r.ok ? undefined : r.hint}>
                  <i className={`size-2 shrink-0 rounded-[2px] ${r.ok ? "bg-green" : "rotate-[14deg] bg-red"}`} />
                  <span>{r.label}</span>
                  <span className="min-w-2 flex-1 border-b-[1.5px] border-dotted border-line-2" />
                  <span className={`label ${r.ok ? "text-green" : "text-pen"}`}>{r.ok ? "Pass" : "Fix"}</span>
                </li>
              ))}
            </ul>
            {failing[0] ? <p className="mt-2 text-sm text-ink-2">Next: {failing[0].hint}</p> : <p className="mt-2 text-sm text-green">Ready to publish once saved.</p>}
            {problems.length ? (
              <div className="mt-3">
                <Notice problems={problems}>Before it can be saved</Notice>
              </div>
            ) : null}
          </section>

          <section className="space-y-4">
            <p className="label text-ink">Settings</p>
            <Field label="Kind of lesson" hint={TEMPLATES[meta.template].use}>
              {(id, d) => (
                <Select id={id} value={meta.template} onChange={(e) => kind(e.target.value as Template)} aria-describedby={d}>
                  {TEMPLATE_NAMES.map((k) => (
                    <option key={k} value={k}>
                      {TEMPLATES[k].name}
                    </option>
                  ))}
                </Select>
              )}
            </Field>
            <Field label="Title in search results" count={meta.seo.length} max={60}>
              {(id) => <Input id={id} value={meta.seo} onChange={(e) => set({ seo: e.target.value })} placeholder={`${meta.title || "The topic"}: what it’s about`} />}
            </Field>
            <Field label="Short title" hint="Only if the title is too long for a menu." count={(meta.short ?? "").length} max={26}>
              {(id, d) => <Input id={id} value={meta.short ?? ""} onChange={(e) => set({ short: e.target.value || undefined })} aria-describedby={d} placeholder={meta.title} />}
            </Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Minutes" hint={`~${Math.max(1, Math.round(words / 200))} by length`}>
                {(id, d) => <Input id={id} type="number" min={1} max={60} value={meta.minutes} onChange={(e) => set({ minutes: Number(e.target.value) })} aria-describedby={d} />}
              </Field>
              <Field label="Level">
                {(id) => (
                  <Select id={id} value={meta.level} onChange={(e) => set({ level: e.target.value as Meta["level"] })}>
                    {LEVELS.map((l) => (
                      <option key={l}>{l}</option>
                    ))}
                  </Select>
                )}
              </Field>
            </div>
            {isNew ? (
              <Field label="Address" hint="Made from the title if empty.">
                {(id, d) => <Input id={id} value={meta.slug} onChange={(e) => set({ slug: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "") })} aria-describedby={d} className="font-mono" placeholder="dns" />}
              </Field>
            ) : (
              <dl className="grid gap-1.5 font-mono text-2xs uppercase tracking-label">
                <Leader k="Address" v={<span className="normal-case">/learn/{where?.course.slug}/{slug}</span>} />
                <Leader k="Published" v={meta.published ?? "–"} />
                <Leader k="Drawings" v={stats.visuals + stats.labs} />
              </dl>
            )}
          </section>

          <section>
            <p className="label text-ink">Cover</p>
            <div className="mt-3 flex gap-4">
              <BookPreview art={cover?.art ?? "plain"} tone={cover?.tone ?? tone} title={cover?.title || meta.title.split(/[ ,:]/)[0] || "…"} kicker={cover?.kicker || "…"} className="w-24 shrink-0 drop-shadow-[0_10px_14px_rgb(48_36_22/0.28)]" />
              <div className="min-w-0 flex-1 space-y-2">
                <Select aria-label="Cover drawing" value={cover?.art ?? "plain"} onChange={(e) => set({ cover: { ...(cover ?? { tone, title: "", kicker: "" }), art: e.target.value as CoverArt } })} className="h-9 text-sm">
                  {Object.keys(COVER_ARTS).map((a) => (
                    <option key={a}>{a}</option>
                  ))}
                </Select>
                <Select aria-label="Cover colour" value={cover?.tone ?? tone} onChange={(e) => set({ cover: { ...(cover ?? { art: "plain", title: "", kicker: "" }), tone: e.target.value as Tone } })} className="h-9 text-sm">
                  {TONES.map((t) => (
                    <option key={t}>{t}</option>
                  ))}
                </Select>
                <Input aria-label="Cover title" placeholder="Title (24)" maxLength={24} value={cover?.title ?? ""} onChange={(e) => set({ cover: { ...(cover ?? { art: "plain", tone }), title: e.target.value, kicker: cover?.kicker ?? "" } as Meta["cover"] })} className="h-9 text-sm" />
                <Input aria-label="Cover kicker" placeholder="Kicker (40)" maxLength={40} value={cover?.kicker ?? ""} onChange={(e) => set({ cover: { ...(cover ?? { art: "plain", tone, title: "" }), kicker: e.target.value } as Meta["cover"] })} className="h-9 text-sm" />
              </div>
            </div>
          </section>
          {saved ? (
            <Notice kind="ok">
              Saved to draft #{saved}. Its checks run now; publish it from{" "}
              <Link href="/admin/review" className="link">
                Review
              </Link>
              .
            </Notice>
          ) : null}
        </aside>
      </div>
    </div>
  );
}
