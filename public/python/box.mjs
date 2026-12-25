// Runs one code box in a Python that's already there. The same file does it in a reader's browser (worker.mjs) and in the test that
// decides which boxes get a Run button (scripts/runs.mjs), so what was tested is what happens.
const ROOM = "/home/reader";
const SETUP = `
import ast, importlib, inspect, linecache, os, random, shutil, sys, traceback
# what most lessons use, so that it's there when Python wakes up
import asyncio, collections, csv, dataclasses, datetime, functools, itertools, json, math, pathlib, re, statistics, string, time, typing

def _clear():
    os.chdir("/")
    shutil.rmtree("${ROOM}", ignore_errors=True)
    os.makedirs("${ROOM}")
    os.chdir("${ROOM}")

if "" not in sys.path:
    sys.path.insert(0, "")
sys.dont_write_bytecode = True

_opened = set()
def _watch(event, args):
    if event == "open" and args and isinstance(args[0], (str, bytes, os.PathLike)):
        path = os.path.abspath(os.fsdecode(os.fspath(args[0])))
        if path.startswith("${ROOM}/"):
            _opened.add(path[len("${ROOM}/"):])
sys.addaudithook(_watch)

class _Wait(ast.NodeTransformer):
    """A browser has an event loop running already, so asyncio.run(x) at the top of a program becomes await x."""
    def visit_Call(self, node):
        self.generic_visit(node)
        f = node.func
        if isinstance(f, ast.Attribute) and f.attr == "run" and isinstance(f.value, ast.Name) and f.value.id == "asyncio" and node.args:
            return ast.copy_location(ast.Await(node.args[0]), node)
        return node
    def visit_FunctionDef(self, node):
        return node
    visit_AsyncFunctionDef = visit_ClassDef = visit_Lambda = visit_FunctionDef

async def _part(src, name, main):
    linecache.cache[name] = (len(src), None, src.splitlines(True), name)
    code = compile(_Wait().visit(ast.parse(src, name)), name, "exec", flags=ast.PyCF_ALLOW_TOP_LEVEL_AWAIT)
    went = eval(code, main.__dict__)
    if code.co_flags & inspect.CO_COROUTINE:
        await went

async def _box(src, name, before):
    """Runs a box as a program of its own, and gives back what went wrong, the way Python writes it."""
    for key, mod in list(sys.modules.items()):  # a file that was changed is read again
        if (getattr(mod, "__file__", None) or "").startswith("${ROOM}"):
            del sys.modules[key]
    importlib.invalidate_caches()
    random.seed()  # every run is a new program, and Python was woken up from the same sleep for everybody
    main = type(sys)("__main__")
    main.__file__ = name
    was, sys.modules["__main__"], sys.argv = sys.modules["__main__"], main, [name]
    try:
        for part, text in before:  # what this box carries on from, without printing it again
            out, sys.stdout = sys.stdout, open(os.devnull, "w")
            try:
                await _part(text, part, main)
            finally:
                sys.stdout.close()
                sys.stdout = out
        await _part(src, name, main)
    except SystemExit as stop:
        return stop.code if isinstance(stop.code, str) else ""
    except BaseException as error:
        tb = error.__traceback__
        while tb and tb.tb_frame.f_code.co_filename == "<setup>":
            tb = tb.tb_next
        return "".join(traceback.format_exception(type(error), error, tb))
    finally:
        sys.stdout.flush()
        sys.modules["__main__"] = was
    return ""
`;

/** Everything a started Python has to know, as text: a Python put to sleep after it (scripts/runs.mjs) is named after this. */
export const READY = SETUP;
export function prepare(py) {
  py.runPython(SETUP, { filename: "<setup>" });
}

/** Libraries, fetched and opened before a program asks for them. A program that's running already goes first. */
export async function library(py, libs) {
  await py.loadPackage(libs, { messageCallback: () => {}, errorCallback: () => {} });
  for (const name of libs) py.runPython(`try:\n    importlib.import_module("${name.replace("scikit-learn", "sklearn").replace(/\W/g, "_")}")\nexcept ImportError:\n    pass`);
}

function save(py, name, data) {
  const folders = name.split("/").slice(0, -1).join("/");
  if (folders) py.FS.mkdirTree(`${ROOM}/${folders}`);
  py.FS.writeFile(`${ROOM}/${name}`, data);
}

/**
 * Runs `boxes`, one after another, in an empty folder with `files` in it. Each box is { src, name, before }: before is what it carries on
 * from. Gives back the first error, or "". `quiet(true)` is called while the boxes ahead of the last one run.
 */
export async function run(py, { files = [], boxes }, { quiet = () => {}, tell = () => {} } = {}) {
  const code = boxes.flatMap((b) => [...(b.before ?? []).map((x) => x.src), b.src]).join("\n");
  const wrong = [];
  const calls = { messageCallback: tell, errorCallback: (m) => wrong.push(m) };
  await py.loadPackagesFromImports(code, calls);
  if (code.includes("zoneinfo")) await py.loadPackage("tzdata", calls); // the time zones are a package of their own here
  if (wrong.length) throw new Error(wrong.join("\n")); // a library that's there and didn't arrive. One that isn't there is Python's own error
  py.runPython("_clear()");
  for (const f of files) save(py, f.name, f.data);
  const box = py.globals.get("_box");
  try {
    for (const [i, b] of boxes.entries()) {
      quiet(i < boxes.length - 1);
      const before = py.toPy((b.before ?? []).map((x) => [x.name, x.src]));
      const error = await box(b.src, b.name, before);
      before.destroy();
      if (error) return error;
    }
    return "";
  } finally {
    quiet(false);
    box.destroy();
  }
}
