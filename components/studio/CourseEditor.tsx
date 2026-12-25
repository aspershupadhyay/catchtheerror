"use client";

import { ArrowDown, ArrowUp, Check, Plus, X } from "@phosphor-icons/react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import { toneVars } from "@/lib/color";
import {
  checkCourse,
  NEEDS_MAX,
  OUTCOMES,
  PLAN_LIMITS,
  SKETCHES,
  type CourseData,
  type CoverArt,
  type ModuleData,
  type Sketch as SketchName,
  type Slot,
} from "@/lib/content-schema";
import { api, can, useLocation } from "./client";
import { marks } from "@/lib/marks";
import { SHEET } from "@/lib/sketches";
import { ArtPicker, BookPreview, TonePicker } from "./BookPreview";
import { useProblem } from "./Auth";
import { PageHead, useStudio } from "./Shell";
import { useConfirm } from "./Confirm";
import {
  Button,
  Input,
  Leader,
  Marker,
  Row,
  Select,
  Sheet,
  Spinner,
  TextArea,
} from "./ui";

// A course: its name and wording, its colour and cover, and its plan of parts and lessons. New (/admin/new-course) or
// existing (/admin/course?slug=…), saving makes (or adds to) a draft; nothing is live until it's published from Review.
// The form is four steps, and the book beside it is drawn from what you type, so you see the cover as it will print.

const blank: CourseData = {
  slug: "",
  field: "",
  title: "",
  short: "",
  tagline: "",
  description: "",
  outcomes: ["", "", ""],
  start: "",
  tone: "sky",
  cover: { art: "network" },
  sketch: "flow",
  modules: [{ title: "", blurb: "", lessons: [{ planned: "", question: "" }] }],
};

/** The part with its extras changed. An empty one is left out of the file, so a plain part stays plain. */
function withExtras(m: ModuleData, change: Pick<ModuleData, "sketch" | "side" | "also">): ModuleData {
  const next = { ...m, ...change };
  for (const k of ["sketch", "side", "also"] as const) if (!next[k]) delete next[k];
  return next;
}

/** the drawings to choose from, each called by what it shows */
const DRAWINGS = (Object.entries(SKETCHES) as [SketchName, string][]).map(([k, what]) => (
  <option key={k} value={k}>
    {what}
  </option>
));

