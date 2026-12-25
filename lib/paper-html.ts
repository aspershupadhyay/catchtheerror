// arXiv's web version of a paper, made safe to show on our own page. Nothing is copied over as it is: the page is read into a
// document that runs nothing, and a new one is built from it with only the elements and attributes listed here. So a script, a form,
// an event handler or a frame can't come across, whatever a paper's source holds.

const HTML = "div span p a section article h1 h2 h3 h4 h5 h6 table tbody thead tfoot tr td th caption colgroup col figure figcaption ul ol li dl dt dd sup sub em strong b i u s br hr blockquote pre code cite small img abbr";
const MATH = "math mrow mi mo mn mtext ms mspace msub msup msubsup munder mover munderover mmultiscripts mprescripts none mfrac msqrt mroot mtable mtr mtd mstyle mpadded mphantom menclose merror";
const SVG = "svg g path rect circle ellipse line polyline polygon text tspan defs marker foreignObject";
/** elements that go with everything in them; anything else that isn't listed is taken off and its insides kept */
const GONE = new Set("script style iframe object embed form input button select textarea link meta base template noscript video audio source canvas annotation annotation-xml nav header footer".split(" "));

const words = (s: string) => new Set(s.split(" "));
const OK_HTML = words(HTML);
const OK_MATH = words(MATH);
const OK_SVG = words(SVG);

