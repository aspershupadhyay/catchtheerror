// Cuts text into the pieces GPT-4o reads, in the browser. The list of pieces (public/data/cutter-v1.json, 700KB over the
// wire) is OpenAI's o200k_base vocabulary, trimmed to the ones names and words use: line k holds piece number k. It's
// only fetched when someone starts typing.

export type Piece = { text: string; ids: number[] };

const enc = new TextEncoder();
const bytes = (s: string) => {
  let k = "";
  for (const b of enc.encode(s)) k += String.fromCharCode(b);
  return k;
};
// a line starting with \u0001 is raw bytes in hex: part of a character, not a whole one
function unpack(t: string) {
  const m = new Map<string, number>();
  t.split("\n").forEach((s, i) => {
    if (!s) return;
    let k = s;
    if (s.charCodeAt(0) === 1) {
      k = "";
      for (let j = 1; j < s.length; j += 2) k += String.fromCharCode(parseInt(s.slice(j, j + 2), 16));
    } else if (/[^\x00-\x7f]/.test(s)) k = bytes(s);
    m.set(k, i);
  });
  return m;
}
// how the tokenizer splits text into words before it cuts them
const WORDS =
  /[^\r\n\p{L}\p{N}]?[\p{Lu}\p{Lt}\p{Lm}\p{Lo}\p{M}]*[\p{Ll}\p{Lm}\p{Lo}\p{M}]+(?:'(?:[sStTmMdD]|[rR][eE]|[vV][eE]|[lL][lL]))?|[^\r\n\p{L}\p{N}]?[\p{Lu}\p{Lt}\p{Lm}\p{Lo}\p{M}]+[\p{Ll}\p{Lm}\p{Lo}\p{M}]*(?:'(?:[sStTmMdD]|[rR][eE]|[vV][eE]|[lL][lL]))?|\p{N}{1,3}| ?[^\s\p{L}\p{N}]+[\r\n/]*|\s*[\r\n]+|\s+(?!\S)|\s+/gu;

function cut(voc: Map<string, number>, text: string): Piece[] {
  const parts: [string, number][] = [];
  for (const w of text.match(WORDS) ?? []) {
    const b = bytes(w);
    const whole = voc.get(b);
    if (whole !== undefined) {
      parts.push([b, whole]);
      continue;
    }
    // join the pair that was joined earliest in training, again and again, until nothing joins
    const p = [...b];
    for (;;) {
      let at = -1;
      let best = Infinity;
      for (let i = 0; i < p.length - 1; i++) {
        const rank = voc.get(p[i] + p[i + 1]);
        if (rank !== undefined && rank < best) {
          best = rank;
          at = i;
        }
      }
      if (at < 0) break;
      p.splice(at, 2, p[at] + p[at + 1]);
    }
    for (const x of p) parts.push([x, voc.get(x) ?? 0]);
  }
  // a character split between two pieces is shown once, with both numbers
  const out: Piece[] = [];
  const dec = new TextDecoder("utf-8", { fatal: true });
  let hold = "";
  let ids: number[] = [];
  for (const [b, id] of parts) {
    hold += b;
    ids.push(id);
    try {
      out.push({ text: dec.decode(Uint8Array.from(hold, (c) => c.charCodeAt(0))), ids });
      hold = "";
      ids = [];
    } catch {
      // not a whole character yet: wait for the next piece
    }
  }
  return out;
}

let loading: Promise<(text: string) => Piece[]> | null = null;
export function loadCutter(file: string) {
  loading ??= fetch(file)
    .then((r) => {
      if (!r.ok) throw new Error(`${file}: ${r.status}`);
      return r.json();
    })
    .then((t: string) => {
      const voc = unpack(t);
      return (text: string) => cut(voc, text);
    })
    .catch((e) => {
      loading = null; // so the next keystroke tries again
      throw e;
    });
  return loading;
}
