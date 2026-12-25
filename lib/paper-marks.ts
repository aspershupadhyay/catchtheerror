import type { Mark } from "@/lib/paper-store";

// A highlight is kept as where it starts and ends, counted in letters, plus the words themselves and a few either side. When the paper
// is opened again it goes back in the same place; if the paper's page has changed since, it's found by its words.

const AROUND = 32;

/** where a kept mark is in this text now, or null if its words are gone */
export function place(text: string, m: Pick<Mark, "s" | "e" | "quote" | "before" | "after">): [number, number] | null {
  if (!m.quote) return null;
  if (text.slice(m.s, m.e) === m.quote) return [m.s, m.e];
  let best: { at: number; score: number; far: number } | null = null;
  for (let at = text.indexOf(m.quote); at >= 0; at = text.indexOf(m.quote, at + 1)) {
    const before = text.slice(Math.max(0, at - AROUND), at);
    const after = text.slice(at + m.quote.length, at + m.quote.length + AROUND);
    let score = 0;
    while (score < before.length && score < m.before.length && before.at(-1 - score) === m.before.at(-1 - score)) score++;
    let i = 0;
    while (i < after.length && i < m.after.length && after[i] === m.after[i]) i++;
    score += i;
    const far = Math.abs(at - m.s);
    if (!best || score > best.score || (score === best.score && far < best.far)) best = { at, score, far };
  }
  return best ? [best.at, best.at + m.quote.length] : null;
}

export const context = (text: string, s: number, e: number) => ({ s, e, quote: text.slice(s, e), before: text.slice(Math.max(0, s - AROUND), s), after: text.slice(e, e + AROUND) });

function texts(root: Node) {
  const walk = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  const out: Text[] = [];
  while (walk.nextNode()) out.push(walk.currentNode as Text);
  return out;
}

/** what's selected inside `root`, counted in letters, or null if it's empty or somewhere else */
export function selected(root: HTMLElement, range: Range) {
  if (!root.contains(range.startContainer) || !root.contains(range.endContainer)) return null;
  const upTo = (node: Node, offset: number) => {
    const r = document.createRange();
    r.setStart(root, 0);
    r.setEnd(node, offset);
    return r.toString().length;
  };
  const text = root.textContent ?? "";
  let s = upTo(range.startContainer, range.startOffset);
  let e = upTo(range.endContainer, range.endOffset);
  while (s < e && /\s/.test(text[s])) s++;
  while (e > s && /\s/.test(text[e - 1])) e--;
  return e > s ? context(text, s, e) : null;
}

/** puts the marker on a mark's words. A formula is marked whole: its letters can't be wrapped one by one */
export function paintMark(root: HTMLElement, m: Mark) {
  const found = place(root.textContent ?? "", m);
  if (!found) return false;
  const [s, e] = found;
  let at = 0;
  for (const node of texts(root)) {
    const from = at;
    const to = (at += node.length);
    if (to <= s) continue;
    if (from >= e) break;
    const math = node.parentElement?.closest("math, svg");
    if (math && root.contains(math)) {
      math.setAttribute("data-mark", m.id);
      math.setAttribute("data-c", String(m.c ?? 0));
      continue;
    }
    let part = node;
    if (s > from) part = part.splitText(s - from);
    if (e < to) part.splitText(e - Math.max(s, from));
    if (!part.data.trim()) continue;
    const mark = document.createElement("mark");
    mark.dataset.mark = m.id;
    mark.dataset.c = String(m.c ?? 0);
    part.replaceWith(mark);
    mark.append(part);
  }
  return true;
}

export function unpaintMark(root: HTMLElement, id: string) {
  for (const el of root.querySelectorAll(`[data-mark="${CSS.escape(id)}"]`)) {
    if (el.localName !== "mark") {
      el.removeAttribute("data-mark");
      el.removeAttribute("data-c");
      continue;
    }
    const parent = el.parentNode!;
    el.replaceWith(...el.childNodes);
    parent.normalize();
  }
}
