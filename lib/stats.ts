// The maths behind the labs, kept apart from the UI so it can be tested on its own.

/** Chance that an n-step task finishes with no errors, when each step is right with probability p (0–1). */
export const cleanRun = (p: number, n: number) => Math.pow(p, n);

export function cleanRunVerdict(total: number) {
  return total >= 0.9 ? "ship it" : total >= 0.5 ? "a coin flip, roughly" : total >= 0.1 ? "mostly fails" : "almost never finishes";
}

/**
 * Is the gap between two benchmark scores bigger than sampling noise? Scores are percentages on the same n questions.
 * Uses the Agresti–Caffo adjustment (add one success and one failure to each), so it stays sensible at 0%, 100% and
 * tiny n, and a 95% interval for the difference. Returns the raw gap and the noise margin, both in points.
 */
/** Standard error of one score on n questions, with the same adjustment leadCheck uses. p is 0–1. */
export function scoreError(p: number, n: number) {
  const size = Math.max(1, Math.round(n));
  const adj = (p * size + 1) / (size + 2);
  return Math.sqrt((adj * (1 - adj)) / (size + 2));
}

export function leadCheck(aPct: number, bPct: number, n: number) {
  const pa = Math.min(100, Math.max(0, aPct)) / 100;
  const pb = Math.min(100, Math.max(0, bPct)) / 100;
  const size = Math.max(1, Math.round(n));
  const adj = (p: number) => (p * size + 1) / (size + 2);
  const se = (p: number) => scoreError(p, size);
  const gap = Math.abs(pa - pb) * 100;
  const noise = 1.96 * Math.sqrt(se(pa) ** 2 + se(pb) ** 2) * 100;
  const real = Math.abs(adj(pa) - adj(pb)) * 100 > noise;
  return { gap, noise, real };
}

export const DEFAULT_PORT: Record<string, number> = { "http:": 80, "https:": 443, "ws:": 80, "wss:": 443, "ftp:": 21 };

/** The parts of a URL, as the URL anatomy lab shows them, or null if it isn't a full address. */
export function urlParts(value: string) {
  let u: URL;
  try {
    u = new URL(value.trim());
  } catch {
    return null;
  }
  return {
    scheme: u.protocol.replace(/:$/, ""),
    host: u.hostname,
    port: u.port || (DEFAULT_PORT[u.protocol] ? `${DEFAULT_PORT[u.protocol]} (default)` : ""),
    path: u.pathname,
    query: u.search.replace(/^\?/, ""),
    fragment: u.hash.replace(/^#/, ""),
    params: [...u.searchParams.entries()],
  };
}
