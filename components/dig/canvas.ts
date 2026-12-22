// What every picture on the site shares: light or dark, how sharp to draw, and drawing only what's on screen.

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

type Draw = (g: CanvasRenderingContext2D, w: number, h: number, t: number) => void;
export type Picture = { redraw: () => void; stop: () => void };

/**
 * Keeps a canvas drawn at its own size. `moving` says whether it needs every frame; still pictures are drawn once,
 * and again when they change size. Nothing is drawn while the canvas is off screen.
 */
export function picture(cv: HTMLCanvasElement, draw: Draw, moving: () => boolean = () => false): Picture {
  const g = cv.getContext("2d")!;
  let near = false;
  let raf = 0;
  const paint = () => {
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
    g.clearRect(0, 0, w, h);
    draw(g, w, h, seconds());
  };
  const step = () => {
    raf = 0;
    if (!near) return;
    if (!document.hidden) paint();
    if (moving() && !isCalm()) raf = requestAnimationFrame(step);
  };
  const go = () => {
    if (!raf && near) raf = requestAnimationFrame(step);
  };
  const look = new IntersectionObserver(
    ([e]) => {
      near = e.isIntersecting;
      go();
    },
    { rootMargin: "200px" },
  );
  look.observe(cv);
  const size = new ResizeObserver(go);
  size.observe(cv);
  return {
    redraw: go,
    stop() {
      cancelAnimationFrame(raf);
      look.disconnect();
      size.disconnect();
    },
  };
}