export default function CourseEditor({ fresh = false }: { fresh?: boolean }) {
  const loc = useLocation();
  const router = useRouter();
  const { overview: ov, user, refresh } = useStudio();
  const slug = fresh ? null : (loc?.query.get("slug") ?? null);
  const isNew = !slug;
  const [tried, setTried] = useState(false);
  // the old address for a new course
  useEffect(() => {
    if (!fresh && loc && !loc.query.get("slug"))
      router.replace("/admin/new-course");
  }, [fresh, loc, router]);
  const [course, setCourse] = useState<CourseData | null>(null);
  const [position, setPosition] = useState<number>(0);
  const [draft, setDraft] = useState<number | null>(null);
  const [saved, setSaved] = useState<{ draft: number; url: string } | null>(
    null,
  );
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
    if (ov.connected)
      api<CourseData>(`course?slug=${slug}${d ? `&draft=${d}` : ""}`).then(
        (c) => setCourse(c),
        fail,
      );
    setPosition(ov.library.courses.indexOf(slug!) + 1);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loc, ov, isNew, slug, fail]);

  const problems = useMemo(
    () =>
      course
        ? checkCourse({ ...course, slug: course.slug || "new-course" })
        : [],
    [course],
  );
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
    if (problems.length) {
      setTried(true);
      document
        .getElementById(stepOf(problems[0]))
        ?.scrollIntoView({ behavior: "smooth", block: "start" });
      return;
    }
    setBusy(true);
    clear();
    try {
      let r: { draft: number; url: string };
      if (isNew) {
        r = await api("course/create", {
          ...course,
          slug: course.slug || undefined,
          art: course.cover.art,
          parts: course.modules.map((m) => ({
            title: m.title,
            blurb: m.blurb,
            sketch: m.sketch,
            side: m.side,
            also: m.also,
            lessons: m.lessons
              .filter(
                (l): l is { planned: string; question: string } =>
                  typeof l !== "string",
              )
              .map((l) => ({ title: l.planned, question: l.question })),
          })),
          position,
          draft: draft ?? undefined,
        });
      } else {
        r = await api("course/save", {
          slug,
          course,
          draft: draft ?? undefined,
        });
        const was = ov.library.courses.indexOf(slug!) + 1;
        if (editor && position !== was)
          r = await api("course/move", { slug, position, draft: r.draft });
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
    if (
      !(await confirm({
        title: `Delete “${course.title}”?`,
        body: "It comes out of the library as a draft, which you can still discard before it’s published.",
        confirm: "Delete course",
        danger: true,
        type: slug ?? "",
      }))
    )
      return;
    setBusy(true);
    try {
      const r = await api<{ draft: number; url: string }>("course/delete", {
        slug,
        draft: draft ?? undefined,
      });
      setSaved(r);
      await refresh();
    } catch (e) {
      fail(e);
    }
    setBusy(false);
  };

  const written = (s: Slot) => typeof s === "string";
  const lessonCount = course.modules.reduce((n, m) => n + m.lessons.length, 0);
  // each rule the course must pass belongs to one step; a step is done when none of its rules fail
  const steps = [
    { id: "name", title: "Name it" },
    { id: "look", title: "Colour and cover" },
    { id: "ends", title: "Where it gets you" },
    { id: "plan", title: "Sketch the plan" },
  ].map((st) => ({
    ...st,
    left: problems.filter((p) => stepOf(p) === st.id).length,
  }));
  const editLesson = (
    i: number,
    m: ModuleData,
    j: number,
    patch: Partial<{ planned: string; question: string }>,
  ) =>
    setModule(i, {
      ...m,
      lessons: m.lessons.map((x, k) =>
        k === j && typeof x !== "string" ? { ...x, ...patch } : x,
      ),
    });

  return (
    <div style={toneVars(course.tone)}>
      {dialog}
      <PageHead
        title={isNew ? "New course" : course.title || "Untitled course"}
        lede={
          isNew
            ? "Name it, pick its colour and cover, and sketch its parts. Lessons are written one at a time afterwards."
            : undefined
        }
      >
        <p className="label mt-4">
          <Link href="/admin" className="link">
            Studio
          </Link>{" "}
          / {isNew ? "new course" : `/learn/${slug}`}
          {draft ? ` · continuing draft #${draft}` : ""}
        </p>
      </PageHead>

      <div className="mt-12 grid gap-12 border-t border-line pt-10 lg:grid-cols-[264px_minmax(0,1fr)] lg:gap-14">
        {/* the book as it will print, the steps, and the facts */}
        <aside className="lg:sticky lg:top-[calc(var(--studio-top)+32px)] lg:self-start">
          <div className="relative grid place-items-center overflow-hidden rounded-lg bg-tone-wash px-8 pb-7 pt-9 shadow-[inset_0_0_0_1px_var(--color-line)] transition-colors duration-300">
            <span
              aria-hidden="true"
              className="absolute inset-x-10 bottom-6 h-6 rounded-[50%] bg-tone-deep/25 blur-xl"
            />
            <BookPreview
              art={course.cover.art}
              tone={course.tone}
              title={course.short}
              kicker={`course ${String(position || 1).padStart(2, "0")}`}
              className="relative w-32 drop-shadow-[0_14px_18px_rgb(48_36_22/0.25)] sm:w-40 lg:w-[176px]"
            />
            <p className="label relative mt-5 text-tone-deep">As it will print</p>
          </div>

          <nav aria-label="Steps" className="mt-7 hidden lg:block">
            <ol>
              {steps.map((st, i) => {
                const done = st.left === 0;
                return (
                  <li key={st.id} className="relative pb-5 pl-10 last:pb-0">
                    {i < steps.length - 1 ? (
                      <span
                        aria-hidden="true"
                        className={`absolute bottom-0 left-[11px] top-6 w-0.5 ${done ? "bg-tone-vivid" : "bg-line-2"}`}
                      />
                    ) : null}
                    <span
                      aria-hidden="true"
                      className={`absolute left-0 top-0 grid size-6 place-items-center rounded-[6px] font-mono text-2xs leading-none transition-colors ${done ? "bg-tone-vivid text-white" : "bg-ink text-desk"}`}
                    >
                      {done ? <Check size={13} weight="bold" /> : i + 1}
                    </span>
                    <a
                      href={`#${st.id}`}
                      className="block text-ui leading-6 text-ink no-underline hover:underline"
                    >
                      {st.title}
                    </a>
                    <span
                      className={`block text-sm ${done ? "text-muted" : "text-ink-2"}`}
                    >
                      {done ? "Done" : `${st.left} to fix`}
                    </span>
                  </li>
                );
              })}
            </ol>
          </nav>

          <dl className="mt-7 hidden gap-2 border-t border-line pt-5 font-mono lg:grid text-2xs uppercase tracking-label">
            <Leader k="Parts" v={course.modules.length} />
            <Leader
              k="Lessons"
              v={`${course.modules.flatMap((m) => m.lessons).filter(written).length} written · ${lessonCount}`}
            />
            <Leader
              k="Address"
              v={`/learn/${course.slug || (isNew ? slugOf(course.short) || "…" : "…")}`}
            />
          </dl>
        </aside>

        <div className="min-w-0 space-y-14">
          <Step
            id="name"
            n={1}
            title="Name it"
            lede="How the course reads on its page, in menus and in search results."
          >
            <Sheet>
              <Row
                label="Field"
                hint={
                  editor
                    ? "The subject it’s listed under."
                    : "Editors and owners move courses."
                }
              >
                {(id, d) => (
                  <Select
                    id={id}
                    value={course.field}
                    onChange={(e) => set({ field: e.target.value })}
                    disabled={!editor}
                    aria-describedby={d}
                    className="sm:max-w-[300px]"
                  >
                    {course.field ? null : <option value="">Choose one</option>}
                    {ov.library.fields.map((f) => (
                      <option key={f.slug} value={f.slug}>
                        {f.title}
                      </option>
                    ))}
                  </Select>
                )}
              </Row>
              <Row
                label="Title"
                hint="The course page’s heading."
                count={course.title.length}
                max={60}
              >
                {(id, d) => (
                  <Input
                    id={id}
                    value={course.title}
                    onChange={(e) => set({ title: e.target.value })}
                    aria-describedby={d}
                    placeholder="Untitled course"
                    className="pr-16 text-lg"
                  />
                )}
              </Row>
              <Row
                label="Short name"
                hint="On the cover and in menus."
                count={course.short.length}
                max={16}
              >
                {(id, d) => (
                  <Input
                    id={id}
                    value={course.short}
                    onChange={(e) => set({ short: e.target.value })}
                    aria-describedby={d}
                    placeholder="One or two words"
                    className="pr-16"
                  />
                )}
              </Row>
              {isNew ? (
                <Row
                  label="Address"
                  hint="Made from the short name if left empty. It can’t change later."
                >
                  {(id, d) => (
                    <div className="field-box flex h-11 items-center overflow-hidden pl-3">
                      <span className="shrink-0 font-mono text-code text-muted">
                        /learn/
                      </span>
                      <input
                        id={id}
                        value={course.slug}
                        onChange={(e) =>
                          set({
                            slug: e.target.value
                              .toLowerCase()
                              .replace(/[^a-z0-9-]/g, ""),
                          })
                        }
                        aria-describedby={d}
                        placeholder={slugOf(course.short) || "web"}
                        className="h-full min-w-0 flex-1 bg-transparent pr-3 font-mono text-code text-ink"
                      />
                    </div>
                  )}
                </Row>
              ) : null}
              <Row
                label="Tagline"
                hint="One line under the title on the course page."
                count={course.tagline.length}
                max={160}
              >
                {(id, d) => (
                  <Input
                    id={id}
                    value={course.tagline}
                    onChange={(e) => set({ tagline: e.target.value })}
                    aria-describedby={d}
                    placeholder="What it gets you, in a line"
                    className="pr-16"
                  />
                )}
              </Row>
              <Row
                label="Description"
                hint="For search results and link previews. 40 to 160 characters."
                count={course.description.length}
                max={160}
              >
                {(id, d) => (
                  <TextArea
                    id={id}
                    rows={3}
                    value={course.description}
                    onChange={(e) => set({ description: e.target.value })}
                    aria-describedby={d}
                    placeholder="Two sentences on what it covers and who it’s for"
                    className="pr-16"
                  />
                )}
              </Row>
              <Row
                label="Place in the library"
                hint={
                  editor
                    ? "Where it sits on the shelf."
                    : "Editors and owners reorder the library."
                }
              >
                {(id, d) => (
                  <Select
                    id={id}
                    value={position}
                    onChange={(e) => (
                      setPosition(Number(e.target.value)),
                      setTouched(true)
                    )}
                    disabled={!editor}
                    aria-describedby={d}
                    className="sm:max-w-[220px]"
                  >
                    {Array.from(
                      { length: ov.library.courses.length + (isNew ? 1 : 0) },
                      (_, i) => (
                        <option key={i} value={i + 1}>
                          {i + 1}
                          {isNew && i === ov.library.courses.length
                            ? " (last)"
                            : ""}
                        </option>
                      ),
                    )}
                  </Select>
                )}
              </Row>
            </Sheet>
          </Step>

          <Step
            id="look"
            n={2}
            title="Colour and cover"
            lede={
              editor
                ? "The drawing is what readers see beside the course. The colour and the cover are for its book here in the studio."
                : "Editors and owners choose colours and covers."
            }
          >
            <Sheet>
              <Row label="Colour" stack>
                {() => (
                  <TonePicker
                    value={course.tone}
                    onChange={(tone) => set({ tone })}
                    disabled={!editor}
                  />
                )}
              </Row>
              <Row label="Cover drawing" stack>
                {() => (
                  <ArtPicker
                    value={course.cover.art}
                    tone={course.tone}
                    onChange={(art: CoverArt) => set({ cover: { art } })}
                    disabled={!editor}
                  />
                )}
              </Row>
              <Row label="Its drawing" hint="Shown wherever the course is listed.">
                {(id, d) => (
                  <div className="flex flex-wrap items-center gap-5">
                    <Select id={id} value={course.sketch} disabled={!editor} onChange={(e) => set({ sketch: e.target.value as SketchName })} aria-describedby={d}>
                      {DRAWINGS}
                    </Select>
                    <span className="block w-[150px]">
                      <svg key={course.sketch} className="sketch now" viewBox={`0 0 ${SHEET.w} ${SHEET.h}`} aria-hidden="true" dangerouslySetInnerHTML={{ __html: marks(course.sketch) }} />
                    </span>
                  </div>
                )}
              </Row>
            </Sheet>
          </Step>

          <Step
            id="ends"
            n={3}
            title="Where it gets you"
            lede="What somebody can do at the end, and what they need before they start. Say only what the lessons teach."
          >
            <Sheet>
              <Row
                label="By the end, you can"
                hint={`${OUTCOMES[0]} to ${OUTCOMES[1]}, each finishing the sentence.`}
              >
                {(id, d) => (
                  <div className="space-y-2">
                    {course.outcomes.map((o, i) => (
                      <div key={i} className="flex items-center gap-1">
                        <Input
                          id={i ? undefined : id}
                          aria-label={i ? `By the end, you can, ${i + 1}` : undefined}
                          aria-describedby={i ? undefined : d}
                          value={o}
                          maxLength={90}
                          placeholder="write a query that joins two tables"
                          onChange={(e) =>
                            set({
                              outcomes: course.outcomes.map((x, j) =>
                                j === i ? e.target.value : x,
                              ),
                            })
                          }
                        />
                        <IconButton
                          label={`Remove ${i + 1}`}
                          disabled={course.outcomes.length <= OUTCOMES[0]}
                          onClick={() =>
                            set({
                              outcomes: course.outcomes.filter((_, j) => j !== i),
                            })
                          }
                        >
                          <X size={15} />
                        </IconButton>
                      </div>
                    ))}
                    <Button
                      kind="quiet"
                      size="sm"
                      className="-ml-2.5"
                      disabled={course.outcomes.length >= OUTCOMES[1]}
                      onClick={() => set({ outcomes: [...course.outcomes, ""] })}
                    >
                      <Plus size={14} /> Add one
                    </Button>
                  </div>
                )}
              </Row>
              <Row
                label="What you need first"
                hint="Before lesson one."
                count={course.start.length}
                max={160}
              >
                {(id, d) => (
                  <Input
                    id={id}
                    value={course.start}
                    onChange={(e) => set({ start: e.target.value })}
                    aria-describedby={d}
                    placeholder="Nothing. A browser is enough."
                    className="pr-16"
                  />
                )}
              </Row>
              <Row label="Courses to take first" hint={`Up to ${NEEDS_MAX}, only the ones straight before it. Readers see them under the title.`}>
                {(id, d) => (
                  <div id={id} role="group" aria-label="Courses to take first" aria-describedby={d} className="flex flex-wrap gap-x-5 gap-y-1">
                    {ov.courses
                      .filter((c) => c.slug !== slug)
                      .map((c) => {
                        const needs = course.needs ?? [];
                        const on = needs.includes(c.slug);
                        return (
                          <label key={c.slug} className="flex min-h-9 items-center gap-2 text-sm">
                            <input
                              type="checkbox"
                              checked={on}
                              disabled={!on && needs.length >= NEEDS_MAX}
                              onChange={() => {
                                const next = on ? needs.filter((x) => x !== c.slug) : [...needs, c.slug];
                                set({ needs: next.length ? next : undefined });
                              }}
                            />
                            {c.title}
                          </label>
                        );
                      })}
                  </div>
                )}
              </Row>
            </Sheet>
          </Step>

          <Step
            id="plan"
            n={4}
            title="Sketch the plan"
            lede={`1 to ${PLAN_LIMITS.parts} parts, 1 to ${PLAN_LIMITS.lessons} lessons each. A planned lesson is a short working title and the question it will answer.`}
          >
            <ol className="space-y-5">
              {course.modules.map((m, i) => (
                <li key={i}>
                  <Sheet>
                    <div className="flex items-center gap-2 px-5 pb-1 pt-4 sm:px-6">
                      <i
                        className="size-2.5 rounded-[2.5px] bg-tone-vivid"
                        aria-hidden="true"
                      />
                      <span className="label text-ink">Part {i + 1}</span>
                      <span className="flex-1" />
                      <IconButton
                        label={`Move part ${i + 1} up`}
                        disabled={i === 0}
                        onClick={() =>
                          set({ modules: move(course.modules, i, -1) })
                        }
                      >
                        <ArrowUp size={15} />
                      </IconButton>
                      <IconButton
                        label={`Move part ${i + 1} down`}
                        disabled={i === course.modules.length - 1}
                        onClick={() =>
                          set({ modules: move(course.modules, i, 1) })
                        }
                      >
                        <ArrowDown size={15} />
                      </IconButton>
                      <IconButton
                        label={
                          m.lessons.some(written)
                            ? "Move its written lessons first"
                            : `Remove part ${i + 1}`
                        }
                        disabled={
                          course.modules.length < 2 || m.lessons.some(written)
                        }
                        onClick={() => setModule(i, null)}
                      >
                        <X size={15} />
                      </IconButton>
                    </div>
                    <div className="grid gap-3 px-5 pb-4 pt-2 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)] sm:px-6">
                      <Input
                        aria-label={`Part ${i + 1} title`}
                        placeholder="The topic, like Transformers"
                        value={m.title}
                        onChange={(e) =>
                          setModule(i, { ...m, title: e.target.value })
                        }
                      />
                      <Input
                        aria-label={`Part ${i + 1} summary`}
                        placeholder="One line on what it covers"
                        value={m.blurb}
                        onChange={(e) =>
                          setModule(i, { ...m, blurb: e.target.value })
                        }
                      />
                      <div className="flex items-center gap-4 sm:col-span-2">
                        <Select aria-label={`Part ${i + 1}, its drawing`} value={m.sketch ?? ""} onChange={(e) => setModule(i, withExtras(m, { sketch: (e.target.value || undefined) as SketchName | undefined }))}>
                          <option value="">None of its own</option>
                          {DRAWINGS}
                        </Select>
                        <label className="flex min-h-11 flex-none items-center gap-2 text-ui">
                          <input
                            type="checkbox"
                            className="size-4 accent-ink"
                            checked={!!m.side}
                            onChange={(e) =>
                              setModule(i, withExtras(m, { side: e.target.checked }))
                            }
                          />
                          Optional
                        </label>
                      </div>
                      <Input
                        // a part that moves or goes takes its field with it
                        key={m.also?.join() ?? ""}
                        className="sm:col-span-2"
                        aria-label={`Part ${i + 1}, lessons from other courses`}
                        placeholder="Lessons from other courses, by slug: attention, embeddings"
                        defaultValue={m.also?.join(", ") ?? ""}
                        onBlur={(e) => {
                          const also = e.target.value.split(/[\s,]+/).filter(Boolean);
                          setModule(i, withExtras(m, { also: also.length ? also : undefined }));
                        }}
                      />
                    </div>
                    <ol className="space-y-2 bg-sheet-2/50 px-5 py-4 sm:px-6">
                      {m.lessons.map((l, j) => (
                        <li key={j} className="flex items-start gap-3">
                          <Marker
                            mark={written(l) ? "live" : "planned"}
                            className="mt-[19px]"
                          />
                          {typeof l === "string" ? (
                            <p className="flex min-h-11 flex-1 items-center text-ui">
                              {ov.lessons[l]?.title ?? l}
                              <span className="label ml-2">written</span>
                            </p>
                          ) : (
                            <div className="grid flex-1 gap-2 sm:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)]">
                              <Input
                                aria-label={`Part ${i + 1}, lesson ${j + 1} title`}
                                placeholder="Working title"
                                value={l.planned}
                                onChange={(e) =>
                                  editLesson(i, m, j, {
                                    planned: e.target.value,
                                  })
                                }
                              />
                              <Input
                                aria-label={`Part ${i + 1}, lesson ${j + 1} question`}
                                placeholder="The question it will answer?"
                                value={l.question}
                                onChange={(e) =>
                                  editLesson(i, m, j, {
                                    question: e.target.value,
                                  })
                                }
                              />
                            </div>
                          )}
                          <div className="mt-1 flex shrink-0">
                            <IconButton
                              label="Move lesson up"
                              disabled={j === 0}
                              onClick={() =>
                                setModule(i, {
                                  ...m,
                                  lessons: move(m.lessons, j, -1),
                                })
                              }
                            >
                              <ArrowUp size={15} />
                            </IconButton>
                            <IconButton
                              label="Remove lesson"
                              disabled={
                                m.lessons.length < 2 || (written(l) && !editor)
                              }
                              onClick={() =>
                                setModule(i, {
                                  ...m,
                                  lessons: m.lessons.filter((_, k) => k !== j),
                                })
                              }
                            >
                              <X size={15} />
                            </IconButton>
                          </div>
                        </li>
                      ))}
                      <li>
                        <Button
                          kind="quiet"
                          size="sm"
                          className="-ml-2.5"
                          disabled={m.lessons.length >= PLAN_LIMITS.lessons}
                          onClick={() =>
                            setModule(i, {
                              ...m,
                              lessons: [
                                ...m.lessons,
                                { planned: "", question: "" },
                              ],
                            })
                          }
                        >
                          <Plus size={14} /> Plan a lesson
                        </Button>
                      </li>
                    </ol>
                  </Sheet>
                </li>
              ))}
            </ol>
            <Button
              kind="line"
              size="sm"
              className="mt-5"
              disabled={course.modules.length >= PLAN_LIMITS.parts}
              onClick={() =>
                set({
                  modules: [
                    ...course.modules,
                    {
                      title: "",
                      blurb: "",
                      lessons: [{ planned: "", question: "" }],
                    },
                  ],
                })
              }
            >
              <Plus size={14} /> Add a part
            </Button>
          </Step>

          <section className="sticky bottom-4 z-10 flex flex-wrap items-center gap-3 rounded-lg bg-sheet/90 p-2.5 pl-4 shadow-[0_0_0_1px_var(--color-line),0_20px_40px_-24px_rgb(48_36_22/0.5)] backdrop-blur-md">
            {show ? <div className="w-full">{show}</div> : null}
            <p className="min-w-0 flex-1 text-sm" aria-live="polite">
              {!ov.connected ? (
                <span className="text-muted">
                  Saving needs GitHub connected.
                </span>
              ) : saved && !touched ? (
                <span className="text-ink-2">
                  Saved to draft #{saved.draft}.{" "}
                  <Link href="/admin/review" className="link">
                    Review and publish
                  </Link>
                </span>
              ) : problems.length ? (
                <span className={tried ? "text-pen" : "text-ink-2"}>
                  <span className="font-mono text-2xs uppercase tracking-label">
                    {problems.length} to fix
                  </span>
                  <span className={tried ? "" : "text-muted"}> · {cap(problems[0])}</span>
                </span>
              ) : (
                <span className="flex items-center gap-1.5 text-ink-2">
                  <Check size={14} weight="bold" className="text-green" />{" "}
                  Ready. Nothing goes live until it’s published.
                </span>
              )}
            </p>
            <Button
              onClick={save}
              busy={busy}
              disabled={!ov.connected || (!touched && !isNew)}
            >
              {isNew
                ? "Create as a draft"
                : draft
                  ? `Save to draft #${draft}`
                  : "Save as a draft"}
            </Button>
          </section>

          {!isNew && can(user, "editor") ? (
            <section className="border-t border-line pt-8">
              <h2 className="label">Archive</h2>
              <label className="mt-1.5 flex items-start gap-2 text-sm text-ink-2">
                <input
                  type="checkbox"
                  className="mt-1"
                  checked={!!course.archived}
                  onChange={(e) => set({ archived: e.target.checked || undefined })}
                />
                Put this course away. Nothing on the site lists it any more, and its lessons stay at their addresses. Untick it to bring
                the course back. Saved with the rest of your changes.
              </label>
            </section>
          ) : null}

          {!isNew && can(user, "owner") ? (
            <section className="border-t border-line pt-8">
              <h2 className="label text-pen">Remove this course</h2>
              <p className="mt-1.5 text-sm text-ink-2">
                Takes it out of the library. Its written lessons stay and can go
                in another course. Saved as a draft, so it can still be
                discarded.
              </p>
              <Button
                kind="danger"
                size="sm"
                className="mt-3"
                onClick={remove}
                busy={busy}
                disabled={!ov.connected}
              >
                Remove course
              </Button>
            </section>
          ) : null}
        </div>
      </div>
    </div>
  );
}

