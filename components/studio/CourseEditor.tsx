"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { toneVars } from "@/lib/color";
import { checkCourse, type CourseData, type CoverArt, type ModuleData, type Slot } from "@/lib/content-schema";
import { api, can, useLocation } from "./client";
import { ArtPicker, BookPreview, TonePicker } from "./BookPreview";
import { useProblem } from "./Auth";
import { PageHead, useStudio } from "./Shell";
import { useConfirm } from "./Confirm";
import { Button, Field, Input, Leader, Marker, Notice, Select, Spinner, TextArea } from "./ui";

// A course: its name and wording, its colour and cover, and its plan of parts and lessons. New or existing, saving
// makes (or adds to) a draft; nothing is live until it's published from Review.

const blank: CourseData = {
  slug: "",
  title: "",
  short: "",
  tagline: "",
  description: "",
  tone: "sky",
  cover: { art: "network" },
  modules: [{ title: "", blurb: "", lessons: [{ planned: "", question: "" }] }],
};

export default function CourseEditor() {
  const loc = useLocation();
  const { overview: ov, user, refresh } = useStudio();
  const slug = loc?.query.get("slug") ?? null;
  const isNew = !slug;
  const [course, setCourse] = useState<CourseData | null>(null);
  const [position, setPosition] = useState<number>(0);
  const [draft, setDraft] = useState<number | null>(null);
  const [saved, setSaved] = useState<{ draft: number; url: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const [touched, setTouched] = useState(false);
  const { fail, clear, show } = useProblem();
  const { confirm, dialog } = useConfirm();

  // the library refreshes in the background; once you've started editing, that never resets your work
  useEffect(() => {
    if (!loc || !ov || touched) return;
    if (isNew) {
      setCourse(structuredClone(blank));
      setPosition(ov.library.courses.length + 1);
      return;
    }
    const d = loc.query.get("draft");
    if (d) setDraft(Number(d));
    // the live copy first (instant), then the latest from GitHub if it's connected
    const live = ov.courses.find((c) => c.slug === slug);
    if (live) setCourse(structuredClone(live));
    if (ov.connected) api<CourseData>(`course?slug=${slug}${d ? `&draft=${d}` : ""}`).then((c) => setCourse(c), fail);
    setPosition(ov.library.courses.indexOf(slug!) + 1);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loc, ov, isNew, slug, fail]);

  const problems = useMemo(() => (course ? checkCourse({ ...course, slug: course.slug || "new-course" }) : []), [course]);
  if (!loc || !ov || !course) return <Spinner />;

  const editor = can(user, "editor");
  const set = (patch: Partial<CourseData>) => {
    setCourse({ ...course, ...patch });
    setTouched(true);
  };
  const setModule = (i: number, m: ModuleData | null) => {
    const modules = [...course.modules];
    if (m) modules[i] = m;
    else modules.splice(i, 1);
    set({ modules });
  };
  const move = <T,>(list: T[], i: number, d: number) => {
    const out = [...list];
    const [x] = out.splice(i, 1);
    out.splice(Math.max(0, Math.min(out.length, i + d)), 0, x);
    return out;
  };

  const save = async () => {
    setBusy(true);
    clear();
    try {
      let r: { draft: number; url: string };
      if (isNew) {
        r = await api("course/create", {
          ...course,
          slug: course.slug || undefined,
          art: course.cover.art,
          parts: course.modules.map((m) => ({ title: m.title, blurb: m.blurb, lessons: m.lessons.filter((l): l is { planned: string; question: string } => typeof l !== "string").map((l) => ({ title: l.planned, question: l.question })) })),
          position,
          draft: draft ?? undefined,
        });
      } else {
        r = await api("course/save", { slug, course, draft: draft ?? undefined });
        const was = ov.library.courses.indexOf(slug!) + 1;
        if (editor && position !== was) r = await api("course/move", { slug, position, draft: r.draft });
      }
      setDraft(r.draft);
      setSaved(r);
      setTouched(false);
      await refresh();
    } catch (e) {
      fail(e);
    }
    setBusy(false);
  };

  const remove = async () => {
    if (!(await confirm({ title: `Delete “${course.title}”?`, body: "It comes out of the library as a draft, which you can still discard before it’s published.", confirm: "Delete course", danger: true, type: slug ?? "" }))) return;
    setBusy(true);
    try {
      const r = await api<{ draft: number; url: string }>("course/delete", { slug, draft: draft ?? undefined });
      setSaved(r);
      await refresh();
    } catch (e) {
      fail(e);
    }
    setBusy(false);
  };

  const written = (s: Slot) => typeof s === "string";
  const lessonCount = course.modules.reduce((n, m) => n + m.lessons.length, 0);

  return (
    <div style={toneVars(course.tone)}>
      {dialog}
      <PageHead title={isNew ? "New course" : course.title || "Untitled course"} lede={isNew ? "Name it, give it a colour and a cover, and sketch its parts. Lessons are written one at a time afterwards." : undefined}>
        <p className="label mt-4">
          <Link href="/admin" className="link">
            Studio
          </Link>{" "}
          / {isNew ? "new course" : `/learn/${slug}`}
          {draft ? ` · continuing draft #${draft}` : ""}
        </p>
      </PageHead>

      <div className="mt-12 grid gap-12 border-t border-line pt-10 lg:grid-cols-[260px_minmax(0,1fr)]">
        {/* the book, as it will print, and the facts */}
        <aside className="lg:sticky lg:top-[calc(var(--studio-top)+32px)] lg:self-start">
          <BookPreview art={course.cover.art} tone={course.tone} title={course.short} kicker={`course ${String(position || 1).padStart(2, "0")}`} className="mx-auto w-48 drop-shadow-[0_18px_22px_rgb(48_36_22/0.28)] lg:w-full" />
          <dl className="mt-8 grid gap-2 font-mono text-2xs uppercase tracking-label">
            <Leader k="Parts" v={course.modules.length} />
            <Leader k="Lessons" v={`${course.modules.flatMap((m) => m.lessons).filter(written).length} written · ${lessonCount}`} />
            <Leader k="Address" v={`/learn/${course.slug || "…"}`} />
            <Leader k="Rules" v={problems.length ? `${problems.length} to fix` : "All pass"} tone={problems.length ? "text-pen" : "text-green"} />
          </dl>
        </aside>

        <div className="min-w-0 space-y-10">
          <section className="grid gap-5 sm:grid-cols-2">
            <Field label="Title" count={course.title.length} max={60} className="sm:col-span-2">
              {(id) => <Input id={id} value={course.title} onChange={(e) => set({ title: e.target.value })} placeholder="How the web works" className="h-12 text-lg" />}
            </Field>
            <Field label="Short name" count={course.short.length} max={16} hint="On the cover and in menus.">
              {(id, d) => <Input id={id} value={course.short} onChange={(e) => set({ short: e.target.value })} aria-describedby={d} placeholder="Web" />}
            </Field>
            {isNew ? (
              <Field label="Address" hint="Made from the short name if left empty. It can't change later.">
                {(id, d) => <Input id={id} value={course.slug} onChange={(e) => set({ slug: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "") })} aria-describedby={d} placeholder={course.short.toLowerCase().replace(/[^a-z0-9]+/g, "-")} className="font-mono" />}
              </Field>
            ) : (
              <Field label="Place in the library" hint={editor ? undefined : "Editors and owners reorder the library."}>
                {(id, d) => (
                  <Select id={id} value={position} onChange={(e) => (setPosition(Number(e.target.value)), setTouched(true))} disabled={!editor} aria-describedby={d}>
                    {ov.library.courses.map((_, i) => (
                      <option key={i} value={i + 1}>
                        {i + 1}
                      </option>
                    ))}
                  </Select>
                )}
              </Field>
            )}
            <Field label="Tagline" count={course.tagline.length} max={160} className="sm:col-span-2" hint="One line under the title on the course page.">
              {(id, d) => <Input id={id} value={course.tagline} onChange={(e) => set({ tagline: e.target.value })} aria-describedby={d} />}
            </Field>
            <Field label="Description" count={course.description.length} max={160} className="sm:col-span-2" hint="For search results and link previews. 40 to 160 characters.">
              {(id, d) => <TextArea id={id} rows={2} value={course.description} onChange={(e) => set({ description: e.target.value })} aria-describedby={d} />}
            </Field>
            {isNew ? (
              <Field label="Place in the library">
                {(id) => (
                  <Select id={id} value={position} onChange={(e) => setPosition(Number(e.target.value))}>
                    {Array.from({ length: ov.library.courses.length + 1 }, (_, i) => (
                      <option key={i} value={i + 1}>
                        {i + 1}
                        {i === ov.library.courses.length ? " (last)" : ""}
                      </option>
                    ))}
                  </Select>
                )}
              </Field>
            ) : null}
          </section>

          <section>
            <h2 className="label text-ink">Colour</h2>
            <div className="mt-3">
              <TonePicker value={course.tone} onChange={(tone) => set({ tone })} disabled={!editor} />
            </div>
            <h2 className="label mt-8 text-ink">Cover drawing</h2>
            {!editor ? <p className="mt-1 text-sm text-muted">Editors and owners choose colours and covers.</p> : null}
            <div className="mt-3">
              <ArtPicker value={course.cover.art} tone={course.tone} onChange={(art: CoverArt) => set({ cover: { art } })} disabled={!editor} />
            </div>
          </section>

          <section>
            <div className="flex items-baseline gap-3">
              <h2 className="label text-ink">The plan</h2>
              <span className="flex-1 border-b-[1.5px] border-dotted border-line-2" />
              <span className="label">1 to 6 parts · 1 to 8 lessons each</span>
            </div>
            <ol className="mt-4 space-y-8">
              {course.modules.map((m, i) => (
                <li key={i} className="rounded-md bg-sheet p-4 shadow-[inset_0_0_0_1px_var(--color-line)] sm:p-5">
                  <div className="flex items-center gap-2.5">
                    <i className="size-2.5 rounded-[2.5px] bg-tone-vivid" aria-hidden="true" />
                    <span className="label text-ink">Part {i + 1}</span>
                    <span className="flex-1" />
                    <Button kind="quiet" size="sm" disabled={i === 0} onClick={() => set({ modules: move(course.modules, i, -1) })} aria-label={`Move part ${i + 1} up`}>
                      ↑
                    </Button>
                    <Button kind="quiet" size="sm" disabled={i === course.modules.length - 1} onClick={() => set({ modules: move(course.modules, i, 1) })} aria-label={`Move part ${i + 1} down`}>
                      ↓
                    </Button>
                    <Button kind="quiet" size="sm" disabled={course.modules.length < 2 || m.lessons.some(written)} title={m.lessons.some(written) ? "Move its written lessons first" : undefined} onClick={() => setModule(i, null)}>
                      Remove
                    </Button>
                  </div>
                  <div className="mt-3 grid gap-3 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)]">
                    <Input aria-label={`Part ${i + 1} title`} placeholder="Part title" value={m.title} onChange={(e) => setModule(i, { ...m, title: e.target.value })} />
                    <Input aria-label={`Part ${i + 1} summary`} placeholder="One line on what it covers" value={m.blurb} onChange={(e) => setModule(i, { ...m, blurb: e.target.value })} />
                  </div>
                  <ol className="mt-4 space-y-2">
                    {m.lessons.map((l, j) => (
                      <li key={j} className="flex items-start gap-2.5">
                        <Marker mark={written(l) ? "live" : "planned"} className="mt-[17px]" />
                        {typeof l === "string" ? (
                          <p className="flex min-h-11 flex-1 items-center text-ui">
                            {ov.lessons[l]?.title ?? l}
                            <span className="label ml-2">written</span>
                          </p>
                        ) : (
                          <div className="grid flex-1 gap-2 sm:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)]">
                            <Input aria-label="Lesson title" placeholder="Working title" value={l.planned} onChange={(e) => setModule(i, { ...m, lessons: m.lessons.map((x, k) => (k === j ? { ...l, planned: e.target.value } : x)) })} />
                            <Input aria-label="The question it answers" placeholder="The question it will answer?" value={l.question} onChange={(e) => setModule(i, { ...m, lessons: m.lessons.map((x, k) => (k === j ? { ...l, question: e.target.value } : x)) })} />
                          </div>
                        )}
                        <div className="flex shrink-0">
                          <Button kind="quiet" size="sm" disabled={j === 0} onClick={() => setModule(i, { ...m, lessons: move(m.lessons, j, -1) })} aria-label="Move lesson up">
                            ↑
                          </Button>
                          <Button kind="quiet" size="sm" disabled={m.lessons.length < 2 || (written(l) && !editor)} onClick={() => setModule(i, { ...m, lessons: m.lessons.filter((_, k) => k !== j) })} aria-label="Remove lesson">
                            ×
                          </Button>
                        </div>
                      </li>
                    ))}
                  </ol>
                  <Button kind="quiet" size="sm" className="mt-2" disabled={m.lessons.length >= 8} onClick={() => setModule(i, { ...m, lessons: [...m.lessons, { planned: "", question: "" }] })}>
                    + Plan a lesson
                  </Button>
                </li>
              ))}
            </ol>
            <Button kind="line" size="sm" className="mt-4" disabled={course.modules.length >= 6} onClick={() => set({ modules: [...course.modules, { title: "", blurb: "", lessons: [{ planned: "", question: "" }] }] })}>
              + Add a part
            </Button>
          </section>

          <section className="sticky bottom-4 z-10 flex flex-wrap items-center gap-3 rounded-md bg-sheet/95 p-3 shadow-[0_0_0_1px_var(--color-line),0_20px_40px_-24px_rgb(48_36_22/0.5)] backdrop-blur">
            <Button onClick={save} busy={busy} disabled={!ov.connected || problems.length > 0 || (!touched && !isNew)}>
              {isNew ? "Create as a draft" : draft ? `Save to draft #${draft}` : "Save as a draft"}
            </Button>
            {problems.length ? <span className="text-sm text-pen">{problems.length} to fix: {problems[0]}</span> : !ov.connected ? <span className="text-sm text-muted">Saving needs GitHub connected.</span> : saved ? (
              <span className="text-sm text-ink-2">
                Saved to draft #{saved.draft}.{" "}
                <Link href="/admin/review" className="link">
                  Review and publish
                </Link>
              </span>
            ) : <span className="text-sm text-muted">Nothing goes live until it’s published.</span>}
          </section>
          {show}
          {problems.length > 1 && touched ? <Notice kind="note" problems={problems}>Still to fix</Notice> : null}

          {!isNew && can(user, "owner") ? (
            <section className="border-t border-line pt-8">
              <h2 className="label text-pen">Remove this course</h2>
              <p className="mt-1.5 text-sm text-ink-2">Takes it out of the library. Its written lessons stay and can go in another course. Saved as a draft, so it can still be discarded.</p>
              <Button kind="danger" size="sm" className="mt-3" onClick={remove} busy={busy} disabled={!ov.connected}>
                Remove course
              </Button>
            </section>
          ) : null}
        </div>
      </div>
    </div>
  );
}

