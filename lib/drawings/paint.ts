import { forPhone, ROOM, svg, type Drawing } from "./index";

/** both layouts of a drawing, one for a page and one for a phone: the page's styles show the one that fits */
export function paint(spec: Drawing, name: string, lit?: string) {
  const one = (kind: "wide" | "narrow") => {
    const { box, inner } = svg(kind === "wide" ? spec.wide : forPhone(spec), name, ROOM[kind], lit);
    return `<svg class="sketch ${kind}" viewBox="${box}" aria-hidden="true">${inner}</svg>`;
  };
  return one("wide") + one("narrow");
}

export const said = (spec: Drawing, lit?: string) => (lit ? `${spec.alt} Here one part is picked out: ${lit}.` : spec.alt);
