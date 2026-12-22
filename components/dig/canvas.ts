// What every picture on the site shares: light or dark, how sharp to draw, when to move and when to rest.

const night = () => matchMedia("(prefers-color-scheme: dark)");
export const isDark = () => (document.documentElement.dataset.theme ? document.documentElement.dataset.theme === "dark" : night().matches);
export const isCalm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
export const sharp = () => Math.min(2, devicePixelRatio || 1);
export const seconds = () => performance.now() / 1000;

/** calls back whenever the page turns light or dark */
export function onScheme(fn: () => void, signal: AbortSignal) {
  night().addEventListener("change", fn, { signal });
  const seen = new MutationObserver(fn);
  seen.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  signal.addEventListener("abort", () => seen.disconnect());
}

/**
 * The clock that things move by. It runs for a few seconds, then slows to a stop, and starts again when something stirs
 * it: coming into view, a pointer passing over, somebody typing. So nobody has to read next to something that won't
 * stop moving (WCAG 2.2.2), and a page that's only being read costs nothing.
 */
const FOR = 3.8;
export function clock() {
  let last = seconds();
  let time = last;
  let speed = 0;
  let until = 0;
  return {
    stir: (long = FOR) => void (until = Math.max(until, seconds() + long)),
    /** moves the clock on, and says how fast it's going: 1 is running, 0 is stopped */
    tick() {
      const t = seconds();
      const past = Math.min(0.1, t - last);
      last = t;
      speed = Math.max(0, Math.min(1, speed + (t < until ? past * 4 : -past * 1.2)));
      time += past * speed;
      return { time, speed, stopped: !speed && t >= until };
    },
  };
}

type Draw = (g: CanvasRenderingContext2D, w: number, h: number, t: number, speed: number) => void;
export type Picture = { redraw: () => void; stop: () => void };
type How = {
  /** whether there's anything in it that moves */
  moving?: () => boolean;
  /** milliseconds between drawings: an animal that's only breathing doesn't need sixty a second */
  every?: number;
  /** the drawing looks after its own background, so don't wipe it first */
  keep?: boolean;
};

/**
 * Keeps a canvas drawn at its own size. A still picture is drawn once, and again when it changes size. One that moves
 * does it while it's in view, until its clock stops.
 */
export function picture(cv: HTMLCanvasElement, draw: Draw, { moving = () => false, every = 0, keep }: How = {}): Picture {
  const g = cv.getContext("2d")!;
  const life = clock();
  const off = new AbortController();
  let near = false;
  let raf = 0;
  let due = 0;
  const paint = (t: number, speed: number) => {
    const w = cv.clientWidth;
    const h = cv.clientHeight;
    if (!w || !h) return;
    const d = sharp();
    const [W, H] = [Math.round(w * d), Math.round(h * d)];
    if (cv.width !== W || cv.height !== H) {
      cv.width = W;
      cv.height = H;
    }
    g.setTransform(d, 0, 0, d, 0, 0);
    if (!keep) g.clearRect(0, 0, w, h);
    draw(g, w, h, t, speed);
  };
  const step = (at: number) => {
    raf = 0;
    if (!near || document.hidden) return;
    const moves = moving() && !isCalm();
    if (moves && at < due) return void (raf = requestAnimationFrame(step));
    const { time, speed, stopped } = life.tick();
    const from = performance.now();
    paint(time, moves ? speed : 0);
    // a slow phone gets fewer drawings, not a page that won't scroll
    due = at + Math.max(every, (performance.now() - from) * 2.5) - 4;
    if (moves && !stopped) raf = requestAnimationFrame(step);
  };
  const go = () => {
    due = 0;
    if (!raf && near) raf = requestAnimationFrame(step);
  };
  const wake = () => {
    life.stir();
    if (!raf && near && moving()) raf = requestAnimationFrame(step);
  };
  // drawn a little before it's needed, and moving once it can be seen
  const close = new IntersectionObserver(
    ([e]) => {
      near = e.isIntersecting;
      go();
    },
    { rootMargin: "200px" },
  );
  const seen = new IntersectionObserver(([e]) => e.isIntersecting && wake(), { threshold: 0.15 });
  close.observe(cv);
  seen.observe(cv);
  const size = new ResizeObserver(go);
  size.observe(cv);
  const { signal } = off;
  (cv.closest("section, article") ?? cv).addEventListener("pointermove", wake, { passive: true, signal });
  document.addEventListener("visibilitychange", go, { signal });
  return {
    redraw: go,
    stop() {
      off.abort();
      cancelAnimationFrame(raf);
      close.disconnect();
      seen.disconnect();
      size.disconnect();
    },
  };
}
