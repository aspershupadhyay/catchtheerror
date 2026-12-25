// Finds out which code boxes a reader can run. Every ```python box is run in the Python that a browser gets (Pyodide), and one that prints
// what the lesson shows gets a Run button: its name goes in content/runs.json. Nobody has to mark anything in a lesson.
//
//   node --no-warnings scripts/runs.mjs                lessons whose code has changed (part of every build)
//   node --no-warnings scripts/runs.mjs loops sorting  those lessons
//   node --no-warnings scripts/runs.mjs --all          all of them, after a new version of Pyodide
//   … --why                                            and say what's wrong with the ones that don't run
//
// Then it puts that Python in public/python/lib/<version>/, with only the libraries that some box needs.
import { createHash } from "node:crypto";
import { copyFileSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { registerHooks } from "node:module";
import { availableParallelism } from "node:os";
import { join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { gunzipSync, gzipSync } from "node:zlib";
import { isMainThread, parentPort, Worker } from "node:worker_threads";

const root = join(import.meta.dirname, "..");
registerHooks({ resolve: (name, context, next) => next(name.startsWith("@/") ? pathToFileURL(join(root, `${name.slice(2)}.ts`)).href : name, context) });
const { codeHash, jobOf } = await import("../lib/run-box.ts");

const PY = join(root, "node_modules/pyodide");
const WHEELS = join(root, "node_modules/.cache/python");
const FILES = join(root, "public/lessons");
const OUT = join(root, "content/runs.json");
const SLOWEST = 12_000; // milliseconds here. A phone takes several times as long, and nobody waits for a minute
const { version } = JSON.parse(readFileSync(join(PY, "package.json"), "utf8"));
const lock = JSON.parse(readFileSync(join(PY, "pyodide-lock.json"), "utf8"));

const { READY } = await import("../public/python/box.mjs");
/** Python right after it has started, asleep. Its name says what it knows, so it's fetched again only when that changes */
const SLEEPER = `asleep-${codeHash(READY)}.gz`;
const asleep = join(WHEELS, `${version}-${SLEEPER}`);

const option = (meta, name) => new RegExp(`\\b${name}=("[^"]*"|\\S+)`).exec(meta)?.[1].replaceAll('"', "") ?? null;
const tidy = (s) => s.replace(/^\n+|\n+$/g, "").split("\n").map((l) => l.trimEnd()).join("\n");

/** A lesson's Python boxes, in order, each with what the lesson says it prints. */
function boxesOf(slug) {
  const text = readFileSync(join(root, `content/lessons/${slug}.mdx`), "utf8");
  const fences = [...text.matchAll(/^```(\w+)([^\n]*)\n([\s\S]*?)^```[ \t]*$/gm)];
  const boxes = fences.flatMap((m, i) => {
    if (!/^py(thon)?$/.test(m[1])) return [];
    const next = fences[i + 1];
    const shown = next?.[1] === "output" && !text.slice(m.index + m[0].length, next.index).trim() ? next[3] : null;
    return [{ src: m[3].replace(/\n$/, ""), file: option(m[2], "file"), after: option(m[2], "after"), no: option(m[2], "run") === "no", loose: /\bloose\b/.test(m[2]), shown }];
  });
  return { text, boxes, of: codeHash(boxes.map((b) => JSON.stringify(b)).join("\n")) };
}

if (!isMainThread) {
  const { loadPyodide } = await import(pathToFileURL(join(PY, "pyodide.mjs")).href);
  const { run } = await import("../public/python/box.mjs");
  let out = "";
  let silent = false;
  mkdirSync(WHEELS, { recursive: true });
  // woken up from the same sleep as in a browser, so that what's tested is what happens
  const py = await loadPyodide({ packageCacheDir: WHEELS, _loadSnapshot: new Uint8Array(gunzipSync(readFileSync(asleep))) });
  py.setStdout({ batched: (s) => void (silent || (out += `${s}\n`)) });
  py.setStderr({ batched: () => {} });
  const find = py.runPython("import pyodide.code; pyodide.code.find_imports");
  const codeOf = (job) => job.boxes.flatMap((x) => [...x.before.map((y) => y.src), x.src]);
  const all = readdirSync(FILES, { recursive: true }).filter((f) => statSync(join(FILES, f)).isFile());
  parentPort.on("message", async ({ slug, skip }) => {
    const { text, boxes } = boxesOf(slug);
    // what a reader would have by now: the files the lesson names, the shop's (AI engineering) and the programs written for it so far
    const shop = /\/lessons\/shop|["/]shop\//.test(text);
    const near = all.filter((f) => (shop && f.startsWith("shop/")) || (!f.includes("/") && (f.endsWith(".txt") || f.startsWith(slug) || text.includes(`"${f}"`))) || text.includes(`/lessons/${f}`));
    const named = (f) => f.replace(/^(shop-helper|bakery)\//, ""); // these lie next to the program, and not in a folder
    if (shop) near.push(...all.filter((f) => f.startsWith("shop-helper/") && f.endsWith(".py")));
    const page = boxes.map((b) => ({ ...b, runs: false }));
    for (const [i, b] of boxes.entries()) {
      if (b.no || skip.includes(i)) {
        parentPort.postMessage({ i, why: b.no ? "run=no" : "took too long, or needed too much memory" });
        continue;
      }
      parentPort.postMessage({ at: i });
      let why = "";
      // on its own first, and if that doesn't work, after the boxes above it
      for (const first of i ? [false, true] : [false]) {
        page[i].first = first;
        const job = jobOf(page, i);
        py.runPython("_opened.clear()");
        await py.loadPackagesFromImports(codeOf(job).join("\n"), { errorCallback: () => {}, messageCallback: () => {} }).catch(() => {}); // fetching isn't running
        const t = performance.now();
        const has = near.filter((f) => !job.files.some((x) => x.name === named(f)));
        const go = async (these) => {
          out = "";
          const files = [...these.map((f) => ({ name: named(f), data: readFileSync(join(FILES, f)) })), ...job.files];
          return run(py, { files, boxes: job.boxes }, { quiet: (on) => (silent = on) }).catch((e) => String(e));
        };
        let error = await go(has);
        const ms = performance.now() - t;
        // the browser only fetches what's needed: the files that were opened, and those the code names, since a library may open them its own way
        const opened = py.runPython("sorted(_opened)").toJs();
        const files = has.filter((f) => opened.includes(named(f)) || codeOf(job).some((src) => src.includes(named(f))));
        if (!error && files.length < has.length) error = await go(files);
        why = error ? error.trim().split("\n").at(-1) : b.shown !== null && !b.loose && tidy(out) !== tidy(b.shown) ? `prints something else: ${tidy(out).slice(0, 90)}` : ms > SLOWEST ? `takes ${Math.round(ms / 1000)} s` : "";
        if (why) continue;
        page[i].runs = true;
        const names = codeOf(job).flatMap((src) => find(src).toJs());
        parentPort.postMessage({ i, name: codeHash(b.src), first, files, libs: Object.values(lock.packages).filter((p) => p.imports.some((x) => names.includes(x))).map((p) => p.name) });
        break;
      }
      if (why) {
        page[i].first = false;
        parentPort.postMessage({ i, why: why.replace(/\s+/g, " ").slice(0, 140) });
      }
    }
    parentPort.postMessage({ done: true });
  });
} else {
  const names = process.argv.slice(2).filter((a) => !a.startsWith("--"));
  const has = (flag) => process.argv.includes(flag);
  mkdirSync(WHEELS, { recursive: true });
  if (!existsSync(asleep)) {
    const { loadPyodide } = await import(pathToFileURL(join(PY, "pyodide.mjs")).href);
    const { prepare } = await import("../public/python/box.mjs");
    const py = await loadPyodide({ _makeSnapshot: true, env: { PYTHONHASHSEED: "0" } });
    prepare(py);
    writeFileSync(asleep, gzipSync(py.makeMemorySnapshot(), { level: 9 }));
  }
  const known = existsSync(OUT) ? JSON.parse(readFileSync(OUT, "utf8")) : { python: version, lessons: {} };
  if (known.python !== version && !has("--all")) console.log(`runs: these were tested with Pyodide ${known.python}, and this is ${version}. Run scripts/runs.mjs --all`);
  const slugs = readdirSync(join(root, "content/lessons")).filter((f) => f.endsWith(".mdx")).map((f) => f.slice(0, -4)).sort();
  const lessons = {};
  const todo = [];
  for (const slug of slugs) {
    const { boxes, of } = boxesOf(slug);
    if (!boxes.length) continue;
    const before = known.lessons[slug];
    if (before) lessons[slug] = before;
    if (names.length ? names.includes(slug) : has("--all") || before?.of !== of) todo.push(slug);
  }
  const total = todo.length;
  await Promise.all(Array.from({ length: Math.min(total, Math.max(1, availableParallelism() - 1), 3) }, () => lane(todo)));

  /** takes lessons off the list and tests them, in a Python of its own that's thrown away if it gets stuck */
  async function lane(list) {
    let w = null;
    for (let slug = list.shift(); slug; slug = list.shift()) {
      const skip = [];
      let result = null;
      while (!result) {
        w ??= new Worker(fileURLToPath(import.meta.url));
        const rows = [];
        let at = 0;
        result = await new Promise((resolve) => {
          let timer;
          const stop = () => (w.terminate(), (w = null), skip.push(at), resolve(null));
          const wait = () => (clearTimeout(timer), (timer = setTimeout(stop, 60_000)));
          wait();
          w.removeAllListeners();
          w.on("error", (e) => {
            clearTimeout(timer);
            if (has("--why")) console.log(`  ${slug}: ${String(e).slice(0, 200)}`);
            stop();
          });
          w.on("message", (m) => {
            wait();
            if (m.at !== undefined) at = m.at;
            else if (m.done) (clearTimeout(timer), resolve(rows));
            else rows.push(m);
          });
          w.postMessage({ slug, skip });
        });
      }
      const boxes = {};
      for (const r of result) {
        if (r.name) boxes[r.name] = { ...(r.first ? { first: true } : {}), ...(r.files.length ? { files: r.files } : {}), ...(r.libs.length ? { libs: r.libs } : {}) };
        else if (has("--why")) console.log(`  ${slug}, box ${r.i + 1}: ${r.why}`);
      }
      lessons[slug] = { of: boxesOf(slug).of, boxes };
    }
    await w?.terminate();
  }

  const sorted = Object.fromEntries(Object.keys(lessons).sort().map((k) => [k, lessons[k]]));
  writeFileSync(OUT, `${JSON.stringify({ python: version, sleeper: SLEEPER, lessons: sorted }, null, 1)}\n`);
  const all = Object.values(sorted).flatMap((l) => Object.values(l.boxes));
  console.log(`runs: ${all.length} code boxes run in the browser, in ${Object.values(sorted).filter((l) => Object.keys(l.boxes).length).length} lessons; ${total} lessons tested now`);

  // ---- the Python itself
  const lib = join(root, "public/python/lib");
  rmSync(lib, { recursive: true, force: true });
  const to = join(lib, version);
  mkdirSync(to, { recursive: true });
  for (const f of ["pyodide.mjs", "pyodide.asm.mjs", "pyodide.asm.wasm", "python_stdlib.zip"]) copyFileSync(join(PY, f), join(to, f));
  copyFileSync(asleep, join(to, SLEEPER));
  const need = new Set();
  const add = (name) => {
    const p = lock.packages[name];
    if (!p || need.has(name)) return;
    need.add(name);
    p.depends.forEach(add);
  };
  const byName = Object.fromEntries(Object.entries(lock.packages).map(([k, p]) => [p.name, k]));
  ["tzdata", ...all.flatMap((b) => b.libs ?? [])].forEach((n) => add(byName[n]));
  for (const name of need) {
    const p = lock.packages[name];
    const file = join(WHEELS, p.file_name);
    if (!existsSync(file)) {
      mkdirSync(WHEELS, { recursive: true });
      // a slow moment somewhere else mustn't stop a deploy
      for (let tries = 1; ; tries++) {
        try {
          const r = await fetch(`https://cdn.jsdelivr.net/pyodide/v${version}/full/${p.file_name}`, { signal: AbortSignal.timeout(60_000) });
          if (!r.ok) throw new Error(`answered ${r.status}`);
          writeFileSync(file, Buffer.from(await r.arrayBuffer()));
          break;
        } catch (e) {
          if (tries === 4) throw new Error(`runs: ${p.file_name} can't be fetched: ${e.message}`);
          await new Promise((done) => setTimeout(done, 3000 * tries));
        }
      }
    }
    const sum = createHash("sha256").update(readFileSync(file)).digest("hex");
    if (sum !== p.sha256) throw new Error(`runs: ${p.file_name} isn't the file it should be. Delete ${file} and try again`);
    copyFileSync(file, join(to, p.file_name));
  }
  writeFileSync(join(to, "pyodide-lock.json"), JSON.stringify({ info: lock.info, packages: Object.fromEntries([...need].sort().map((n) => [n, lock.packages[n]])) }));
  const size = readdirSync(to).reduce((n, f) => n + statSync(join(to, f)).size, 0);
  console.log(`runs: Python ${lock.info.python} with ${[...need].sort().join(", ")} (${Math.round(size / 1e6)} MB, fetched only when somebody presses Run)`);
}
