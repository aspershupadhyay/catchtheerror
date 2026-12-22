import { plain } from "@/lib/dig/brain";
import { INK as DARKEST, type Rock } from "@/lib/dig/strata";
import { boneAt, drawBones, type Paint } from "./bones";
import { isCalm, isDark, onScheme, picture, sharp } from "./canvas";
import { drawDino, INK, reach, spec, type Dino } from "./dino";
import { mix, paintLand, type Sky, type Words } from "./land";
import { dinoOf, readYou, type You } from "./progress";

// Every drawing outside the game: the skeletons in the rock, you at the bottom of the hole, the bucket, the word
// animals and the big pictures at the top of a page. Loaded after the page has painted (components/dig/Canvas.tsx).

const K = 0.94; // drawDino draws a creature this much of its size
const wide = (s: Dino) => (s.box[1] - s.box[0]) * s.size * K;
const mid = (s: Dino) => ((s.box[0] + s.box[1]) / 2) * s.size * K;

// ------------------------------------------------------------------------------------------------ a layer's skeleton
export type BonesProps = {
  rock: Rock;
  dino?: string;
  /** one entry a lesson: its slug once it's written */
  lessons: (string | undefined)[];
  done: readonly string[];
  you: You | null;
  /** the lesson being pointed at, or the one you're on */
  hot: number;
};
/** draws the skeleton in its rock, or the animal in colour once every bone is out. `at` finds the lesson under a point */
export function bones(cv: HTMLCanvasElement, get: () => BonesProps) {
  let key = "";
  let s: Dino = dinoOf(null);
  let spot = { x: 0, y: 0, u: 1 };
  const whole = () => {
    const p = get();
    return p.lessons.every((l) => l && p.done.includes(l));
  };
  const p = picture(
    cv,
    (g, w, h, t, speed) => {
      const { rock, dino, lessons, done, you, hot } = get();
      const now = dino ?? you?.name ?? "";
      if (now !== key || !key) {
        key = now;
        s = dino ? spec(dino) : dinoOf(you);
      }
      const k = s.size * K;
      const u = Math.min((w - 16) / (wide(s) + 0.4), (h - 14) / ((s.tall + s.up) * k));
      const x = w / 2 + mid(s) * u;
      const y = h - 8;
      spot = { x, y: y + s.by * u * k, u: u * k };
      if (whole()) return drawDino(g, s, x, y, u, t, { still: isCalm(), rest: !speed, flip: true, look: [-200, h / 2] });
      const faint: Paint = { fill: mix(rock.bg, rock.fg, 0.24), ink: mix(rock.bg, rock.fg, 0.52) };
      const look = (i: number): Paint => {
        const slug = lessons[i];
        if (i === hot) return { fill: "#fffdf6", ink: rock.fg === DARKEST ? INK : "#0c0a14" };
        if (slug && done.includes(slug)) return { fill: "#fff6df", ink: INK };
        return slug ? { fill: "#ffd23e", ink: INK } : faint;
      };
      drawBones(g, s, x, y, u, lessons.length, look, rock.bg, { flip: true });
    },
    { moving: whole, every: 40 },
  );
  return {
    ...p,
    at(clientX: number, clientY: number) {
      if (whole()) return -1;
      const b = cv.getBoundingClientRect();
      return boneAt(s, get().lessons.length, -(clientX - b.left - spot.x) / spot.u, (clientY - b.top - spot.y) / spot.u);
    },
  };
}

// ------------------------------------------------------------------------------------------------ you
/** you at the bottom of the hole, fixed, and talking */
export function talker(cv: HTMLCanvasElement, you: () => You | null) {
  return picture(
    cv,
    (g, w, h, t, speed) => {
      const s = dinoOf(you());
      const u = Math.min((w - 20) / (wide(s) + 0.4), (h - 26) / ((s.tall + 0.6) * s.size * K));
      const talks = Math.max(0, Math.sin(t * 9)) * (Math.sin(t * 0.9) > -0.2 ? 0.7 : 0) * speed;
      drawDino(g, s, w / 2 + mid(s) * u, h - 16, u, t, { still: isCalm(), rest: !speed, flip: true, look: [-300, h * 0.3], chew: isCalm() ? 0 : talks });
    },
    { moving: () => true, every: 40 },
  );
}

