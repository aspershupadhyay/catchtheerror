import { plain } from "@/lib/dig/brain";
import { INK as DARKEST, type Rock } from "@/lib/dig/strata";
import { boneAt, drawBones, type Paint } from "./bones";
import { isCalm, isDark, onScheme, picture, sharp } from "./canvas";
import { drawDino, INK, spec, type Dino } from "./dino";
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
    (g, w, h, t) => {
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
      if (whole()) return drawDino(g, s, x, y, u, t, { still: isCalm(), flip: true, look: [-200, h / 2] });
      const faint: Paint = { fill: mix(rock.bg, rock.fg, 0.24), ink: mix(rock.bg, rock.fg, 0.52) };
      const look = (i: number): Paint => {
        const slug = lessons[i];
        if (i === hot) return { fill: "#fffdf6", ink: rock.fg === DARKEST ? INK : "#0c0a14" };
        if (slug && done.includes(slug)) return { fill: "#fff6df", ink: INK };
        return slug ? { fill: "#ffd23e", ink: INK } : faint;
      };
      drawBones(g, s, x, y, u, lessons.length, look, rock.bg, { flip: true });
    },
    whole,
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
    (g, w, h, t) => {
      const s = dinoOf(you());
      const u = Math.min((w - 20) / (wide(s) + 0.4), (h - 26) / ((s.tall + 0.6) * s.size * K));
      const talks = Math.max(0, Math.sin(t * 9)) * (Math.sin(t * 0.9) > -0.2 ? 0.7 : 0);
      drawDino(g, s, w / 2 + mid(s) * u, h - 16, u, t, { still: isCalm(), flip: true, look: [-300, h * 0.3], chew: isCalm() ? 0 : talks });
    },
    () => true,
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

/** the animal a word makes when our AI reads its spelling */
export function word(cv: HTMLCanvasElement, text: string) {
  const s = spec(plain(text) || "x");
  return picture(cv, (g, w, h) => {
    const u = Math.min((w - 14) / (wide(s) + 0.3), (h - 14) / ((s.tall + (s.mess > 0.3 ? 0.9 : 0.55)) * s.size * K));
    drawDino(g, s, w / 2 - mid(s) * u, h - 10, u, 1.2, { still: true, line: 0.07, look: [w * 3, h] });
  });
}

// ------------------------------------------------------------------------------------------------ big pictures
export type SceneName = "course" | "library" | "about" | "lost";
type Actor = { s: Dino; x: number; y: number; u: number; flip?: boolean; walk?: boolean; look?: number[] };
type Cast = { sky: Sky; ground: number; actors: (w: number, h: number, gy: number, words: Words) => (Actor | ((g: CanvasRenderingContext2D) => void))[] };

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
const lane = (w: number) => Math.max(20, w * 0.046) + 56;

const CASTS: Record<SceneName, Cast> = {
  course: {
    sky: "memory",
    ground: 0.8,
    actors: (W, H, gy, words) => {
      const big = W > 800;
      const s = dinoOf(readYou());
      const feet = Math.max(gy + 34, words.bottom + 90); // the winch stands clear of the button above it
      const u = big ? Math.min(W * 0.075, (gy - 60) / 5) : Math.min(W / 8.4, 42);
      return [...(W >= 1100 ? [winch(lane(W), feet, Math.min(98, feet - words.bottom - 14))] : []), { s, x: W * (big ? 0.72 : 0.6), y: gy + (big ? 40 : 26), u, flip: true, look: [0, H * 2] }];
    },
  },
  library: {
    sky: "letters",
    ground: 0.8,
    actors: (W, H, gy) => {
      const big = W > 800;
      const u = (k: number) => k * (big ? Math.min(W * 0.05, (gy - 70) / 5.6) : Math.min(W / 14, 30));
      const y = gy + (big ? 40 : 26);
      return [
        { s: dinoOf(readYou()), x: W * (big ? 0.54 : 0.26), y, u: u(1.05), look: [W, H * 2] },
        { s: spec("diplodocus"), x: W * (big ? 0.83 : 0.74), y, u: u(0.9), flip: true, look: [0, H * 2] },
      ];
    },
  },
  about: {
    sky: "end",
    ground: 0.78,
    actors: (W, H, gy) => {
      const big = W > 800;
      const four = [["qxvwk", 0.12, 0.62], ["htrixo", 0.36, 0.7], ["doruscaus", 0.6, 0.84], ["saurus", 0.85, 1]] as const;
      return four.slice(big ? 0 : 2).map(([add, x, k], i) => ({
        s: spec("maria" + add, { from: 5, who: "maria" }),
        x: W * (big ? x : [0.24, 0.7][i]),
        y: gy + (big ? 40 : 24),
        u: k * (big ? Math.min(W * 0.055, H * 0.085) : W / 11.5),
        walk: true,
      }));
    },
  },
  lost: {
    sky: "order",
    ground: 0.76,
    actors: (W, H, gy) => {
      const big = W > 800;
      // whatever address you typed, as our AI would draw it
      const s = spec(plain(location.pathname).slice(0, 18) || "qxvwk");
      return [{ s, x: W * (big ? 0.72 : 0.5), y: gy + (big ? 40 : 26), u: big ? Math.min(W * 0.075, (gy - 60) / 5) : Math.min(W / 8.4, 42) }];
    },
  },
};

/** where the title and the line under it (or `which`) end, measured from the picture's own corner */
function wordsOver(cv: HTMLCanvasElement, which = "h1, p"): Words {
  const from = cv.getBoundingClientRect();
  const ends = [...cv.parentElement!.querySelectorAll(which)].map((e) => e.getBoundingClientRect());
  return { right: Math.max(0, ...ends.map((r) => r.right - from.left)), bottom: Math.max(0, ...ends.map((r) => r.bottom - from.top)) };
}

/** a painted country with animals in it, at the top of a page */
export function scene(cv: HTMLCanvasElement, name: SceneName) {
  const { sky, ground, actors } = CASTS[name];
  const off = new AbortController();
  let land: HTMLCanvasElement | null = null;
  let cast: ReturnType<typeof actors> = [];
  let size = "";
  const p = picture(
    cv,
    (g, w, h, t) => {
      const now = `${w} ${h} ${isDark()}`;
      if (now !== size) {
        size = now;
        const gy = Math.round(h * ground);
        land = paintLand(sky, w, h, gy, sharp(), isDark(), wordsOver(cv));
        cast = actors(w, h, gy, wordsOver(cv, "h1, p, .go"));
      }
      g.drawImage(land!, 0, 0, w, h);
      for (const a of cast) {
        if (typeof a === "function") a(g);
        else drawDino(g, a.s, a.x - mid(a.s) * a.u * (a.flip ? -1 : 1), a.y, a.u, t, { still: isCalm(), walk: a.walk, flip: a.flip, look: a.look, line: a.u < 40 ? 0.075 : 0.055 });
      }
    },
    () => true,
  );
  onScheme(p.redraw, off.signal);
  return { ...p, stop: () => (off.abort(), p.stop()) };
}
