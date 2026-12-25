// What a reader does with a paper stays in their own browser: saved, highlighted, noted and how far they got. One entry a paper,
// under cte:paper:<arXiv id>, or cte:paper:daily/<name> for one we've explained. Nothing here is ever sent anywhere.

export type Mark = {
  id: string;
  /** which page of a PDF it's on; nothing on a paper's web version */
  page?: number;
  /** where it starts and ends, counted in letters from the top of the paper, or of its page */
  s: number;
  e: number;
  quote: string;
  /** a few letters either side, to find it again if the paper's page changes */
  before: string;
  after: string;
  note: string;
  /** which marker: see MARKERS */
  c?: number;
};

/** the four highlighter pens, in the order they're offered (styles/papers.css colours them) */
export const MARKERS = ["Yellow", "Green", "Blue", "Pink"] as const;
export type Kept = { saved?: boolean; marks?: Mark[]; where?: string; at?: number; title?: string; big?: boolean };

const PREFIX = "cte:paper:";

export function read(id: string): Kept {
  try {
    const v = JSON.parse(localStorage.getItem(PREFIX + id) ?? "{}") as Kept;
    return v && typeof v === "object" ? v : {};
  } catch {
    return {};
  }
}

/** changes what's given and keeps the rest. False if the browser won't keep anything (a private window, a full disk) */
export function write(id: string, patch: Partial<Kept>) {
  try {
    localStorage.setItem(PREFIX + id, JSON.stringify({ ...read(id), ...patch }));
    return true;
  } catch {
    return false;
  }
}

/** the order the marks come in the paper */
export const inOrder = (a: Mark, b: Mark) => (a.page ?? 0) - (b.page ?? 0) || a.s - b.s;

export const isMine = (p: Kept) => !!(p.saved || p.marks?.length);

/** every paper this browser has saved or marked */
export function allMine() {
  try {
    return Object.keys(localStorage)
      .filter((k) => k.startsWith(PREFIX))
      .map((k) => ({ id: k.slice(PREFIX.length), ...read(k.slice(PREFIX.length)) }))
      .filter(isMine)
      .sort((a, b) => a.id.localeCompare(b.id));
  } catch {
    return [];
  }
}

/** where a kept paper is opened: ours to read is a page of its own */
export const keptHref = (id: string) => (id.startsWith("daily/") ? `/papers/${id}` : `/papers/read?id=${id}`);

/** the notes on a paper as a file to take away */
export function notesFile(id: string, title: string, marks: readonly Mark[], from = `https://arxiv.org/abs/${id}`) {
  const rows = [...marks].sort(inOrder).map((m) => `> ${m.quote.replace(/\s+/g, " ").trim()}\n${m.note.trim() ? `\n${m.note.trim()}\n` : ""}`);
  return `# ${title}\n\n${from}\n\n${rows.join("\n")}`;
}
