// Sets a paper out the way a lesson is set out. Every paper's source is laid out differently, so what arXiv makes of it (already made
// safe: lib/paper-html.ts) is taken apart into one flat run of headings, paragraphs, figures, tables and lists, and put back under
// the reading page's own type. The names come out of the title page into a short line, what was printed there is kept behind a fold,
// and the references and appendices close up. Nothing of the paper is thrown away but its page layout.

import copy from "@/content/words.json";
import { fill } from "@/lib/words";

const ui = copy.papers.reader;

export type Section = { id: string; title: string; level: 2 | 3 };
export type Shaped = {
  title: string;
  authors: string[];
  /** the title page as the authors printed it: names, where they work, notes */
  printed: HTMLElement | null;
  body: HTMLElement;
  sections: Section[];
};

type Kind = "head" | "text" | "fig" | "meta" | "refs";
type Block = { node: HTMLElement; kind: Kind; app?: boolean };

const make = <K extends keyof HTMLElementTagNameMap>(tag: K, cls = "") => {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  return e;
};
const words = (e: Node | null | undefined) => (e?.textContent ?? "").replace(/\s+/g, " ").trim();
/** letters and numbers only: two ways of setting the same title compare as one */
const bare = (s: string) => s.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "");
export const cut = (s: string, most: number) => (s.length <= most ? s : `${s.slice(0, s.lastIndexOf(" ", most))} …`);
const all = <E extends Element = HTMLElement>(root: ParentNode, sel: string) => [...root.querySelectorAll<E>(sel)];

/** an element under another name, with everything it had */
function retag<K extends keyof HTMLElementTagNameMap>(from: Element, tag: K) {
  const to = document.createElement(tag);
  for (const { name, value } of from.attributes) to.setAttribute(name, value);
  to.append(...from.childNodes);
  from.replaceWith(to);
  return to;
}

/* ------------------------------------------------------------------------------------------------------------ tidying */