const WOOD = "#b9743a";
/** you in the bucket, on the rope that goes down beside the layers */
export function bucket(cv: HTMLCanvasElement, you: () => You | null) {
  return picture(cv, (g, w, h) => {
    const s = dinoOf(you());
    const k = s.size * K;
    g.strokeStyle = INK;
    g.lineWidth = 3;
    g.beginPath();
    g.moveTo(16, h - 62);
    g.quadraticCurveTo(w / 2, -34, w - 16, h - 62);
    g.stroke();
    // placed by the head, whatever the rest is like: it looks over the edge, and leans back so the tail is down inside
    const u = 15 / (s.head.r * k), U = u * k;
    g.save();
    g.beginPath();
    g.moveTo(0, 18);
    g.lineTo(w, 18);
    g.lineTo(w - 14, h - 56);
    g.lineTo(14, h - 56);
    g.clip();
    g.translate(w / 2 - 4, h - 88);
    g.rotate(-0.45);
    drawDino(g, s, -s.head.x * U, -(s.head.y + s.by) * U, u, 1.2, { still: true, line: 2.4 / U, look: [w * 2, h * 2], noShadow: true });
    g.restore();
    g.lineJoin = "round";
    g.beginPath();
    g.moveTo(12, h - 60);
    g.lineTo(w - 12, h - 60);
    g.lineTo(w - 24, h - 6);
    g.lineTo(24, h - 6);
    g.closePath();
    g.lineWidth = 6;
    g.strokeStyle = INK;
    g.stroke();
    g.fillStyle = WOOD;
    g.fill();
    g.lineWidth = 2.5;
    for (const f of [0.34, 0.5, 0.66]) {
      g.beginPath();
      g.moveTo(w * f, h - 58);
      g.lineTo(w * (0.5 + (f - 0.5) * 0.8), h - 8);
      g.stroke();
    }
    g.fillStyle = "#8d959f";
    g.fillRect(15, h - 46, w - 30, 9);
    g.strokeRect(15, h - 46, w - 30, 9);
  });
}

/** a course's animal, alive: it breathes and blinks when you get to it */
export function animal(cv: HTMLCanvasElement, name: string) {
  const s = spec(name);
  return picture(
    cv,
    (g, w, h, t, speed) => {
      const u = Math.min((w - 20) / (wide(s) + 0.3), (h - 20) / ((s.tall + 0.5) * s.size * K));
      drawDino(g, s, w / 2 + mid(s) * u, h - 12, u, t, { still: isCalm(), rest: !speed, flip: true, look: [-200, h * 0.8] });
    },
    { moving: () => true, every: 40 },
  );
}

/** the animal a word makes when our AI reads its spelling */
export function word(cv: HTMLCanvasElement, text: string) {
  const s = spec(plain(text) || "x");
  return picture(cv, (g, w, h) => {
    const u = Math.min((w - 14) / (wide(s) + 0.3), (h - 14) / ((s.tall + (s.mess > 0.3 ? 0.9 : 0.55)) * s.size * K));
    drawDino(g, s, w / 2 - mid(s) * u, h - 10, u, 1.2, { still: true, line: 0.07, look: [w * 3, h] });
  });
}

// ------------------------------------------------------------------------------------------------ big pictures
export type SceneName = "home" | "course" | "library" | "about" | "lost";
type Actor = {
  s: Dino;
  x: number;
  y: number;
  u: number;
  flip?: boolean;
  walk?: boolean;
  look?: number[];
  /** crosses the picture at this many pixels a second, and comes round again after `lap` of them */
  pace?: number;
  lap?: number;
};
type Cast = { sky: Sky; ground: number; actors: (w: number, h: number, gy: number, words: Words, dinos: string[]) => (Actor | ((g: CanvasRenderingContext2D) => void))[] };

/** the frame the bucket's rope hangs from, over the lane at the left of the course (styles/dig.css: .lane) */
const winch = (x: number, y: number, h: number) => (g: CanvasRenderingContext2D) => {
  const beam = (a: number, b: number, c: number, d: number, w: number) => {
    g.lineCap = "round";
    for (const [q, colour] of [[w + 6, INK], [w, WOOD]] as const) {
      g.strokeStyle = colour;
      g.lineWidth = q;
      g.beginPath();
      g.moveTo(a, b);
      g.lineTo(c, d);
      g.stroke();
    }
  };
  beam(x - h * 0.42, y, x - 4, y - h, 11);
  beam(x + h * 0.42, y, x + 4, y - h, 11);
  beam(x - h * 0.3, y - h * 0.3, x + h * 0.3, y - h * 0.3, 8);
  g.strokeStyle = INK;
  g.lineWidth = 3;
  g.beginPath();
  g.moveTo(x, y - h + 12);
  g.lineTo(x, y + 400);
  g.stroke();
  for (const [r, colour] of [[12, INK], [7, "#ffd23e"]] as const) {
    g.fillStyle = colour;
    g.beginPath();
    g.arc(x, y - h + 12, r, 0, 7);
    g.fill();
  }
};
/** the column the page is in (styles/globals.css: --column), so that a picture stands with the words and not at the edge of a wide window */
const column = (w: number, words: Words) => ({ from: words.left, wide: w - 2 * words.left });

