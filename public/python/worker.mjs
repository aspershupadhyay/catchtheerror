// The Python behind the Run buttons (components/mdx/kit/runner.ts). It's in a thread of its own, so the page never stands still, and
// ending the thread ends any program, even one that would go on for ever. Everything comes from this site, and nothing a reader types
// leaves their browser.
import { library, prepare, run } from "./box.mjs";

const say = (m) => postMessage(m);
const LINES = 2000; // a loop that never ends could otherwise fill the page
let lines = 0;
let silent = false;
const print = (kind) => (text) => {
  if (silent || ++lines > LINES) return;
  say({ kind, text: lines === LINES ? "…" : text });
};

const WORTH = 2000; // ms: about what waking Python up saves over starting it
/**
 * Python as it was right after it had started, put to sleep by scripts/runs.mjs. Waking it up takes a fraction of the time that starting it
 * does, but it's 6 MB. So on a line where fetching it would take longer than it saves, it's given up, and fetched later for the next time.
 */
async function asleep(url) {
  if (!globalThis.DecompressionStream || navigator.connection?.saveData) return null;
  const r = await fetch(url);
  if (!r.ok) return null;
  const all = Number(r.headers.get("content-length")) || 6.3e6;
  const from = performance.now();
  let here = 0;
  const watched = new TransformStream({
    transform(part, out) {
      here += part.length;
      const took = performance.now() - from;
      if (took > 400 && (took / here) * (all - here) > WORTH) throw new Error("slow");
      out.enqueue(part);
    },
  });
  return new Uint8Array(await new Response(r.body.pipeThrough(watched).pipeThrough(new DecompressionStream("gzip"))).arrayBuffer());
}
/** gets a file into the browser's cache, where whoever asks for it next finds it */
const keep = (url) => fetch(url).then((r) => r.arrayBuffer()).catch(() => null);

let python;
let later = () => {};
async function start(folder, sleeper) {
  const base = new URL(folder, location.href).href;
  // all at once, and not one after another
  for (const f of ["pyodide.asm.mjs", "pyodide.asm.wasm", "python_stdlib.zip"]) void keep(base + f);
  const slow = () => {
    later = () => {
      later = () => {};
      if (!navigator.connection?.saveData) void keep(base + sleeper);
    };
    return null;
  };
  const [{ loadPyodide }, memory] = await Promise.all([import(`${base}pyodide.mjs`), asleep(base + sleeper).catch(slow)]);
  const from = { indexURL: base, packageBaseUrl: base };
  let py = memory && (await loadPyodide({ ...from, _loadSnapshot: memory }).catch(() => null));
  if (!py) {
    // a browser that can't: start it the long way
    py = await loadPyodide(from);
    prepare(py);
  }
  py.setStdout({ batched: print("out") });
  py.setStderr({ batched: print("err") });
  return py;
}

/** Only getting ready: Python, and the libraries that the program somebody's looking at will ask for. */
async function ready(base, sleeper, libs) {
  const py = await (python ??= start(base, sleeper)).catch(() => (python = undefined));
  if (py && libs.length) await library(py, libs).catch(() => null); // the program asks for them itself, and says so if they don't come
}

addEventListener("message", async ({ data: { id, base, sleeper, libs, job } }) => {
  if (!job) return void ready(base, sleeper, libs);
  try {
    say({ kind: "getting" });
    const [py, ...files] = await Promise.all([
      (python ??= start(base, sleeper)),
      ...job.fetch.map(async (name) => {
        const r = await fetch(`/lessons/${name}`);
        if (!r.ok) throw new Error(`${name} isn't there (${r.status})`);
        return { name: name.replace(/^(shop-helper|bakery)\//, ""), data: new Uint8Array(await r.arrayBuffer()) };
      }),
    ]);
    lines = 0;
    const t = performance.now();
    const error = await run(py, { files: [...files, ...job.files], boxes: job.boxes }, { quiet: (on) => ((silent = on), on || say({ kind: "running" })) });
    say({ kind: "done", id, error, ms: performance.now() - t });
    later();
  } catch (e) {
    python = undefined; // the next press tries again from the start
    say({ kind: "broken", id, error: String(e?.message ?? e) });
  }
});