/** the options of a LaTeX command the converter didn't know, left behind as words */
const SOUP = /^\s*(\[[\w*-]+\])?\s*\[?[\w\\]*(leftmargin|noitemsep|topsep|itemsep|parsep|labelsep|labelwidth)\b/i;

/** a command that only says how big or where to set something, left in the words */
const LEFTOVER = /\\(scriptsize|footnotesize|normalsize|small|large|Large|tiny|noindent|centering|raggedright|vspace\*?\{[^{}]*\}|hspace\*?\{[^{}]*\}|xspace|protect)(?![a-zA-Z])\s?/g;

function clean(root: HTMLElement) {
  const walk = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  for (let n = walk.nextNode(); n; n = walk.nextNode()) {
    if (!n.textContent!.includes("\\") || n.parentElement?.closest("math, svg, .ltx_listing, .ltx_font_typewriter")) continue;
    n.textContent = n.textContent!.replace(LEFTOVER, "");
  }
  // what arXiv's converter couldn't read is left in the page as a bare command
  for (const e of all(root, ".ltx_ERROR")) {
    const p = e.closest("p");
    e.remove();
    if (p && (!words(p) || SOUP.test(words(p)))) p.remove();
  }
  for (const e of all(root, ".ltx_rule, .ltx_pagination, .ltx_listing_data, .ltx_TOC")) e.remove();
  for (const p of all(root, "p")) if (SOUP.test(words(p))) p.remove();
  // a box scaled or turned to fit a printed page: what's in it sets itself. An icon in a line is the one that keeps its box
  for (const box of all(root, ".ltx_transformed_outer").reverse()) {
    if (box.querySelector("svg.ltx_picture") && !box.querySelector("p, table, .ltx_tabular") && parseFloat(box.style.width) < 100) {
      box.classList.add("ax-icon");
      continue;
    }
    const inner = box.querySelector(":scope > .ltx_transformed_inner");
    box.replaceWith(...(inner ?? box).childNodes);
  }
}

/** a table or a figure inside a box comes as spans pretending to be one, which falls apart into a run of words */
function boxes(root: HTMLElement) {
  for (const f of all(root, "span.ltx_figure, span.ltx_table, span.ltx_float")) retag(f, "figure");
  for (const c of all(root, "span.ltx_caption")) retag(c, "figcaption");
  const PART: Record<string, keyof HTMLElementTagNameMap> = { ltx_thead: "thead", ltx_tbody: "tbody", ltx_tfoot: "tfoot", ltx_tr: "tr" };
  for (const t of all(root, ".ltx_tabular:not(table)").reverse()) {
    for (const part of all(t, ".ltx_thead, .ltx_tbody, .ltx_tfoot, .ltx_tr, .ltx_td").reverse()) {
      if (part.closest(".ltx_tabular") !== t) continue;
      const cell = part.classList.contains("ltx_td");
      const tag = cell ? (part.classList.contains("ltx_th") ? "th" : "td") : PART[[...part.classList].find((c) => c in PART)!];
      if (part.localName === tag) continue;
      const to = retag(part, tag);
      for (const [kind, attr] of [["colspan", "colspan"], ["rowspan", "rowspan"]] as const) {
        const n = new RegExp(`ltx_${kind}_(\\d+)`).exec(to.className)?.[1];
        if (n && !to.hasAttribute(attr)) to.setAttribute(attr, n);
      }
    }
    retag(t, "table");
  }
}

/** bullets and plain numbers are the page's to draw; a paper's own labels, like (i) or (a), stay */
function lists(root: HTMLElement) {
  for (const l of all(root, "ul, ol")) {
    const tags = [...l.children].map((li) => li.querySelector(":scope > .ltx_tag"));
    const said = tags.map((t) => words(t));
    const plain = l.localName === "ul" ? said.every((s) => /^[•●▪◦‣∙·*–-]?$/.test(s)) : said.every((s, i) => !s || s === `${i + 1}.`);
    if (plain) for (const t of tags) t?.remove();
    else l.classList.add("ax-own");
  }
}

/** "Figure 1:" becomes the label over what the caption says */
function labels(root: HTMLElement) {
  for (const tag of all(root, ".ltx_caption > .ltx_tag")) {
    tag.textContent = words(tag).replace(/[:.\s|]+$/, "");
    tag.classList.add("ax-label");
    const next = tag.nextSibling;
    if (next?.nodeType === Node.TEXT_NODE) next.textContent = next.textContent!.replace(/^[\s:.]+/, "");
  }
}

/** how much of a footnote its pop-up holds */
const POPUP = 360;

/**
 * A footnote is a small number; what it says comes up beside it, like a word's meaning in a lesson. Every one is also kept whole, to be
 * listed at the end, and the number of one the pop-up can't carry (a long one, or one with a link or maths) leads there.
 */
function footnotes(root: HTMLElement) {
  const whole: HTMLElement[] = [];
  for (const note of all(root, ".ltx_note")) {
    // a note that stands on its own, between paragraphs, is set as a small one of its own further down
    if (note.closest(".ltx_authors") || !note.parentElement?.closest("p, li, td, th, figcaption, h1, h2, h3, h4, h5, h6, .ltx_text")) continue;
    const content = note.querySelector(".ltx_note_content")?.cloneNode(true) as HTMLElement | undefined;
    if (content) all(content, ".ltx_note_mark, .ltx_tag_note, .ltx_note_type").forEach((e) => e.remove());
    const text = words(content);
    const mark = words(note.querySelector(".ltx_note_mark")) || "*";
    if (!text) {
      note.remove();
      continue;
    }
    const a = make("a", "ax-fn");
    a.textContent = mark;
    a.tabIndex = 0;
    a.dataset.t = fill(ui.footnote, { mark });
    a.dataset.d = cut(text, POPUP);
    const sup = make("sup", "ax-note");
    sup.id = note.id;
    sup.append(a);
    const li = make("li");
    li.id = `p-foot-${whole.length + 1}`;
    const n = make("span", "ax-foot-mark");
    n.textContent = mark;
    if (text.length > POPUP || content!.querySelector("a, math")) a.href = `#${li.id}`;
    li.append(n, ...content!.childNodes);
    whole.push(li);
    note.replaceWith(sup);
  }
  return whole;
}

/* -------------------------------------------------------------------------------------------------------- into blocks */

const BLOCKS = "p, div, section, figure, table, ul, ol, dl, blockquote, pre, h1, h2, h3, h4, h5, h6, article";
const WRAPPERS = "section, div, article, center, .ltx_para, .ltx_logical-block, .ltx_inline-logical-block, .ltx_minipage, .ltx_inline-block";

function heading(h: HTMLElement) {
  const c = h.classList;
  if (c.contains("ltx_title_theorem") || c.contains("ltx_title_proof") || (h.localName === "h6" && c.contains("ltx_runin") && !c.contains("ltx_title_paragraph"))) {
    const p = retag(h, "p");
    p.classList.add("ax-run");
    return p;
  }
  const level = c.contains("ltx_title_subsection") ? 3 : c.contains("ltx_title_subsubsection") || c.contains("ltx_title_paragraph") || c.contains("ltx_title_subparagraph") ? 4 : h.localName === "h3" ? 3 : /^h[45]$/.test(h.localName) ? 4 : 2;
  return retag(h, `h${level}` as "h2" | "h3" | "h4");
}

/** its picture or table, and its words under or over it, as the paper had them */
function figure(from: Element): HTMLElement | null {
  const out = make("figure", "rd-fig ax-fig");
  out.id = from.id;
  const captions = [...from.children].filter((c) => c.matches("figcaption, .ltx_caption"));
  const pic = make("div", "pic");
  const under = !captions.length || [...from.children].indexOf(captions[0]) > 0;
  pic.append(...[...from.childNodes].filter((c) => !captions.includes(c as Element)));
  const drawn = !!pic.querySelector("img, svg:not(math svg)");
  if (!drawn && !words(pic) && !captions.length) return null;
  if (!drawn && pic.querySelector("table, .ltx_listing")) out.classList.add("ax-tab");
  for (const t of all(pic, "table")) {
    if (t.parentElement!.closest("table")) continue;
    const wrap = make("div", "table-wrap");
    t.replaceWith(wrap);
    wrap.append(t);
  }
  const cap = captions.map((c) => retag(c, "figcaption"));
  pic.classList.add("ax-pic");
  const label = words(cap[0]?.querySelector(".ax-label"));
  const said = words(cap[0]).slice(label.length).trim();
  if (label) out.dataset.no = label;
  if (said) out.dataset.cap = said;
  if (said.length > 130) out.classList.add("ax-long");
  const open = make("button", "open");
  open.type = "button";
  open.setAttribute("aria-label", fill(ui.openPicture, { name: label || ui.picture }));
  if (drawn) pic.append(open);
  out.append(...(under ? [pic, ...cap] : [...cap, pic]));
  if (!drawn && out.classList.contains("ax-tab")) {
    open.classList.add("ax-bigger");
    open.textContent = ui.bigger;
    out.append(open);
  }
  return out;
}

function flow(from: Element, out: Block[], app = false) {
  let run: Node[] = [];
  const push = (node: HTMLElement | null, kind: Kind = "text") => node && out.push({ node, kind, app });
  /** words and marks in a row, on their own, become a paragraph */
  const flush = () => {
    const nodes = run;
    run = [];
    if (!nodes.some((n) => (n.textContent ?? "").trim() || (n instanceof Element && (n.matches("img, svg, math") || n.querySelector("img, svg, math"))))) return;
    const p = make("p");
    p.append(...nodes);
    paragraph(p);
  };
  const paragraph = (p: HTMLElement) => {
    // a picture on its own line is a figure
    if (!words(p) && p.querySelector("img, svg.ltx_picture")) {
      const f = make("figure");
      f.id = p.id;
      f.append(...p.childNodes);
      return push(figure(f), "fig");
    }
    if (words(p) || p.querySelector("img, svg, math, a")) push(p);
  };

  for (const node of [...from.childNodes]) {
    if (!(node instanceof Element)) {
      if (node.nodeType === Node.TEXT_NODE) run.push(node);
      continue;
    }
    const el = node as HTMLElement;
    const is = (sel: string) => el.matches(sel);
    if (/^h[1-6]$/.test(el.localName)) {
      flush();
      if (is(".ltx_title_document")) push(el, "meta");
      else push(heading(el), "head");
    } else if (is(".ltx_bibliography")) {
      flush();
      push(el, "refs");
    } else if (is(".ltx_authors, .ltx_dates, .ltx_subtitle, .ltx_role_affiliationnotice")) {
      flush();
      push(el, "meta");
    } else if (is(".ltx_note")) {
      flush();
      const p = make("p", "ax-aside");
      const content = el.querySelector(".ltx_note_content") ?? el;
      all(content, ".ltx_note_mark, .ltx_tag_note, .ltx_note_type").forEach((e) => e.remove());
      p.append(...content.childNodes);
      if (words(p)) push(p, "meta");
    } else if (is(".ltx_classification, .ltx_keywords, .ltx_acknowledgements")) {
      flush();
      const p = retag(el, "div");
      p.classList.add("ax-aside");
      push(p);
    } else if (is("figure, .ltx_figure, .ltx_table, .ltx_float")) {
      flush();
      push(figure(el), "fig");
    } else if (is("table.ltx_equation, table.ltx_equationgroup, table.ltx_eqn_table, math[display='block']")) {
      flush();
      const wrap = make("div", "ax-eq");
      wrap.id = el.id;
      el.removeAttribute("id");
      wrap.append(el);
      push(wrap);
    } else if (is("table")) {
      flush();
      const wrap = make("div", "table-wrap");
      wrap.append(el);
      push(wrap, "fig");
    } else if (is("ul, ol, dl")) {
      flush();
      push(el);
    } else if (is("blockquote, .ltx_theorem, .ltx_proof")) {
      flush();
      const inside: Block[] = [];
      flow(el, inside, app);
      const box = make("div", "ax-thm");
      box.id = el.id;
      box.append(...inside.map((b) => b.node));
      push(box);
    } else if (is("pre, .ltx_listing")) {
      flush();
      const box = make("div", "ax-code");
      box.append(el);
      push(box);
    } else if (el.localName === "p" && !el.querySelector(BLOCKS)) {
      flush();
      paragraph(el);
    } else if (is(WRAPPERS) || el.localName === "p" || el.querySelector(BLOCKS)) {
      // a run of words in a box of its own stays in the run; a box with blocks in it is opened up
      if (is("span") && !el.querySelector(BLOCKS)) {
        run.push(el);
        continue;
      }
      flush();
      const from_ = out.length;
      flow(el, out, app || is(".ltx_appendix"));
      // a link to the box lands on the first thing that came out of it
      const first = out[from_]?.node;
      if (el.id && first) {
        if (!first.id) first.id = el.id;
        else {
          const here = make("span");
          here.id = el.id;
          first.prepend(here);
        }
      }
    } else if (el.localName === "br") {
      if (run.length) run.push(el);
    } else run.push(el);
  }
  flush();
}

/* -------------------------------------------------------------------------------------------------------------- names */

/** where somebody works, or a note about them: nothing on the line after it is a name */
const PLACE = /universit|institut|laborator|\blabs?\b|school|college|department|\bdept\b|academy|\bcent(?:er|re)\b|research|google|microsoft|\bmeta\b|deepmind|openai|nvidia|\bamazon\b|\bapple\b|alibaba|tencent|bytedance|huawei|baidu|\binc\b|\bllc\b|corporation|\bgroup\b|\bteam\b|faculty|foundation|polytechnic|\bai\b|\b(uc|mit|cmu|eth|epfl|kaist|nus|ntu|hkust|cuhk)\b|berkeley|stanford|princeton|harvard|tsinghua|peking|@|https?:|www\./i;
const NOT_NAME = /correspond|equal|contribut|\bauthor|project|\bcode\b|\bpage\b|\bwork\b|intern|e-?mail|arxiv|abstract|keyword|preprint|conference|affiliation|advis|\blead\b|dataset|benchmark|\bmodels?\b|website|github|proceedings|version|introduction|contents|\d{3}/i;
const PARTICLE = /^(van|von|de|der|den|del|da|di|du|la|le|el|al|bin|ben|y|e|of|zu|ter|ten)$/;

export function isName(s: string) {
  if (s.length < 4 || s.length > 45 || NOT_NAME.test(s) || PLACE.test(s)) return false;
  const parts = s.split(" ");
  return parts.length >= 2 && parts.length <= 6 && parts.every((w) => PARTICLE.test(w) || /^\p{Lu}[\p{L}\p{M}.'’_-]*$/u.test(w));
}

/** the names in a run of lines from a title page, in the order they're printed */
export function namesIn(lines: readonly string[]) {
  const found: string[] = [];
  for (const line of lines) {
    for (const piece of line.split(/,|;|\band\b|&|·|•|\||\s{2,}|[\u2002\u2003]/)) {
      const s = piece
        .replace(/^\s*(affiliations?|authors?)\s*:\s*/i, "")
        .replace(/\\\w+/g, " ")
        .replace(/[*†‡§¶∗⋆✉♠♣♥♦◇△✝\d]+/g, " ")
        .replace(/[()[\]{}]/g, " ")
        .replace(/\s+/g, " ")
        .trim();
      if (!s) continue;
      if (PLACE.test(s)) break;
      if (isName(s)) found.push(s);
    }
  }
  return [...new Set(found)].slice(0, 300);
}

/** the lines of a piece of a title page, without its footnote marks */
function lines(e: HTMLElement) {
  const c = e.cloneNode(true) as HTMLElement;
  all<Element>(c, "sup, .ltx_note_mark, .ltx_tag, math, svg, img").forEach((x) => x.remove());
  all(c, "br").forEach((x) => x.replaceWith("\n"));
  all(c, ".ltx_creator, .ltx_personname, .ltx_note_content, .ltx_contact, p, div, td, tr, li").forEach((x) => {
    x.prepend("\n");
    x.append("\n");
  });
  return (c.textContent ?? "").split("\n").map((l) => l.replace(/\u00a0/g, " "));
}

/** a title as typed: LaTeX's own commands out, and once where the converter wrote it twice */
export function titled(s: string) {
  const t = s.replace(/\\[a-zA-Z]+\*?/g, " ").replace(/\s+/g, " ").trim();
  return /(.{20,}?)\s*\1$/.exec(t)?.[1] ?? t;
}

function titleOf(blocks: Block[]) {
  const set = blocks.find((b) => b.node.matches(".ltx_title_document"))?.node;
  if (set) {
    const c = set.cloneNode(true) as HTMLElement;
    all(c, ".ltx_note, sup, br + sup").forEach((e) => e.remove());
    all(c, "br").forEach((e) => e.replaceWith(" "));
    return titled(words(c));
  }
  return "";
}

/* ------------------------------------------------------------------------------------------------------------- shaping */

function fold(cls: string, label: string, count: number, nodes: Node[]) {
  const d = make("details", `ax-fold ${cls}`);
  const s = make("summary");
  const h = make("h2");
  h.textContent = label;
  if (count) {
    const n = make("span", "ax-count");
    n.textContent = ` ${count}`;
    h.append(n);
  }
  s.append(h);
  d.append(s, ...nodes);
  return d;
}

/** `known` is what we already have about a paper we list: better than anything read off its title page */
export function shape(raw: HTMLElement, known: { title?: string; authors?: string[] } = {}): Shaped {
  clean(raw);
  boxes(raw);
  lists(raw);
  labels(raw);
  const feet = footnotes(raw);
  const blocks: Block[] = [];
  flow(raw, blocks);

  const ownTitle = titleOf(blocks);
  // "Abstract" typed as a word, not set as a heading
  const opening = blocks.findIndex((b) => b.kind === "head");
  for (let i = 0; i < (opening < 0 ? blocks.length : opening); i++) {
    const b = blocks[i];
    const said = words(b.node);
    if (b.node.localName !== "p" || !/^abstract\b/i.test(said) || (said.length > 12 && said.length < 200)) continue;
    const h = make("h2", "ltx_title_abstract");
    h.textContent = ui.abstract;
    const first = document.createTreeWalker(b.node, NodeFilter.SHOW_TEXT);
    for (let n = first.nextNode(); n; n = first.nextNode()) {
      if (!n.textContent!.trim()) continue;
      n.textContent = n.textContent!.replace(/^\s*abstract[\s.:—-]*/i, "");
      break;
    }
    blocks.splice(i, said.length > 12 ? 0 : 1, { node: h, kind: "head" });
    break;
  }

  // everything before the first heading is the title page
  const start = blocks.findIndex((b) => b.kind === "head");
  const front = blocks.splice(0, start < 0 ? blocks.findLastIndex((b) => b.kind === "meta") + 1 : start);
  const kept: Block[] = [];
  const printed: HTMLElement[] = [];
  const title = titled(known.title ?? "") || ownTitle;
  const same = bare(title);
  for (const b of front) {
    if (b.node.matches(".ltx_title_document")) continue;
    // a figure up front, or real prose with no heading over it, is part of the paper
    const prose = b.kind === "text" && words(b.node).length > 420 && namesIn(lines(b.node)).length < 4 && !PLACE.test(words(b.node).slice(0, 200));
    if (b.kind === "fig" || prose) kept.push(b);
    else printed.push(b.node);
  }
  // some papers print the whole title page a second time, further in
  const second = () => {
    const first = blocks.findIndex((b) => b.kind === "head");
    const next = blocks.findIndex((b, i) => i > first && b.kind === "head");
    return next < 0 ? blocks.length : next;
  };
  for (let i = second() - 1; i >= 0; i--) {
    const b = blocks[i];
    if (b.kind === "meta" || (same.length > 24 && b.kind === "text" && bare(words(b.node)).includes(same) && namesIn(lines(b.node)).length > 2)) printed.push(...blocks.splice(i, 1).map((x) => x.node));
  }
  // a picture of any size is part of the paper wherever it was set, and never folded away with the names. The small ones are logos
  for (const n of printed) {
    for (const img of all<HTMLImageElement>(n, "img")) {
      if (Number(img.getAttribute("width")) < 220) continue;
      const holder = make("figure");
      holder.append(img);
      const fig = figure(holder);
      if (fig) kept.push({ node: fig, kind: "fig" });
    }
  }
  blocks.splice(second(), 0, ...kept);

  const authorBlocks = printed.filter((n) => n.matches(".ltx_authors"));
  let authors = known.authors?.length ? known.authors : namesIn((authorBlocks.length ? authorBlocks : printed).flatMap(lines));
  if (!authors.length && authorBlocks.length) {
    // a team that signs as one
    const first = lines(authorBlocks[0]).map((l) => l.trim()).find(Boolean) ?? "";
    if (first.length <= 60 && !first.includes("@")) authors = [first];
  }
  // no title set: the first short line of the title page that isn't names or where they work
  const guessed = () => {
    for (const n of printed) {
      const bold = n.querySelector(".ltx_font_bold");
      for (const said of [words(bold), lines(n).map((l) => l.trim()).find(Boolean) ?? ""]) if (said.length >= 12 && said.length <= 200 && !PLACE.test(said) && namesIn([said]).length < 2) return titled(said);
    }
    return "";
  };

  // the end of the paper closes up: thanks, references, appendices
  const main: Node[] = [];
  const thanks: Node[] = [];
  const refs: HTMLElement[] = [];
  const appendix: HTMLElement[] = [];
  let thanking = false;
  for (const b of blocks) {
    if (b.kind === "refs") refs.push(b.node);
    else if (b.app || refs.length) appendix.push(b.node);
    else {
      if (b.node.localName === "h2") thanking = /^[\d.\s]*(acknowledge?ments?|author contributions?)\b/i.test(words(b.node));
      (thanking ? thanks : main).push(b.node);
    }
  }
  const body = make("article", "rd-article ax");
  body.append(...main);
  if (thanks.length) body.append(fold("ax-ack", ui.acks, 0, thanks.filter((n) => (n as Element).localName !== "h2")));
  if (feet.length) {
    const list = make("ol");
    list.append(...feet);
    body.append(fold("ax-foot", ui.parts.notes, feet.length, [list]));
  }
  if (refs.length) {
    const inside = refs.flatMap((r) => {
      all(r, "h1, h2, h3, h6").forEach((h) => h.remove());
      return [...r.children];
    });
    const count = inside.reduce((n, e) => n + e.querySelectorAll(".ltx_bibitem").length, 0);
    const box = fold("ax-refs", ui.parts.refs, count, inside);
    box.id = refs[0].id || "p-bib";
    body.append(box);
  }
  if (appendix.length) {
    // an appendix's sections sit one step under the fold's own heading
    const lower = appendix.map((n) => (n.localName === "h2" ? retag(n, "h3") : n.localName === "h3" ? retag(n, "h4") : n));
    body.append(fold("ax-app", ui.parts.app, 0, lower));
  }

  const sections: Section[] = [];
  all(body, "h2, h3").forEach((h, i) => {
    const host = h.closest<HTMLElement>("summary")?.parentElement ?? h;
    if (!host.id) host.id = `p-h${i}`;
    const c = h.cloneNode(true) as HTMLElement;
    all(c, "sup, .ax-count").forEach((e) => e.remove());
    const said = words(c);
    if (said) sections.push({ id: host.id, title: said, level: h.localName === "h2" ? 2 : 3 });
  });

  // an equation set inside something else (a list, a theorem) gets its scrolling box too
  for (const t of all(body, "table.ltx_equation, table.ltx_equationgroup, table.ltx_eqn_table")) {
    if (t.closest(".ax-eq, .table-wrap")) continue;
    const wrap = make("div", "ax-eq");
    t.replaceWith(wrap);
    wrap.append(t);
  }
  links(body);
  for (const m of all<Element>(body, "math:not([display='block'])")) {
    if (m.closest(".ax-eq, .ltx_listing, table, svg") || (m.textContent ?? "").length < 30) continue;
    const box = make("span", "ax-long-math");
    m.replaceWith(box);
    box.append(m);
  }
  const rest = make("div", "ax-printed-in");
  rest.append(...printed);
  return { title: title || guessed(), authors, printed: words(rest) ? rest : null, body, sections };
}

/* -------------------------------------------------------------------------------------------------------------- links */

/** every link says where it goes before it's pressed: a reference, a figure or a section of this paper, or somewhere else */
function links(body: HTMLElement) {
  for (const cite of all(body, "cite")) {
    if (!cite.classList.contains("ltx_citemacro_citep") && !/^\s*[[(]/.test(cite.textContent ?? "")) continue;
    cite.classList.add("ax-cite-p");
    // the space before it goes with it, so putting citations away leaves none standing before a comma
    const before = cite.previousSibling;
    const space = before?.nodeType === Node.TEXT_NODE ? /\s+$/.exec(before.textContent ?? "")?.[0] : "";
    if (space) {
      before!.textContent = before!.textContent!.slice(0, -space.length);
      cite.prepend(space);
    }
  }
  // a big paper has thousands of links to hundreds of places: each place is found and described once
  const places = new Map(all(body, "[id]").map((e) => [e.id, e]));
  const said = new Map<Element, [string, string] | null>();
  const about = (to: HTMLElement): [string, string] | null => {
    if (to.matches(".ltx_bibitem")) {
      const c = to.cloneNode(true) as HTMLElement;
      all(c, ".ltx_tag, .ax-read, .ltx_bib_cited").forEach((e) => e.remove());
      return [ui.reference, words(c)];
    }
    const fig = to.closest<HTMLElement>(".ax-fig");
    const head = to.matches("h2, h3, h4") ? to : to.querySelector<HTMLElement>(":scope > h2, :scope > h3, :scope > h4");
    if (fig?.dataset.no) return [fig.dataset.no, fig.dataset.cap ?? fig.dataset.no];
    return head ? [ui.section, words(head)] : null;
  };
  for (const a of all<HTMLAnchorElement>(body, 'a[href^="#"]')) {
    const to = places.get(a.getAttribute("href")!.slice(1));
    if (!to) continue;
    let found = said.get(to);
    if (found === undefined) said.set(to, (found = about(to)));
    if (to.matches(".ltx_bibitem")) a.classList.add("ax-cite");
    if (!found?.[1]) continue;
    a.dataset.t = found[0];
    a.dataset.d = cut(found[1], 300);
    a.removeAttribute("title");
  }
  for (const a of all<HTMLAnchorElement>(body, 'a[href^="http"]')) a.classList.add("ax-out");
  // a number hangs beside its reference. A label made of names says again what the entry says, in a column too narrow for it
  for (const tag of all(body, ".ltx_bibitem > .ltx_tag")) if (!/^\W*\d{1,4}\W*$/.test(words(tag))) tag.remove();
  // a reference that is itself on arXiv opens here
  for (const item of all(body, ".ltx_bibitem")) {
    const id = /(?:arxiv[:\s]+|arxiv\.org\/(?:abs|pdf)\/|abs\/)(\d{4}\.\d{4,5})/i.exec(`${item.textContent} ${all<HTMLAnchorElement>(item, "a").map((a) => a.href).join(" ")}`)?.[1];
    if (!id) continue;
    const a = make("a", "ax-read");
    a.href = `/papers/read?id=${id}`;
    a.dataset.load = "";
    a.textContent = copy.papers.daily.readHere;
    item.append(" ", a);
  }
}