const CASTS: Record<SceneName, Cast> = {
  // the whole library on its way somewhere: an animal for every course, however many there are
  home: {
    sky: "home",
    ground: 0.76,
    actors: (W, H, gy, words, dinos) => {
      const big = W > 800;
      // they walk along the bottom, clear of the words, which on a short phone come down to the sand
      const y = big ? Math.max(gy + 92, H - 46) : Math.min(H - 22, Math.max(gy + 40, words.bottom + 132));
      // under the words there's only so much height; the herd is as tall as fits
      const room = y - Math.max(words.bottom + 14, big ? 96 : 0);
      const cast = dinos.map((d) => spec(d));
      const u = Math.min(big ? Math.max(52, W * 0.052) : 32, room / Math.max(...cast.map((s) => (s.tall + 0.2) * s.size * K)));
      const gap = u * (big ? 1.5 : 1.1);
      let at = 0;
      const line = cast.map((s) => {
        const half = (wide(s) * u) / 2;
        at += half;
        const x = at;
        at += half + gap;
        return { s, x };
      });
      const lap = Math.max(at, W + 4 * gap);
      // the first of them starts on the right, near the words, and the rest follow it in from the left
      return line.map(({ s, x }) => ({ s, x: W * (big ? 0.94 : 0.9) - x, y, u, walk: true, pace: big ? 17 : 11, lap }));
    },
  },
  course: {
    sky: "memory",
    ground: 0.8,
    actors: (W, H, gy, words, dinos) => {
      const big = W > 800;
      const col = column(W, words);
      const s = dinos.length ? spec(dinos[0]) : dinoOf(readYou());
      const feet = Math.max(gy + 34, words.bottom + 90); // the winch stands clear of the button above it
      const y = gy + (big ? 40 : 30);
      // on a phone it stands under the button, so it's only as tall as the room there is
      const u = big ? Math.min((gy - 60) / 5, (col.wide * 0.46) / wide(s)) : Math.min(W / 8.4, 42, (W - 24) / wide(s), (y - words.bottom - 10) / ((s.tall + 0.15) * s.size * K));
      return [...(!dinos.length && W >= 1100 ? [winch(col.from + 56, feet, Math.min(98, feet - words.bottom - 14))] : []), { s, x: big ? col.from + col.wide * 0.77 : W * 0.56, y, u, flip: true, look: [0, H * 2] }];
    },
  },
  library: {
    sky: "letters",
    ground: 0.8,
    actors: (W, H, gy, words, dinos) => {
      const big = W > 800;
      const col = column(W, words);
      const at = (share: number, small: number) => (big ? col.from + col.wide * share : W * small);
      const u = (k: number) => k * (big ? Math.min(col.wide * 0.058, (gy - 70) / 5.6) : Math.min(W / 14, 30));
      const y = gy + (big ? 40 : 26);
      return [
        { s: spec(dinos[0]), x: at(0.56, 0.26), y, u: u(1.05), look: [W, H * 2] },
        { s: spec(dinos[1] ?? dinos[0]), x: at(0.86, 0.74), y, u: u(0.9), flip: true, look: [0, H * 2] },
      ];
    },
  },
  about: {
    sky: "end",
    ground: 0.78,
    actors: (W, H, gy, words) => {
      const big = W > 800;
      const col = column(W, words);
      const four = [["qxvwk", 0.12, 0.62], ["htrixo", 0.36, 0.7], ["doruscaus", 0.6, 0.84], ["saurus", 0.85, 1]] as const;
      return four.slice(big ? 0 : 2).map(([add, x, k], i) => ({
        s: spec("maria" + add, { from: 5, who: "maria" }),
        x: big ? col.from + col.wide * x : W * [0.24, 0.7][i],
        y: gy + (big ? 40 : 24),
        u: k * (big ? Math.min(col.wide * 0.062, H * 0.085) : W / 11.5),
        walk: true,
      }));
    },
  },
  lost: {
    sky: "order",
    ground: 0.76,
    actors: (W, H, gy, words) => {
      const big = W > 800;
      const col = column(W, words);
      // whatever address you typed, as our AI would draw it
      const s = spec(plain(location.pathname).slice(0, 18) || "qxvwk");
      return [{ s, x: big ? col.from + col.wide * 0.74 : W * 0.5, y: gy + (big ? 40 : 26), u: big ? Math.min(col.wide * 0.09, (gy - 60) / 5) : Math.min(W / 8.4, 42) }];
    },
  },
};

