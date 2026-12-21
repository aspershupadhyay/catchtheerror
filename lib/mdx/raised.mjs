// Raised characters (e⁷⁰⁹, pⁿ) as real superscripts. Newsreader only draws ¹ ² ³, so any other raised digit would come
// from a different font in the middle of a number. Lessons keep typing them; the page sets them as <sup>.
const DOWN = { "⁰": "0", "¹": "1", "²": "2", "³": "3", "⁴": "4", "⁵": "5", "⁶": "6", "⁷": "7", "⁸": "8", "⁹": "9", ⁿ: "n" };
const RUN = /([⁰¹²³⁴⁵⁶⁷⁸⁹ⁿ]+)/;

/**
 * Splits text into plain and raised parts, the raised ones back in normal digits.
 * @param {string} text
 * @returns {{ text: string, up: boolean }[]}
 */
export const splitRaised = (text) =>
  text
    .split(RUN)
    .map((t, i) => (i % 2 ? { text: [...t].map((c) => DOWN[/** @type {keyof typeof DOWN} */ (c)]).join(""), up: true } : { text: t, up: false }))
    .filter((p) => p.text);

/** The same for lesson prose, at build time. Code keeps its characters: the mono font draws them. */
export default function rehypeRaised() {
  /** @param {any} node */
  const walk = (node) => {
    if (!node.children || node.tagName === "code" || node.tagName === "pre") return;
    node.children = node.children.flatMap((/** @type {any} */ c) => {
      if (c.type !== "text" || !RUN.test(c.value)) return walk(c), [c];
      return splitRaised(c.value).map((p) =>
        p.up ? { type: "element", tagName: "sup", properties: {}, children: [{ type: "text", value: p.text }] } : { type: "text", value: p.text },
      );
    });
  };
  return walk;
}
