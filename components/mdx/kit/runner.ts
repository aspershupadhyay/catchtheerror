import { highlight } from "sugar-high";
import copy from "@/content/words.json";
import { sourceOf } from "@/components/mdx/Copy";
import { jobOf, type Box } from "@/lib/run-box";
import { fill } from "@/lib/words";

// What a Run button does. The code in the box becomes something you can type in, the program runs in a Python in the reader's own
// browser (public/python/worker.mjs), and what it prints takes the place of the lesson's output. It works on the page's own elements,
// so a page with twenty boxes is no heavier until one is pressed.

export type Showing = "idle" | "getting" | "running";
type Said = { kind: "getting" } | { kind: "running" } | { kind: "out"; text: string } | { kind: "err"; text: string } | { kind: "done"; id: number; error: string; ms: number } | { kind: "broken"; id: number; error: string };
type Live = { editor: HTMLTextAreaElement; out: HTMLElement; note: HTMLElement; again: HTMLButtonElement; first: string };

const t = copy.kit.run;
const live = new WeakMap<HTMLElement, Live>();
let worker: Worker | null = null;
let count = 0;
/** what's running now, and how to end it */
let busy: { box: HTMLElement; end: (say?: string) => void } | null = null;

// moving to another page ends what's running, and Python stays ready for the next one
if (typeof window !== "undefined") addEventListener("cte:leave", () => busy?.end());

const boxes = () => [...document.querySelectorAll<HTMLElement>("figure.code[data-py]")];
const codeOf = (box: HTMLElement) => live.get(box)?.editor.value ?? sourceOf(box.querySelector("pre code"));
const describe = (box: HTMLElement): Box => {
  const { file, after, run } = box.dataset;
  const has = run ? (JSON.parse(run) as { first?: boolean; files?: string[] }) : null;
  return { src: codeOf(box), file, after, runs: !!has, first: has?.first, files: has?.files };
};

const from = (box: HTMLElement) => ({ base: `/python/lib/${box.dataset.py}/`, sleeper: box.dataset.sleeper });
const thread = () => (worker ??= new Worker("/python/worker.mjs", { type: "module" }));

/** Gets Python going before the press, for somebody who's looking at a program with a mouse, or has run one before. */
export function warm(box: HTMLElement) {
  const libs = box.dataset.libs?.split(" ").filter(Boolean) ?? [];
  if (!worker || (!busy && libs.length)) thread().postMessage({ ...from(box), libs });
}
export const RAN = "ran-python";

export function press(box: HTMLElement, show: (now: Showing) => void) {
  const mine = busy?.box === box;
  busy?.end(mine ? t.stopped : undefined);
  if (mine) return;
  const all = boxes();
  const at = all.indexOf(box);
  const job = jobOf(all.map(describe), at);
  const ui = open(box, show);
  const id = ++count;
  let empty = true;
  const print = (text: string, wrong = false) => {
    if (empty) ui.out.replaceChildren();
    empty = false;
    const line = document.createElement("span");
    if (wrong) line.className = "wrong";
    line.textContent = `${text}\n`;
    ui.out.append(line);
  };
  const say = (text: string) => {
    ui.note.textContent = text;
  };
  const stop = () => {
    worker?.removeEventListener("message", hear);
    worker?.removeEventListener("error", fell);
    if (busy?.box === box) busy = null;
    show("idle");
  };
  /** ends the thread, and with it whatever is running: the only way out of a program that's stuck. Nothing it still has to say is heard */
  const kill = () => {
    const w = worker;
    stop();
    w?.terminate();
    worker = null;
  };
  const fell = () => {
    kill();
    say(t.broken);
  };
  const hear = ({ data }: MessageEvent<Said>) => {
    if (data.kind === "getting") return;
    if (data.kind === "running") {
      show("running");
      say(t.running);
    } else if (data.kind === "out" || data.kind === "err") print(data.text, data.kind === "err");
    else if (data.id === id) {
      stop();
      if (data.kind === "broken") return say(t.broken);
      if (data.error) print(data.error.trimEnd(), true);
      if (empty) ui.out.replaceChildren();
      say(data.error ? t.wrong : empty ? t.nothing : t.change);
    }
  };
  busy = {
    box,
    end: (why) => {
      kill();
      say(why ?? t.change);
    },
  };
  show("getting");
  const libs = box.dataset.libs?.split(" ").filter(Boolean) ?? [];
  say(fill(libs.length ? t.gettingWith : t.getting, { libs: libs.join(", ") }));
  const w = thread();
  w.addEventListener("message", hear);
  w.addEventListener("error", fell);
  w.postMessage({ id, ...from(box), job });
  try {
    localStorage.setItem(RAN, "1");
  } catch {
    /* a browser that keeps nothing: it's only slower */
  }
}

