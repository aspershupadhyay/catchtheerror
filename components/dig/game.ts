import copy from "@/content/game.json";
import type { Game } from "@/lib/content-schema";
import { ABC, carryOn, check, invent, next, pick, plain, REAL } from "@/lib/dig/brain";
import { NAMES } from "@/lib/dig/names";
import { NAME_KEY } from "@/lib/dig/who";
import { an, cap, fill, nth } from "@/lib/dig/words";
import { clock, isCalm, isDark, onScheme, seconds as now, sharp } from "./canvas";
import { clamp, drawDino, INK, reach, spec, type Dino } from "./dino";
import { drawEgg, drawShell, paintLand, type Sky } from "./land";
import { keepYou, readYou } from "./progress";

// The game in the first three lessons. The first one asks for your name, the AI finishes it badly, and you hatch as
// whatever it wrote; each lesson teaches it one thing and hatches you again. It draws on the canvas and fills in
// the markup of components/dig/Stage.tsx. What it says is in content/game.json; the AI is lib/dig/brain.ts.

export type GameLinks = Record<Game, string> & { course: string };
type Hatched = { add: string; s: Dino };
type Actor = {
  s: Dino;
  x: number;
  y: number;
  u: number;
  look?: number[] | null;
  flip?: boolean;
  walk?: boolean;
  /** it's an egg from `egg` until `hatch`, both in seconds */
  egg?: number;
  hatch?: number;
  nudge?: number;
  leave?: number;
  gone?: boolean;
  feed?: boolean;
  label?: string;
  sub?: string;
  stamp?: number;
};
type Button = [label: string, press: () => void, quiet?: boolean];

/** you, carried through the lessons without leaving this tab */
const me: { who: string; past: (Hatched | undefined)[]; back: number } = { who: "", past: [], back: 3 };

/** the name typed on the home page, if that's where you've come from: used once, then forgotten */
function broughtName() {
  try {
    const name = sessionStorage.getItem(NAME_KEY);
    sessionStorage.removeItem(NAME_KEY);
    return name ?? "";
  } catch {
    return "";
  }
}