const slugOf = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
/** Which step a rule from checkCourse belongs to, to scroll there. */
const stepOf = (problem: string) =>
  /^(part|a course has)/.test(problem)
    ? "plan"
    : /^(tone|cover|drawing)/.test(problem)
      ? "look"
      : /^what you/.test(problem)
        ? "ends"
        : "name";

function Step({
  id,
  n,
  title,
  lede,
  children,
}: {
  id: string;
  n: number;
  title: string;
  lede?: string;
  children: ReactNode;
}) {
  return (
    <section
      id={id}
      aria-labelledby={`${id}-h`}
      className="scroll-mt-[calc(var(--studio-top)+24px)]"
    >
      <p className="label">Step {n} of 4</p>
      <h2 id={`${id}-h`} className="head mt-1.5 text-h2">
        {title}
      </h2>
      {lede ? (
        <p className="mt-1.5 max-w-[560px] text-sm text-muted">{lede}</p>
      ) : null}
      <div className="mt-5">{children}</div>
    </section>
  );
}

function IconButton({
  label,
  children,
  ...rest
}: {
  label: string;
  children: ReactNode;
  disabled?: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      {...rest}
      className="grid size-9 place-items-center rounded-[7px] text-muted transition-colors hover:bg-sheet-2 hover:text-ink disabled:pointer-events-none disabled:opacity-35"
    >
      {children}
    </button>
  );
}