/** The first press: the code can be typed in from now on, and there's a place for what it prints. */
function open(box: HTMLElement, show: (now: Showing) => void): Live {
  const before = live.get(box);
  if (before) return before;
  const pre = box.querySelector("pre")!;
  const code = pre.querySelector("code")!;
  const first = sourceOf(code);
  const marks = [...code.querySelectorAll(".line")].map((l) => l.classList.contains("mark"));

  const editor = document.createElement("textarea");
  editor.value = first;
  editor.className = "code-edit";
  editor.spellcheck = false;
  editor.setAttribute("autocapitalize", "off");
  editor.setAttribute("autocomplete", "off");
  editor.setAttribute("autocorrect", "off");
  editor.setAttribute("wrap", "off");
  editor.setAttribute("aria-label", t.edit);
  // the coloured code stays where it is, and the letters you type lie exactly on it
  pre.classList.add("typing");
  pre.removeAttribute("tabindex");
  pre.append(editor);

  // the place for what it prints looks just like the lesson's own output, which stays in view until the program has something to say
  const shown = box.nextElementSibling?.matches(".code-out") ? box.nextElementSibling : null;
  const panel = document.createElement("div");
  panel.className = "code-live";
  const row = document.createElement("div");
  row.className = "code-out flex gap-4 border-t border-line px-5 py-3 font-mono text-code";
  const label = document.createElement("span");
  label.className = "flex-none pt-px text-2xs uppercase tracking-[0.08em] text-code-faint";
  label.textContent = shown?.querySelector("span")?.textContent ?? t.output;
  const out = document.createElement("samp");
  out.className = "min-w-0 overflow-x-auto whitespace-pre text-code-out";
  out.tabIndex = 0;
  out.textContent = shown?.querySelector("samp")?.textContent ?? "";
  row.append(label, out);
  shown?.setAttribute("hidden", "");
  const foot = document.createElement("p");
  const note = document.createElement("span");
  note.setAttribute("role", "status");
  const again = document.createElement("button");
  again.type = "button";
  again.textContent = t.reset;
  again.hidden = true;
  foot.append(note, again);
  panel.append(row, foot);
  box.append(panel);

  const paint = () => {
    const lines = editor.value.split("\n");
    const coloured = highlight(editor.value, { lang: "python" }).split("\n");
    const same = editor.value === first;
    code.innerHTML = lines
      .map((l, i) => `<span class="line${same && marks[i] ? " mark" : ""}">${l.trim() ? (coloured[i] ?? "").replace(/^<span class="sh__line">/, "").replace(/<\/span>$/, "") : " "}</span>`)
      .join("");
    again.hidden = same;
  };
  editor.addEventListener("input", paint);
  editor.addEventListener("keydown", (e) => type(e, editor, () => press(box, show)));
  again.addEventListener("click", () => {
    editor.value = first;
    paint();
    editor.focus();
  });
  const ui = { editor, out, note, again, first };
  live.set(box, ui);
  return ui;
}

/** Tab moves the code in, Enter keeps it where it is, and Ctrl or Cmd with Enter runs it. Escape and then Tab leaves. */
function type(e: KeyboardEvent, editor: HTMLTextAreaElement, run: () => void) {
  if (e.key === "Escape") return editor.blur();
  if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) {
    e.preventDefault();
    return run();
  }
  const { value, selectionStart: a, selectionEnd: z } = editor;
  const start = value.lastIndexOf("\n", a - 1) + 1;
  const put = (text: string) => {
    e.preventDefault();
    // as if it had been typed, so that undo still works
    if (!document.execCommand("insertText", false, text)) {
      editor.setRangeText(text, a, z, "end");
      editor.dispatchEvent(new Event("input"));
    }
  };
  if (e.key === "Tab" && !e.shiftKey && a === z) put("    ");
  if (e.key === "Enter" && a === z) {
    const line = value.slice(start, a);
    put(`\n${/^ */.exec(line)![0]}${/:\s*(#.*)?$/.test(line) ? "    " : ""}`);
  }
}