const ATTRS = words("class colspan rowspan alt title lang dir width height");
const MATH_ATTRS = words("display mathvariant stretchy fence separator lspace rspace width height depth columnalign rowspacing columnspacing scriptlevel displaystyle linethickness accent accentunder movablelimits symmetric largeop minsize maxsize notation");
const SVG_ATTRS = words("class d x y x1 y1 x2 y2 cx cy r rx ry dx dy points transform fill stroke stroke-width viewBox width height overflow opacity fill-opacity stroke-opacity stroke-dasharray stroke-linecap stroke-linejoin stroke-miterlimit text-anchor font-size orient refX refY markerWidth markerHeight preserveAspectRatio");
const STYLES = ["width", "height", "max-width", "aspect-ratio", "vertical-align", "text-align"];
/** inside a drawing the words also need their size, their colour and the width they were set in */
const DRAWN = [...STYLES, "font-size", "--ltx-fo-width", "--ltx-fg-color"];
const PLAIN = /^[\w\s.,%#()+*/:-]*$/;

/** where the paper itself may come from */
const FROM = "https://arxiv.org/";
const SVG_NS = "http://www.w3.org/2000/svg";
const MATH_NS = "http://www.w3.org/1998/Math/MathML";

const url = (value: string, base: string) => {
  try {
    return new URL(value, base).href;
  } catch {
    return "";
  }
};
const own = (id: string) => `p-${id}`;

export type Section = { id: string; title: string };
export type Paper = { title: string; body: HTMLElement; sections: Section[] };

/** null if arXiv has no web version worth showing: the reader opens the PDF then */
export function paperFrom(source: string, at: string): Paper | null {
  const parsed = new DOMParser().parseFromString(source, "text/html");
  const article = parsed.querySelector(".ltx_document");
  if (!article || (article.textContent ?? "").replace(/\s+/g, " ").length < 1500) return null;
  const base = url(parsed.querySelector("base[href]")?.getAttribute("href") ?? "", at) || at;

  const picture = (src: string, from: Element) => {
    const to = url(src, base);
    if (!to.startsWith(FROM)) return null;
    const img = document.createElement("img");
    img.src = to;
    img.loading = "lazy";
    img.alt = from.getAttribute("alt") ?? "";
    for (const k of ["width", "height", "class"]) if (from.hasAttribute(k)) img.setAttribute(k, from.getAttribute(k)!);
    return img;
  };

  const style = (from: Element, to: Element) => {
    const had = (from as HTMLElement).style;
    if (!had) return;
    for (const k of from.closest("svg") ? DRAWN : STYLES) {
      const v = had.getPropertyValue(k);
      if (v && PLAIN.test(v)) (to as HTMLElement).style.setProperty(k, v);
    }
  };

  const copy = (from: Node, into: Node) => {
    if (from.nodeType === Node.TEXT_NODE) {
      into.appendChild(document.createTextNode(from.textContent ?? ""));
      return;
    }
    if (from.nodeType !== Node.ELEMENT_NODE) return;
    const el = from as Element;
    const name = el.localName;
    // a figure drawn as a separate file is an <object> there, and a picture here
    if (name === "object" && /\.svg($|\?)/i.test(el.getAttribute("data") ?? "")) {
      const img = picture(el.getAttribute("data")!, el);
      if (img) into.appendChild(img);
      return;
    }
    if (name === "semantics") {
      for (const c of el.childNodes) copy(c, into);
      return;
    }
    if (GONE.has(name)) return;
    const svg = el.namespaceURI === SVG_NS && OK_SVG.has(name);
    const math = el.namespaceURI === MATH_NS && OK_MATH.has(name);
    const html = !svg && !math && el.namespaceURI === "http://www.w3.org/1999/xhtml" && OK_HTML.has(name);
    if (!svg && !math && !html) {
      for (const c of el.childNodes) copy(c, into);
      return;
    }
    if (name === "img") {
      const img = picture(el.getAttribute("src") ?? "", el);
      if (img) into.appendChild(img);
      return;
    }
    const to = svg ? document.createElementNS(SVG_NS, name) : math ? document.createElementNS(MATH_NS, name) : document.createElement(name);
    const allowed = svg ? SVG_ATTRS : math ? MATH_ATTRS : ATTRS;
    for (const { name: k, value } of el.attributes) if ((allowed.has(k) || k === "class") && !/url\s*\(|javascript:/i.test(value)) to.setAttribute(k, value);
    const id = el.getAttribute("id");
    if (id) to.setAttribute("id", own(id));
    style(el, to);
    if (to.classList.contains("ltx_note")) to.setAttribute("tabindex", "0");
    if (name === "a") {
      const href = el.getAttribute("href") ?? "";
      // a place in this paper, or somewhere else on the web
      const here = href.startsWith("#") ? href : url(href, base).startsWith(`${base}#`) ? url(href, base).slice(base.length) : "";
      if (here) to.setAttribute("href", `#${own(here.slice(1))}`);
      else {
        const out = url(href, base);
        if (/^(https?|mailto):/.test(out)) {
          to.setAttribute("href", out);
          to.setAttribute("target", "_blank");
          to.setAttribute("rel", "noopener noreferrer");
        }
      }
    }
    for (const c of el.childNodes) copy(c, to);
    into.appendChild(to);
  };

  const body = document.createElement("div");
  body.className = "ax";
  for (const c of article.childNodes) copy(c, body);

  // arXiv shrinks a wide table or drawing with a CSS transform, which isn't copied, so the box measured for it would be the wrong size.
  // Only an icon in a line keeps its box (its drawing is made to fill it); anything larger takes its own size here.
  for (const box of body.querySelectorAll<HTMLElement>(".ltx_transformed_outer")) {
    const icon = !!box.querySelector("svg.ltx_picture") && !box.querySelector(".ltx_tabular") && parseFloat(box.style.width) < 100;
    if (icon) box.classList.add("ax-icon");
    else box.removeAttribute("style");
  }

  const sections: Section[] = [];
  for (const h of body.querySelectorAll<HTMLElement>(".ltx_title_abstract, h2.ltx_title")) {
    const home = h.closest<HTMLElement>("[id]") ?? h;
    if (!home.id) home.id = own(`s${sections.length}`);
    const title = (h.textContent ?? "").replace(/\s+/g, " ").trim();
    if (title) sections.push({ id: home.id, title });
  }
  const title = (body.querySelector(".ltx_title_document")?.textContent ?? "").replace(/\s+/g, " ").trim();
  return { title, body, sections };
}
