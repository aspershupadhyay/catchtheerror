// Markup that goes into a page once. React puts everything a server component makes into the page twice: as HTML, and again as data for
// itself, in case you move to another page without loading it. Ours are always loaded, so for a drawing the second copy is only weight.
//
// A server component keeps the markup here and gets a short key back; components/Once.tsx, which React does render on the server, puts the
// markup in the HTML; and only the key is in the data. Both run in the same process while a page is being built.

const store = ((globalThis as unknown as { __once?: Map<string, string> }).__once ??= new Map<string, string>());

/** the same markup always gets the same key, so a page that hasn't changed builds to the same file */
export function keep(html: string) {
  let h = 0x811c9dc5;
  for (let i = 0; i < html.length; i++) h = Math.imul(h ^ html.charCodeAt(i), 0x01000193) >>> 0;
  const key = `${h.toString(36)}-${html.length.toString(36)}`;
  store.set(key, html);
  return key;
}

export function kept(key: string) {
  const html = store.get(key);
  if (html === undefined) throw new Error(`once: nothing kept under ${key}`);
  return html;
}

export const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
