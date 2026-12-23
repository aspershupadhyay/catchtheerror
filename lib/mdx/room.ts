import type { Pt } from "@/lib/draw";

// Where the words beside an arrow go. A chart's note must never cover the line it's about, so it takes the emptiest of the
// places round its spot: left or right, over or under, near or a little further.

export type Room = { left: boolean; up: boolean; /** pixels further out than usual */ far: number };

/** the picture on a wide screen and on a phone, and how wide a note may be on each */
const SCREENS = [
  { w: 620, h: 260, most: 180 },
  { w: 310, h: 190, most: 146 },
] as const;
/** a letter of the handwriting at a note's size, and one of its lines */
const LETTER = 8.4;
const LINE = 20.4;

/** how much of the lines a note would cover, in pixels of line, plus a lot for every pixel it hangs off the picture */
export function covers({ left, up, far }: Room, text: string, [x, y]: Pt, lines: readonly (readonly Pt[])[]) {
  let sum = 0;
  for (const { w, h, most } of SCREENS) {
    const long = text.length * LETTER;
    // words don't break where the edge is, so a note of two lines or more is a bit longer than it measures
    const rows = long <= most ? 1 : Math.ceil((long * 1.12) / most);
    const [wide, tall] = [Math.min(long, most) + 10, rows * LINE + 2];
    const [px, py] = [(x / 100) * w, (y / 100) * h];
    const l = left ? px - 20 - wide : px + 20;
    const t = up ? py - 32 - far - tall : py + 32 + far;
    sum += 3 * (Math.max(0, -l) + Math.max(0, l + wide - w) + Math.max(0, -10 - t) + Math.max(0, t + tall - h + 4));
    for (const line of lines)
      for (let i = 1; i < line.length; i++) {
        const [a, b] = [line[i - 1], line[i]];
        const [ax, ay, bx, by] = [(a[0] / 100) * w, (a[1] / 100) * h, (b[0] / 100) * w, (b[1] / 100) * h];
        const len = Math.hypot(bx - ax, by - ay);
        for (let d = 0; d < len; d += 3) {
          const [qx, qy] = [ax + ((bx - ax) * d) / len, ay + ((by - ay) * d) / len];
          if (qx > l - 2 && qx < l + wide + 2 && qy > t - 3 && qy < t + tall + 3) sum += 3;
        }
      }
  }
  return sum;
}

export function roomFor(text: string, at: Pt, lines: readonly (readonly Pt[])[]): Room {
  const usual = { left: at[0] > 55, up: at[1] > 46, far: 0 };
  const places = [0, 26, 52, 84, 116].flatMap((far) => [usual, { ...usual, up: !usual.up }, { ...usual, left: !usual.left }, { left: !usual.left, up: !usual.up, far: 0 }].map((p) => ({ ...p, far })));
  // near is better than far, and the usual side better than the other, when there's nothing in it
  const cost = (p: Room, i: number) => covers(p, text, at, lines) + p.far / 6 + i / 10;
  return places.map((p, i) => ({ p, c: cost(p, i) })).reduce((a, b) => (b.c < a.c ? b : a)).p;
}