/** where the title and the line under it (or `which`) start and end, measured from the picture's own corner */
function wordsOver(cv: HTMLCanvasElement, which = "h1, p"): Words {
  const from = cv.getBoundingClientRect();
  const ends = [...cv.parentElement!.querySelectorAll(which)].map((e) => e.getBoundingClientRect());
  return { left: ends.length ? Math.min(...ends.map((r) => r.left - from.left)) : 0, right: Math.max(0, ...ends.map((r) => r.right - from.left)), bottom: Math.max(0, ...ends.map((r) => r.bottom - from.top)) };
}

/** where somebody who's walking has got to */
const across = (a: Actor, w: number, t: number) => {
  if (!a.pace || !a.lap || isCalm()) return a.x;
  // counted from the right-hand edge, so they leave on one side and come back in on the other
  const edge = w + (wide(a.s) * a.u) / 2 + 20;
  const back = (((edge - a.x - (t * a.pace)) % a.lap) + a.lap) % a.lap;
  return edge - back;
};

/**
 * An animal cut out of paper: it's drawn on a sheet of its own, and the sheet is slid across the picture. Sliding is
 * nearly free, so a whole herd can move smoothly while only one of them is redrawn at a time.
 */
function cutOut(a: Actor, d: number) {
  const { half, over, under } = reach(a.s, a.u);
  const sheet = document.createElement("canvas");
  sheet.width = Math.ceil(half * 2 * d);
  sheet.height = Math.ceil((over + under) * d);
  const g = sheet.getContext("2d")!;
  return {
    a,
    sheet,
    /** when it was last drawn; never, to begin with */
    at: -1,
    /** its sheet's corner on the picture, in the screen's own pixels: between two of them while it moves, on one when it stops */
    corner(x: number, moving: boolean) {
      const left = (x - half) * d;
      return [moving ? left : Math.round(left), Math.round((a.y - over) * d)] as const;
    },
    pose(t: number, speed: number) {
      g.setTransform(d, 0, 0, d, 0, 0);
      g.clearRect(0, 0, sheet.width, sheet.height);
      drawDino(g, a.s, half - mid(a.s) * a.u * (a.flip ? -1 : 1), over, a.u, t, {
        still: isCalm(),
        rest: !speed,
        walk: a.walk ? (isCalm() ? 1 : speed) : 0,
        flip: a.flip,
        look: a.look && [a.look[0] - a.x + half, a.look[1] - a.y + over],
        line: a.u < 40 ? 0.075 : 0.055,
      });
    },
  };
}

/** a painted country with animals in it, at the top of a page */
export function scene(cv: HTMLCanvasElement, name: SceneName, dinos: string[]) {
  const { sky, ground, actors } = CASTS[name];
  const off = new AbortController();
  let land: HTMLCanvasElement | null = null;
  let cast: ReturnType<typeof cutOut>[] = [];
  let under: [number, number, number, number][] = [];
  let size = "";
  const p = picture(
    cv,
    (g, w, h, t, speed) => {
      const d = sharp();
      const now = `${w} ${h} ${d} ${isDark()}`;
      if (now !== size) {
        size = now;
        const gy = Math.round(h * ground);
        land = paintLand(sky, w, h, gy, d, isDark(), wordsOver(cv));
        const on = land.getContext("2d")!;
        on.setTransform(d, 0, 0, d, 0, 0);
        cast = [];
        for (const a of actors(w, h, gy, wordsOver(cv, "h1, p, .go"), dinos))
          if (typeof a === "function") a(on);
          else cast.push(cutOut(a, d));
        under = [[0, 0, cv.width, cv.height]];
      }
      g.setTransform(1, 0, 0, 1, 0, 0);
      // only the ground they were standing on is painted again
      for (const r of under) {
        g.clearRect(...r);
        g.drawImage(land!, ...r, ...r);
      }
      const seen = cast.map((c) => ({ c, corner: c.corner(across(c.a, w, t), speed > 0) })).filter(({ c, corner: [x] }) => x < cv.width && x + c.sheet.width > 0);
      // while they move, whoever was drawn longest ago gets the next pose. Once they stop, everybody gets their last
      const oldest = seen.reduce((q, v) => (v.c.at < q.c.at ? v : q), seen[0]);
      for (const { c } of speed && oldest ? [oldest] : seen) {
        c.pose(t, speed);
        c.at = t;
      }
      under = [];
      for (const { c, corner: [x, y] } of seen) {
        if (c.at < 0) continue;
        g.drawImage(c.sheet, x, y);
        // the part of it that's on the picture, to the next whole pixel
        const [l, top] = [Math.max(0, Math.floor(x)), Math.max(0, y)];
        under.push([l, top, Math.min(cv.width, Math.ceil(x + c.sheet.width) + 1) - l, Math.min(cv.height, y + c.sheet.height) - top]);
      }
    },
    { moving: () => true, keep: true },
  );
  onScheme(p.redraw, off.signal);
  return { ...p, stop: () => (off.abort(), p.stop()) };
}