export function startGame(
  root: HTMLElement,
  o: { scene: Game; links: GameLinks; open: (href: string) => void; fixed: (game: Game) => void },
) {
  const $ = <T extends HTMLElement>(q: string) => root.querySelector<T>(q)!;
  const cv = $<HTMLCanvasElement>(".st-land");
  const g = cv.getContext("2d")!;
  const sayEl = $(".st-say");
  const TITLE = $(".st-title");
  const P = $(".st-text");
  const act = $(".st-act");
  const deck = $(".st-deck");
  const nameEl = $(".st-name");
  const blocks = $(".st-blocks");
  const mem = $(".st-mem");
  const form = root.querySelector("form");
  const input = root.querySelector<HTMLInputElement>("form input");

  const off = new AbortController();
  const { signal } = off;
  const calm = isCalm();
  const sleep = (ms: number) => new Promise((r) => setTimeout(r, calm ? Math.min(ms, 60) : ms));
  let W = 0, H = 0, gy = 0, dpr = 1, raf = 0, run = 0, chew = 0, due = 0;
  let whole = true; // the next drawing covers the whole stage, not only where the animals are
  let who = ""; // who was drawn last, and where
  // everybody breathes while something's going on, and rests when nothing has for a while
  const life = clock();
  const stir = () => {
    life.stir();
    if (!raf) raf = requestAnimationFrame(frame);
  };
  let land: HTMLCanvasElement | null = null;
  let clearTo = 0; // how far down the words came when the country was painted
  let sky: Sky = o.scene;
  let look: number[] | null = null;
  let actors: Actor[] = [];
  let food: { w: string; t: number; x: number; y: number; arc: number; r: number }[] = [];
  const actor = (a: Omit<Actor, "x" | "y" | "u">): Actor => ({ x: 0, y: 0, u: 1, ...a });

  // ------------------------------------------------------------------------------------------- the picture
  const wide = () => W > 800;
  /** how far down the stage the words end */
  const under = () => sayEl.getBoundingClientRect().bottom - root.getBoundingClientRect().top;
  function layout() {
    if (!root.clientWidth) return;
    W = root.clientWidth;
    H = root.clientHeight;
    dpr = sharp();
    if (cv.width !== Math.round(W * dpr) || cv.height !== Math.round(H * dpr)) {
      cv.width = W * dpr;
      cv.height = H * dpr;
    }
    const at = { home: [0.66, 0.655], letters: [0.6, 0.5], order: [0.56, 0.47], memory: [0.43, 0.335], end: [0.72, 0.43] }[sky];
    gy = Math.round(H * at[wide() ? 0 : 1]);
    // the last picture needs room for four of you under the words
    if (!wide() && sky === "end") gy = Math.max(gy, Math.round(under() + 74));
    clearTo = under();
    land = paintLand(sky, W, H, gy, dpr, isDark(), { left: 0, right: P.getBoundingClientRect().right - root.getBoundingClientRect().left, bottom: clearTo });
    place();
    if (nameEl.childElementCount) fit();
    whole = true;
    stir();
  }
  /** where everybody stands */
  function place() {
    if (sky === "memory") {
      const { first, last, single } = sand();
      const cols = single ? actors.length : wide() ? 4 : 2, rows = Math.ceil(actors.length / cols);
      const u = wide() ? Math.min(W / 33, 44) : Math.min(W / 13.6, 28), tall = single ? last - under() - 12 : (last - first) / Math.max(1, rows - 1) - 34;
      actors.forEach((a, i) => {
        const row = Math.floor(i / cols);
        a.x = (W * ((i % cols) + 0.5 + (wide() ? (row % 2 ? 0.05 : -0.05) : 0))) / cols;
        a.y = single ? last : first + (rows > 1 ? (row * (last - first)) / (rows - 1) : 0);
        a.u = Math.min(u, tall / ((a.s.tall + a.s.up) * a.s.size));
      });
    } else if (sky === "end") {
      const skip = 4 - actors.length, below = act.getBoundingClientRect().bottom - root.getBoundingClientRect().top + 10;
      actors.forEach((a, i) => {
        const k = i + skip;
        if (wide()) {
          a.x = W * [0.12, 0.32, 0.555, 0.81][k];
          a.y = gy + 62;
          a.u = Math.min(W * [0.036, 0.04, 0.046, 0.058][k], H * [0.062, 0.07, 0.08, 0.1][k], (gy * [0.4, 0.45, 0.5, 0.86][k]) / (a.s.tall * a.s.size * 0.94));
          // the first two stand under the buttons
          if (k < 2) a.u = Math.min(a.u, Math.max(16, (a.y - below) / ((a.s.tall + a.s.up) * a.s.size)));
        } else {
          a.x = W * (i % 2 ? 0.74 : 0.27);
          a.y = gy + 52 + Math.floor(i / 2) * Math.min(178, H - gy - 185);
          a.u = Math.min(W / 12.4, 34, (H - gy) / 13);
        }
      });
    } else {
      const room = gy + 26 - (wide() ? 90 : under() + 8);
      for (const a of actors) {
        a.x = wide() ? W * (sky === "home" ? 0.67 : 0.7) : W * 0.5;
        a.y = gy + (wide() ? 34 : 24);
        a.u = Math.min(wide() ? W * 0.085 : W / 5.7, Math.max(24, room / Math.max(wide() ? 4.3 : 3.9, a.s.tall * a.s.size * 0.94 + 0.25)));
      }
    }
    // nobody's nose or tail goes over the edge
    for (const a of actors) a.u = Math.min(a.u, (Math.min(a.x, W - a.x) - 8) / (((a.s.box[1] - a.s.box[0]) / 2) * a.s.size * 0.94));
  }
  /** the sand between the horizon and the slider. Two rows of animals need room; a short window gets one, along the bottom */
  function sand() {
    const first = gy + (wide() ? 84 : 60), last = H - (wide() ? 258 : 262);
    return { first, last, single: last - first < (wide() ? 150 : 96) };
  }
  /** something that has to be seen to the end: an egg, a stamp, names in the air, somebody leaving */
  const busy = (t: number) => food.length > 0 || chew > 0.02 || actors.some((a) => a.leave || (a.egg && t - a.egg < 0.7) || (a.hatch && a.hatch - t < 9 && t < a.hatch + 1.2) || (a.stamp && t < a.stamp + 0.4));
  function frame(at = performance.now()) {
    raf = 0;
    if (document.hidden || !root.clientWidth || root.getBoundingClientRect().bottom < 0) return;
    const t = now(), on = busy(t);
    if (!land || (!on && at < due)) return void (raf = requestAnimationFrame(frame));
    if (on) life.stir(1);
    const { time, speed, stopped } = life.tick();
    const them = actors.map((a) => [a.s.name, a.label, a.x, a.y, a.u].join()).join(";");
    if (them !== who) whole = true;
    who = them;
    const from = performance.now();
    g.save();
    g.setTransform(1, 0, 0, 1, 0, 0);
    if (!on && !whole) {
      g.beginPath();
      for (const a of actors) {
        const { half, over, under: below } = reach(a.s, a.u);
        g.rect(Math.floor((a.x - half) * dpr), Math.floor((a.y - over) * dpr), Math.ceil(2 * half * dpr), Math.ceil((over + below) * dpr));
      }
      g.clip();
    }
    whole = on; // once it's over, one more drawing clears up after it
    g.drawImage(land, 0, 0);
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    chew *= 0.9;
    const named: Actor[] = [];
    for (const a of actors) {
      const mid = ((a.s.box[0] + a.s.box[1]) / 2) * a.u * a.s.size * 0.94;
      let x = a.x - mid * (a.flip ? -1 : 1), y = a.y;
      if (a.leave) {
        const q = t - a.leave;
        x += q * q * W * 1.5;
        y -= Math.abs(Math.sin(q * 9)) * 30;
        if (x > W * 1.6) a.gone = true;
      }
      if (a.egg && a.hatch && t < a.hatch) {
        const left = a.hatch - t, k = clamp(1 - left / 1.1), fall = clamp((t - a.egg) / 0.45), nudge = Math.max(0, 1 - (t - (a.nudge ?? -9)) / 0.5);
        const wob = calm ? 0 : Math.sin(t * 26) * (0.02 + 0.13 * k * k) * (left < 9 ? 1 : 0) + Math.sin(t * 22) * 0.2 * nudge;
        drawEgg(g, a.s, a.x, a.y - (calm ? 0 : (1 - fall) ** 2 * H * 0.9), a.u * 1.05, k, wob);
        continue;
      }
      const grow = a.hatch && !calm ? clamp((t - a.hatch) / 0.95) : 1;
      drawDino(g, a.s, x, y, a.u, time, { still: calm, rest: !speed, look: look ?? a.look, grow, flip: a.flip, walk: a.walk ? (calm ? 1 : speed) : 0, chew: a.feed ? clamp(chew) : 0, line: a.u < 40 ? 0.075 : a.u < 60 ? 0.065 : 0.05 });
      if (a.hatch) drawShell(g, a.s, a.x, a.y, a.u * 1.05, calm ? 1 : (t - a.hatch) / 0.8);
      if (a.label) named.push(a);
    }
    // the names go on last, so nobody's horns cover the name above them
    for (const a of named) tag(a, a.label!, t);
    actors = actors.filter((a) => !a.gone);
    // names on their way to be eaten
    const mouth = actors[0]?.s.mouth;
    if (food.length && mouth) {
      g.font = `600 ${wide() ? 22 : 16}px Newsreader, Georgia, serif`;
      g.textAlign = "center";
      g.textBaseline = "middle";
      food = food.filter((f) => {
        const q = (t - f.t) / 0.85;
        if (q < 0) return true;
        if (q >= 1) {
          chew = 1.25;
          return false;
        }
        const e = q * q, x = f.x + (mouth[0] - f.x) * e, y = f.y + (mouth[1] - f.y) * e - Math.sin(q * 3.1) * 60 * f.arc, z = 1 - e * 0.72;
        g.save();
        g.translate(x, y);
        g.rotate(f.r * (1 - q));
        g.scale(z, z);
        const w = g.measureText(f.w).width + 22, h = wide() ? 36 : 28;
        g.fillStyle = INK;
        g.fillRect(-w / 2 - 2, -h / 2 - 2, w + 4, h + 4);
        g.fillStyle = "#fffaf0";
        g.fillRect(-w / 2, -h / 2, w, h);
        g.fillStyle = INK;
        g.fillText(f.w, 0, 1);
        g.restore();
        return true;
      });
    }
    g.restore();
    // breathing doesn't need sixty drawings a second, and a slow phone gets fewer still
    due = at + Math.max(33, (performance.now() - from) * 2.5) - 4;
    if (on || !stopped) raf = requestAnimationFrame(frame);
  }
  /** a name under an animal, stamped when it's a real one */
  function tag(a: Actor, label: string, t: number) {
    const size = sky === "end" ? (wide() ? 24 : 16) : wide() ? 20 : 15, y = a.y + size * 1.35;
    g.textAlign = "center";
    g.textBaseline = "alphabetic";
    g.fillStyle = isDark() ? "#fdf3d8" : INK;
    g.font = `600 ${size}px Newsreader, Georgia, serif`;
    g.fillText(label, a.x, y + 4);
    if (a.sub) {
      g.font = `400 ${wide() ? 17 : 13}px Newsreader, Georgia, serif`;
      g.globalAlpha = 0.85;
      g.fillText(a.sub, a.x, y + size + 4);
      g.globalAlpha = 1;
    }
    if (a.stamp && t > a.stamp) {
      const k = calm ? 1 : clamp((t - a.stamp) / 0.16), z = 2.2 - 1.2 * k, s = Math.max(17, a.u * 0.56);
      g.save();
      g.globalAlpha = k;
      g.translate(a.x, a.y - a.u * 1.5);
      g.rotate(-0.16);
      g.scale(z, z);
      g.font = `600 ${s}px Newsreader, Georgia, serif`;
      const w = g.measureText(copy.memory.stamp).width + s * 0.8;
      g.fillStyle = "#fffaf0";
      g.fillRect(-w / 2, -s * 0.8, w, s * 1.5);
      g.lineWidth = s * 0.13;
      g.strokeStyle = g.fillStyle = "#d9281c";
      g.strokeRect(-w / 2, -s * 0.8, w, s * 1.5);
      g.textBaseline = "middle";
      g.fillText(copy.memory.stamp, 0, 1);
      g.restore();
    }
  }

  // ------------------------------------------------------------------------------------------- words and buttons
  function say(title: string, text = "") {
    TITLE.textContent = title;
    P.textContent = text;
    if (!land) return;
    if (!wide() && under() > clearTo + 1) layout();
    else place();
  }
  function buttons(...list: Button[]) {
    act.replaceChildren(
      ...list.map(([label, press, quiet]) => {
        const b = document.createElement("button");
        b.type = "button";
        b.textContent = label;
        b.className = quiet ? "quiet" : "go";
        b.onclick = press;
        return b;
      }),
    );
  }
  const span = (c: string, k: string) => {
    const s = document.createElement("span");
    s.className = k;
    s.textContent = c === " " ? "\u00a0" : c;
    s.setAttribute("aria-hidden", "true");
    return s;
  };
  /** the name in big letters: yours, then what the AI added, with a red caret under each letter no real dinosaur would put there */
  function letters(add: string, marks = true, unfinished = false) {
    const p = plain(me.who), { bad } = check(p + add, p.length, unfinished);
    nameEl.replaceChildren(...[...cap(me.who)].map((c) => span(c, "you")), ...[...add].map((c, i) => span(c, marks && bad[p.length + i] ? "added bad" : "added")));
    nameEl.setAttribute("aria-label", cap(me.who) + add);
    fit();
  }
  const ruler = document.createElement("canvas").getContext("2d")!;
  function fit(extra = 0) {
    ruler.font = "600 100px Newsreader, Georgia, serif";
    const w = ruler.measureText(nameEl.textContent + "n".repeat(extra)).width * 0.985 || 1;
    const max = sky === "order" ? (wide() ? 88 : 56) : wide() ? Math.min(99, H * 0.13) : 72;
    nameEl.style.fontSize = Math.min(max, (deck.clientWidth / w) * 100) + "px";
  }
  function clear() {
    nameEl.replaceChildren();
    nameEl.removeAttribute("aria-label");
  }

  const creature = (add: string, unfinished = false) => spec(plain(me.who) + add, { unfinished, from: plain(me.who).length, who: me.who.toLowerCase() });
  /** writes your name letter by letter, then hatches you. `level` is how it picks: -1 from a hat, 0 by how common a letter is, or how many letters it looks back */
  async function hatch(level: number, my: number): Promise<Hatched | null> {
    let add = carryOn(me.who, level);
    // the first two have to show the problem, so a lucky draw goes back in the hat
    const start = plain(me.who);
    const tooGood = () => {
      const { mess } = creature(add);
      if (level < 0) return mess < 0.8;
      return level === 0 && (mess < 0.3 || mess > 0.75 || !check(start + add, start.length).bad.some(Boolean));
    };
    for (let i = 0; i < 60 && tooGood(); i++) add = carryOn(me.who, level);
    for (let i = 0; i < 200 && level > 1 && (REAL.has(start + add) || creature(add).mess > 0); i++) add = carryOn(me.who, level);
    act.replaceChildren();
    const s = creature(add), a = actor({ s, egg: now(), hatch: now() + 99, look: null });
    actors = [a];
    place();
    letters("", false);
    fit(add.length * 0.9);
    const size = nameEl.style.fontSize;
    await sleep(520);
    if (my !== run) return null;
    for (const c of add) {
      nameEl.append(span(c, "added drop"));
      nameEl.style.fontSize = size;
      a.nudge = now();
      await sleep(level < 0 ? 170 : 120);
      if (my !== run) return null;
    }
    a.hatch = now() + (calm ? 0 : 1.05);
    await sleep(1450);
    if (my !== run) return null;
    letters(add);
    return { add, s };
  }

  // ------------------------------------------------------------------------------------------- the letter blocks
  type Laid = "keys" | "bars" | "odds";
  const keys = () => [...blocks.children] as HTMLButtonElement[];
  const block = (c: string) => blocks.querySelector<HTMLButtonElement>(`[data-c="${c}"]`)!;
  function lay(mode: Laid, press?: (letter: string) => void) {
    blocks.className = `st-blocks ${mode}`;
    blocks.hidden = false;
    if (!blocks.childElementCount)
      for (const c of ABC) {
        const b = document.createElement("button");
        const face = document.createElement("b");
        b.type = "button";
        b.dataset.c = face.textContent = c;
        b.append(document.createElement("i"), face);
        blocks.append(b);
      }
    for (const b of keys()) {
      const c = b.dataset.c!;
      b.disabled = !press;
      b.onclick = press ? () => press(c) : null;
      b.classList.remove("guess", "win", "never");
      b.style.cssText = "";
      b.setAttribute("aria-label", c.toUpperCase());
    }
  }

  // ------------------------------------------------------------------------------------------- the scenes
  /** the name it starts with, before you've typed yours */
  function example() {
    const { name, letters: add } = copy.example;
    me.who = name;
    actors = [actor({ s: creature(add) })];
    letters(add);
    me.who = "";
  }

  async function born(my: number) {
    if (form) form.hidden = true;
    say(copy.wait, copy.born.writing);
    const out = await hatch(-1, my);
    if (!out) return;
    me.past = [out];
    say(copy.born.title, copy.born.text);
    buttons([copy.born.next, () => go("letters")], [copy.again, () => void born(++run), true]);
  }

  const SCENES: Record<Sky, (my: number) => void> = {
    home() {
      me.who = "";
      me.past = [];
      example();
    },
    letters(my) {
      const c = copy.letters;
      say(c.title, c.text);
      actors = [actor({ s: me.past[0]!.s, look: null, feed: true })];
      clear();
      buttons();
      lay("keys", (guess) => {
        lay("keys");
        block(guess).classList.add("guess");
        say(c.findOut, c.everyName);
        buttons([fill(c.feed, { n: NAMES.length.toLocaleString("en") }), () => void feed(guess, my)]);
      });
    },
    order(my) {
      const c = copy.order, last = plain(me.who).slice(-1);
      say(c.title, last ? fill(c.text, { last: last.toUpperCase(), an: an(last) }) : c.start);
      let add = "";
      buttons();
      letters("");
      actors = [actor({ s: me.past[1]!.s })];
      const wrote = () => plain(me.who) + add;
      const write = (letter: string) => {
        add += letter;
        letters(add, true, true);
        actors = [actor({ s: creature(add, true) })];
        place();
      };
      const done = () => {
        blocks.hidden = true;
        letters(add);
        const s = creature(add), rough = s.mess > 0.12;
        actors = [actor({ s })];
        place();
        say(rough ? c.yours : c.job, rough ? c.yoursText : c.jobText);
        buttons(
          [
            c.try,
            async () => {
              say(copy.wait, c.writing);
              const out = await hatch(1, my);
              if (!out) return;
              me.past[2] = out;
              o.fixed("order");
              after(2);
            },
          ],
          [c.restart, () => go("order"), true],
        );
      };
      const ask = () => {
        const seen = next(wrote(), 1);
        lay("odds", take);
        for (const b of keys()) {
          const p = seen.filter((x) => x === b.dataset.c).length / seen.length;
          b.style.setProperty("--s", (Math.sqrt(p) * 1.32).toFixed(3));
          b.classList.toggle("never", !p);
          b.setAttribute("aria-label", `${b.dataset.c!.toUpperCase()}, ${Math.round(p * 100)}%`);
        }
      };
      const auto = async () => {
        lay("odds");
        buttons();
        while (add.length < 10) {
          const x = pick(next(wrote(), 1));
          if (x === "." && add.length < 4) continue;
          if (x === ".") break;
          write(x);
          await sleep(330);
          if (my !== run) return;
        }
        done();
      };
      const take = (letter: string) => {
        // the same share as the block's own label: the end of a name counts as something that can come next
        const seen = next(wrote(), 1);
        const share = (x: string) => Math.round((100 * seen.filter((y) => y === x).length) / seen.length);
        const best = [...ABC].sort((a, b) => share(b) - share(a))[0], first = !add, from = wrote().slice(-1).toUpperCase();
        const known = seen.includes(letter), words = { pick: letter.toUpperCase(), best: best.toUpperCase(), from, share: share(best) };
        write(letter);
        if (first) {
          const rest = letter === best ? "" : fill(known ? c.onlyShare : c.neverShare, { pick: words.pick, share: share(letter) || c.under });
          say(fill(letter === best ? c.yes : known ? c.usually : c.never, words), fill(from ? c.after : c.first, words) + rest + c.keep);
        } else if (!known) say(c.ouch, fill(c.ouchText, words));
        else if (add.length === 3) say(c.going, c.goingText);
        if (add.length >= 10) return done();
        ask();
        buttons(...(add.length > 2 ? ([[c.done, done]] as Button[]) : []), [c.blocks, () => void auto(), true]);
      };
      lay("keys", take);
    },
    memory(my) {
      const c = copy.memory;
      clear();
      mem.hidden = false;
      say(c.title, c.text);
      const range = mem.querySelector<HTMLInputElement>("input")!, sees = $(".st-sees"), backs = mem.querySelector("label")!, { single } = sand(), n = single ? (wide() ? 4 : 2) : wide() ? 8 : H < 720 ? 4 : 6;
      const copies = (k: number) => {
        let c = 0;
        for (let i = 0; i < 400; i++) c += Number(REAL.has(invent(k)));
        return Math.round(c / 4);
      };
      let k = 1;
      const show = (moved: boolean) => {
        k = Number(range.value);
        sees.replaceChildren(...[...c.word].map((x, i) => span(x, i >= c.word.length - k ? "in" : "out")), span("?", "ask"));
        backs.textContent = fill(k > 1 ? c.backs : c.back, { n: k });
        const t = now(), names = new Set<string>();
        while (names.size < n) names.add(invent(k));
        actors = [...names].map((w, i) => actor({ s: spec(w), label: cap(w), hatch: t + i * 0.05 - 0.1, flip: i % 3 === 1, stamp: REAL.has(w) ? t + 0.75 + i * 0.09 : 0 }));
        place();
        if (!moved) return;
        const share = copies(k);
        const [title, text] = k < 2 ? c.one : k < 3 ? c.two : k === 3 ? c.three : k === 4 ? c.four : share > 98 ? c.all : c.more;
        say(title, fill(text, { share }));
        buttons([fill(c.use, { n: k }), use]);
      };
      const use = async () => {
        if (k > 4 || k < 2) {
          say(...((k < 2 ? c.useOne : c.useMany) as [string, string]));
          mem.classList.remove("nope");
          void mem.offsetWidth; // so the shake runs again
          mem.classList.add("nope");
          return;
        }
        me.back = k;
        mem.hidden = true;
        root.dataset.solo = "";
        sky = "home";
        layout();
        say(c.last, fill(c.writing, { n: k }));
        const out = await hatch(k, my);
        if (!out) return;
        me.past[3] = out;
        keepYou({ name: plain(me.who) + out.add, from: plain(me.who).length, who: me.who.toLowerCase() });
        o.fixed("memory");
        after(3);
      };
      range.value = "1";
      range.oninput = () => {
        if (Number(range.value) !== k) show(true);
      };
      buttons([fill(c.use, { n: 1 }), use]);
      show(false);
    },
    end() {
      const c = copy.end;
      clear();
      say(c.title, c.text);
      actors = me.past.flatMap((q, i) => {
        if (!q) return [];
        const label = cap(me.who) + q.add;
        return [actor({ s: q.s, label: !wide() && label.length > 17 ? `${label.slice(0, 16)}…` : label, sub: c.labels[i], walk: true })];
      });
      buttons([c.under, () => o.open(o.links.course)], [c.else, () => o.open(o.links.letters), true]);
    },
  };

  /** what it says once you've come out of a fix: 1 = letters, 2 = order, 3 = memory */
  function after(fix: 1 | 2 | 3) {
    const again: Button = [
      copy.again,
      async () => {
        say(copy.wait, copy.same);
        const out = await hatch([0, 0, 1, me.back][fix], run);
        if (!out) return;
        me.past[fix] = out;
        if (fix === 3) keepYou({ name: plain(me.who) + out.add, from: plain(me.who).length, who: me.who.toLowerCase() });
        after(fix);
      },
      true,
    ];
    if (fix === 1) {
      const c = copy.letters, p = plain(me.who), w = p + me.past[1]!.add, i = check(w, p.length).bad.findIndex(Boolean);
      say(c.better, i > 0 ? fill(c.betterPair, { from: w[i - 1].toUpperCase(), to: w[i].toUpperCase() }) : c.betterText);
      buttons([c.next, () => o.open(o.links.order)], again);
    } else if (fix === 2) {
      say(copy.order.nearly, copy.order.nearlyText);
      buttons([copy.order.next, () => o.open(o.links.memory)], again);
    } else {
      const c = copy.memory, root = me.past[3]!.s.found.at(-1);
      say(c.there, c.thereText + (root ? fill(c.means, { part: root[0], meaning: root[1] }) : ""));
      buttons([c.next, () => go("end")], again);
    }
  }

  /** it eats the real names, and the blocks count what's in them */
  async function feed(guess: string, my: number) {
    const c = copy.letters;
    lay("bars");
    block(guess).classList.add("guess");
    const count: Record<string, number> = Object.fromEntries([...ABC].map((x) => [x, 0])), total: Record<string, number> = { ...count };
    for (const w of NAMES) for (const x of w) total[x]++;
    const top = Math.max(...Object.values(total)), order = [...NAMES].sort(() => Math.random() - 0.5), steps = calm ? 1 : 74, per = Math.ceil(order.length / steps);
    let skip = false;
    buttons([c.skip, () => (skip = true), true]);
    const t0 = now();
    if (!calm)
      for (let i = 0; i < steps; i++) {
        const right = i % 2;
        food.push({
          w: order[i * per] ?? order[0],
          t: t0 + i * 0.062,
          x: wide() ? W * (right ? 1.04 : 0.3 + 0.2 * Math.random()) : W * (right ? 1.1 : -0.1),
          y: wide() ? (right ? gy * (0.1 + Math.random() * 0.7) : -30) : gy * (0.62 + Math.random() * 0.3),
          arc: Math.random() * 1.4,
          r: Math.random() - 0.5,
        });
      }
    for (let i = 0; i < steps; i++) {
      for (const w of order.slice(i * per, (i + 1) * per)) for (const x of w) count[x]++;
      if (i % 3 === 0 || i === steps - 1 || skip) {
        for (const x of ABC) block(x).style.setProperty("--h", String(count[x] / top));
        say(c.findOut, fill(c.eaten, { n: Math.min(order.length, (i + 1) * per).toLocaleString("en") }));
      }
      if (!skip) await sleep(66);
      if (my !== run) return;
    }
    if (skip) food = [];
    await sleep(700);
    if (my !== run) return;
    const rank = [...ABC].sort((a, b) => count[b] - count[a]), at = rank.indexOf(guess) + 1, all = Object.values(count).reduce((a, b) => a + b);
    const words = { top: rank[0].toUpperCase(), guess: guess.toUpperCase(), place: guess === "s" && at === 2 ? "second" : nth(at), each: Math.round(all / count[rank[0]]) };
    block(rank[0]).classList.add("win");
    say(fill(c.winner, words), fill(at === 1 ? c.right : guess === "s" ? c.saidS : at > 20 ? c.saidLow : c.said, words));
    buttons([
      c.hatch,
      async () => {
        blocks.hidden = true;
        say(copy.wait, c.writing);
        const out = await hatch(0, my);
        if (!out) return;
        me.past[1] = out;
        o.fixed("letters");
        after(1);
      },
    ]);
  }

  // ------------------------------------------------------------------------------------------- starting and stopping
  function go(scene: Sky, arriving = false) {
    run++;
    food = [];
    blocks.hidden = true;
    mem.hidden = true;
    delete root.dataset.solo;
    sky = scene;
    root.dataset.scene = document.documentElement.dataset.scene = scene;
    layout();
    SCENES[scene](run);
    layout();
    // on arrival, somebody may already be on their way down to the notes: leave them to it
    if (arriving && (location.hash || scrollY > 0)) return;
    if (scene !== "home") {
      if (!arriving) scrollTo({ top: 0, behavior: "instant" });
      TITLE.focus({ preventScroll: true });
    }
  }
  form?.addEventListener(
    "submit",
    (e) => {
      e.preventDefault();
      if (!input) return;
      const v = input.value.normalize("NFC").trim().replace(/\s+/g, " ").slice(0, 18);
      if (!v) {
        input.focus();
        P.textContent = copy.home.empty;
        return;
      }
      me.who = v.split(" ")[0];
      input.blur();
      root.dataset.scene = "born";
      scrollTo({ top: 0, behavior: "instant" });
      TITLE.focus({ preventScroll: true });
      void born(++run);
    },
    { signal },
  );
  input?.addEventListener(
    "input",
    () => {
      const v = input.value.trim().split(" ")[0];
      if (!v) {
        example();
        place();
        return;
      }
      me.who = v.slice(0, 18);
      const s = creature(""), old = actors.find((a) => a.egg);
      if (old) {
        old.s = s;
        old.nudge = now();
      } else {
        for (const a of actors) a.leave = now();
        actors.push(actor({ s, egg: now(), hatch: now() + 1e6 }));
      }
      letters("");
      place();
    },
    { signal },
  );
  const watch = (e: PointerEvent) => {
    const r = root.getBoundingClientRect();
    look = [e.clientX - r.left, e.clientY - r.top];
  };
  for (const e of ["pointermove", "pointerdown", "keydown", "input", "scroll"]) addEventListener(e, stir, { signal, passive: true });
  document.addEventListener("visibilitychange", stir, { signal });
  // whatever changes in the scene, its words or its buttons change too
  const changes = new MutationObserver(stir);
  changes.observe(root, { subtree: true, childList: true, characterData: true, attributes: true });
  signal.addEventListener("abort", () => changes.disconnect());
  addEventListener("pointermove", watch, { signal, passive: true });
  addEventListener("pointerdown", watch, { signal, passive: true });
  let wait = 0;
  const size = new ResizeObserver(() => {
    if (root.clientWidth === W && root.clientHeight === H) return;
    clearTimeout(wait);
    wait = window.setTimeout(layout, 80);
  });
  size.observe(root);
  onScheme(layout, signal);

  // the first lesson starts by asking for a name. Any other, opened on its own, works out how you'd have come out of the
  // ones before it
  if (o.scene !== "letters") {
    me.who ||= cap(readYou()?.who ?? copy.example.name);
    const before = ["letters", "order", "memory"].indexOf(o.scene);
    for (let i = 0; i <= before; i++)
      me.past[i] ??= (() => {
        let add: string;
        do add = carryOn(me.who, i - 1);
        while ((i === 0 && creature(add).mess < 0.8) || (i === 1 && creature(add).mess < 0.3));
        return { add, s: creature(add) };
      })();
    me.past.length = before + 1;
  }
  go(o.scene === "letters" ? "home" : o.scene, true);
  // from here the game has the form. Somebody may have been quicker than the download (lib/theme.ts holds an early
  // press): their egg appears, and it hatches if they'd asked it to
  if (form && input) {
    form.dataset.on = "yes";
    const brought = broughtName();
    if (brought) input.value = brought;
    const asked = !!brought || form.dataset.asked !== undefined;
    delete form.dataset.asked;
    signal.addEventListener("abort", () => delete form.dataset.on);
    if (asked) form.requestSubmit();
    else if (input.value) input.dispatchEvent(new Event("input"));
  }
  // the name is measured to fit, so measure again once the real letters are here
  if (!document.fonts.check("600 40px Newsreader")) void document.fonts.load("600 40px Newsreader").then(() => signal.aborted || !nameEl.childElementCount || fit());
  stir();

  return () => {
    run++;
    off.abort();
    size.disconnect();
    clearTimeout(wait);
    cancelAnimationFrame(raf);
  };
}
