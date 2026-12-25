// Markup that goes into a page once. React puts everything a server component makes into the page twice: as HTML, and again as data for
// itself. For a drawing the second copy is only weight.
//
// A server component keeps the markup here and gets a short key back; components/Once.tsx, which React does render on the server, puts the
// markup in the HTML; and only the key is in the data. Both run in the same process while a page is being built.
//
// Somebody who moves to a page without loading it (lib/nav.ts) needs the markup too. So each piece is written down under its key while the
// site is built, and scripts/files.mjs puts the ones a page has into that page's file.

const store = ((globalThis as unknown as { __once?: Map<string, string> }).__once ??= new Map<string, string>());

/** only ever called while the site is being built. Not an import: this file is in the browser's code as well */
function note(key: string, html: string) {
  const fs = globalThis.process?.getBuiltinModule?.("node:fs");
  if (!fs) return;
  fs.mkdirSync(ONCE, { recursive: true });
  fs.writeFileSync(`${ONCE}/${key}`, html);
}
/** where the pieces are while the site is built */
const ONCE = ".next/once";

/** the same markup always gets the same key, so a page that hasn't changed builds to the same file */
export function keep(html: string) {
  let h = 0x811c9dc5;
  for (let i = 0; i < html.length; i++) h = Math.imul(h ^ html.charCodeAt(i), 0x01000193) >>> 0;
  const key = `${h.toString(36)}-${html.length.toString(36)}`;
  if (!store.has(key)) {
    store.set(key, html);
    if (process.env.NODE_ENV === "production") note(key, html);
  }
  return key;
}

export function kept(key: string) {
  const html = store.get(key);
  if (html === undefined) throw new Error(`once: nothing kept under ${key}`);
  return html;
}

export const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
