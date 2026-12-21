// The dotted page you draw on. Dots under your line fill with ink; when the red pen passes, the ones that shouldn't be
// there turn red and fall off. Then the page can show a crowd: how many of 100 trips are still going after each step.
// Plain canvas, no libraries. Colours are read from the page's own CSS variables, so both schemes just work.

const N = 240; // samples along your line
const LONG_AGO = -1e6; // "already settled": skips the filling-in
const hash = (a: number, b: number) => {
  const x = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
  return x - Math.floor(x);
};
export const calm = () => typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
const ease = (t: number) => (t <= 0 ? 0 : t >= 1 ? 1 : t < 0.5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2);
export const percent = (v: number) => `${Math.round(v * 100)}%`;

type Sweep = { t: number; ms: number; done?: () => void };

export class Paper {
  private g: CanvasRenderingContext2D;
  private guess = new Float32Array(N + 1).fill(-1);
  private far = 0; // how far along the line you've drawn
  private rev = 0; // how far the red pen has gone, 0 to 1
  private pass = new Float64Array(0); // when the pen passed each column, or -1
  private wet = new Float64Array(0); // when your line reached each column, or -1
  private crowd: number[] | null = null;
  private before: number[] | null = null; // what the columns showed before this crowd
  private flow: Sweep | null = null;
  private pen: Sweep | null = null;
  private raf = 0;
  private W = 0;
  private H = 0;
  private R = 1;
  private d = 12; // dot spacing
  private cols = 0;
  private rows = 0;
  private mine = 0; // where your own number is written, so the real one keeps clear of it
  private tone = { ink: "", dot: "", red: "", pen: "", desk: "" };
  private watch: ResizeObserver;
  private scheme: MutationObserver;
  private os: MediaQueryList;
  private readonly top = 24;

  constructor(
    private cv: HTMLCanvasElement,
    private steps: number,
    private p: number,
  ) {
    this.g = cv.getContext("2d")!;
    this.repaint = this.repaint.bind(this);
    this.repaint();
    this.watch = new ResizeObserver(() => {
      this.size();
      this.paint(performance.now());
    });
    this.watch.observe(cv);
    this.scheme = new MutationObserver(this.repaint);
    this.scheme.observe(document.documentElement, { attributeFilter: ["data-theme"] });
    this.os = matchMedia("(prefers-color-scheme: dark)");
    this.os.addEventListener("change", this.repaint);
    document.fonts?.ready.then(() => this.kick());
  }

  free() {
    this.watch.disconnect();
    this.scheme.disconnect();
    this.os.removeEventListener("change", this.repaint);
    cancelAnimationFrame(this.raf);
  }

  /** the end of your line, or null if you haven't finished it */
  get end() {
    return this.far === N ? this.guess[N] : null;
  }
  get reach() {
    return this.far / N;
  }

  /** x runs 0 to 1 along the steps; v is the chance, 0 to 1 */
  put(x: number, v: number) {
    x = Math.max(0, Math.min(1, x));
    v = Math.max(0, Math.min(1, v));
    const i = Math.round(x * N);
    const u = this.guess;
    if (u[0] < 0) u[0] = 1;
    if (i > this.far) {
      const a = this.far;
      const from = u[a];
      for (let k = a + 1; k <= i; k++) u[k] = from + ((v - from) * (k - a)) / (i - a);
    } else if (i > 0) u[i] = v;
    if (i > 0) this.far = i;
    this.soak(performance.now());
    this.kick();
  }
  at(e: { clientX: number; clientY: number }) {
    const r = this.cv.getBoundingClientRect();
    this.put((e.clientX - r.left) / r.width, 1 - (e.clientY - r.top - this.top) / (r.height - this.top));
  }
  /** carries your line on to the edge at the height you left it */
  finish() {
    if (this.far > 0 && this.far < N) this.put(1, this.guess[this.far]);
  }
  wipe() {
    this.guess.fill(-1);
    this.far = 0;
    this.pen = this.flow = null;
    this.crowd = this.before = null;
    this.reveal(0, 0);
    this.soak(0);
    this.kick();
  }
  /** the red pen draws the truth over your line */
  truth(done: () => void) {
    this.crowd = this.before = this.flow = null;
    if (calm()) {
      this.reveal(1, LONG_AGO);
      this.kick();
      return done();
    }
    this.reveal(0, 0);
    this.pen = { t: performance.now(), ms: 1700, done };
    this.kick();
  }
  /** `left[k]`: the share still going after step k. The dots pour into those heights from left to right. */
  send(left: number[], done: () => void) {
    this.before = this.crowd;
    this.crowd = left;
    if (calm()) {
      this.before = null;
      this.kick();
      return done();
    }
    this.flow = { t: performance.now(), ms: 1500, done };
    this.kick();
  }
  clearCrowd() {
    if (!this.crowd) return;
    this.crowd = this.before = this.flow = null;
    this.kick();
  }

  // ------------------------------------------------------------------------------------------------ inside
  private repaint() {
    const css = getComputedStyle(this.cv);
    const v = (n: string) => css.getPropertyValue(`--color-${n}`).trim();
    this.tone = { ink: v("ink"), dot: v("faint"), red: v("red"), pen: v("pen"), desk: v("desk") };
    this.kick();
  }
  private size() {
    const w = this.cv.clientWidth || 1;
    const h = this.cv.clientHeight || 1;
    this.R = Math.min(2, window.devicePixelRatio || 1);
    this.cv.width = Math.round(w * this.R);
    this.cv.height = Math.round(h * this.R);
    this.H = h;
    this.d = w < 700 ? 9.5 : 12;
    if (w !== this.W) {
      this.W = w;
      this.cols = Math.ceil(w / this.d);
      this.pass = new Float64Array(this.cols).fill(-1);
      this.wet = new Float64Array(this.cols).fill(-1);
      this.reveal(this.rev, LONG_AGO);
      this.soak(LONG_AGO);
    }
    this.rows = Math.floor((h - this.top) / this.d);
  }
  private kick() {
    if (!this.raf) this.raf = requestAnimationFrame((t) => this.tick(t));
  }
  private real(x: number) {
    return this.p ** (x * this.steps);
  }
  private told(x: number) {
    const i = Math.round(x * N);
    return i <= this.far ? this.guess[i] : -1;
  }
  private soak(now: number) {
    for (let c = 0; c < this.cols; c++) {
      const on = this.told(((c + 0.5) * this.d) / this.W) >= 0;
      if (!on) this.wet[c] = -1;
      else if (this.wet[c] === -1) this.wet[c] = now;
    }
  }
  private reveal(r: number, now: number) {
    this.rev = r;
    for (let c = 0; c < this.cols; c++) {
      if (r > 0 && ((c + 0.5) * this.d) / this.W <= r) {
        if (this.pass[c] === -1) this.pass[c] = now;
      } else this.pass[c] = -1;
    }
  }
  private tick(now: number) {
    this.raf = 0;
    let more = false;
    const { pen, flow } = this;
    if (pen) {
      const k = (now - pen.t) / pen.ms;
      this.reveal(ease(k), now);
      if (k >= 1) {
        this.pen = null;
        pen.done?.();
      }
      more = true;
    }
    if (flow && (now - flow.t) / flow.ms >= 1) {
      this.flow = this.before = null;
      flow.done?.();
      more = true;
    }
    if (this.paint(now) || more || this.flow) this.kick();
  }
  private y(v: number) {
    return this.top + (1 - v) * (this.H - this.top);
  }
  /** the height of the ink in one column once the truth is out */
  private filled(x: number, now: number) {
    if (!this.crowd) return this.real(x);
    const step = Math.min(this.steps - 1, Math.floor(x * this.steps)) + 1;
    if (!this.flow) return this.crowd[step];
    const from = this.before ? this.before[step] : this.real(x);
    const k = ((now - this.flow.t) / this.flow.ms) * 1.35 - x; // left to right, each column taking its time
    return from + (this.crowd[step] - from) * ease(k / 0.35);
  }
  /** a broad nib: the stroke swells as it turns */
  private nib(at: (f: number) => number, to: number, color: string, w: number) {
    const { g, W } = this;
    g.strokeStyle = color;
    g.lineCap = "round";
    let x0 = 0;
    let y0 = this.y(at(0));
    for (let i = 1; i <= Math.max(1, Math.round(to * N)); i++) {
      const x = (i / N) * W;
      const y = this.y(at(i / N));
      g.lineWidth = w * (0.72 + 0.55 * Math.abs(Math.sin(Math.atan2(y - y0, x - x0) + 0.35)));
      g.beginPath();
      g.moveTo(x0, y0);
      g.lineTo(x, y);
      g.stroke();
      x0 = x;
      y0 = y;
    }
    return [x0, y0] as const;
  }
  private bead(x: number, y: number, r: number, color: string) {
    this.g.fillStyle = color;
    this.g.beginPath();
    this.g.arc(x, y, r, 0, 7);
    this.g.fill();
  }
  private write(t: string, x: number, y: number, color: string, size: number, align: CanvasTextAlign) {
    const g = this.g;
    g.font = `500 ${size}px Newsreader, Georgia, serif`;
    g.textAlign = align;
    g.textBaseline = "alphabetic";
    g.lineJoin = "round";
    g.lineWidth = 9;
    g.strokeStyle = this.tone.desk;
    g.strokeText(t, x, y);
    g.fillStyle = color;
    g.fillText(t, x, y);
  }

  private paint(now: number) {
    const { g, W, H, d, cols, rows, R, tone: T, guess: u, far } = this;
    if (!W) return false;
    let busy = false;
    g.setTransform(R, 0, 0, R, 0, 0);
    g.clearRect(0, 0, W, H);
    const faint = new Path2D();
    const ink = new Path2D();
    const red = new Path2D();
    const gone = new Path2D();
    const dot = (p: Path2D, x: number, y: number, r: number) => {
      p.moveTo(x + r, y);
      p.arc(x, y, r, 0, 6.2832);
    };
    for (let c = 0; c < cols; c++) {
      const x = (c + 0.5) * d;
      const fx = Math.min(1, x / W);
      const yours = this.told(fx);
      const on = this.pass[c] !== -1;
      const age = on ? (now - this.pass[c]) / 1000 : 0;
      let grow = 1;
      if (!on && yours >= 0) {
        grow = Math.min(1, (now - this.wet[c]) / 200);
        if (grow < 1) busy = true;
        grow = 1 - (1 - grow) ** 3;
      }
      const top = on ? this.filled(fx, now) : yours;
      const tall = Math.max(top, on ? this.real(fx) : 0, yours, 0.001);
      for (let r = 0; r < rows; r++) {
        const y = H - (r + 0.5) * d;
        const v = 1 - (y - this.top) / (H - this.top);
        const size = d * (0.41 - 0.21 * Math.min(1, v / tall));
        if (v <= top) {
          dot(ink, x, y, Math.max(1.1, size * (on ? 1 : grow)));
          continue;
        }
        if (on && yours >= 0 && v <= yours && !this.crowd) {
          const t = age - hash(c, r) * 0.24;
          dot(gone, x, y, 1.25);
          if (t < 0) {
            dot(red, x, y, size);
            busy = true;
          } else {
            const fall = y - 52 * t + 640 * t * t;
            if (fall < H + 9) {
              dot(red, x + (hash(r, c) - 0.5) * 60 * t, fall, size);
              busy = true;
            }
          }
          continue;
        }
        dot(faint, x, y, 1.3);
      }
    }
    g.globalAlpha = 0.62;
    g.fillStyle = T.dot;
    g.fill(faint);
    g.fillStyle = T.red;
    g.fill(gone);
    g.globalAlpha = 1;
    g.fillStyle = T.ink;
    g.fill(ink);
    g.fillStyle = T.red;
    g.fill(red);

    // the page's own gutter, so the numbers line up with everything else
    const pad = Math.max(18, Math.min(48, W * 0.04), (W - 1240) / 2 + 48);
    if (u[0] >= 0) {
      const smooth = (f: number) => {
        const i = Math.round(f * N);
        if (i === 0) return u[0];
        let s = 0;
        let n = 0;
        for (let k = Math.max(0, i - 5); k <= Math.min(far, i + 5); k++) {
          s += u[k];
          n++;
        }
        return s / n;
      };
      const [ex, ey] = this.nib(smooth, far / N, T.ink, 4.2);
      if (far < N) {
        this.bead(ex, ey, 5.5, T.ink);
        this.write(percent(u[far]), Math.max(40, Math.min(W - 40, ex)), ey > 60 ? ey - 20 : ey + 40, T.ink, 26, "center");
      } else {
        const near = [smooth(1 - (pad + 110) / W), smooth(1 - pad / W)];
        const above = this.y(Math.max(...near));
        this.mine = above > 50 ? above - 15 : this.y(Math.min(...near)) + 34;
        this.write(`You: ${percent(u[N])}`, W - pad, this.mine, T.ink, 24, "right");
      }
    } else if (this.rev === 0) {
      const [ex, ey] = this.nib(() => 1, (pad + 6) / W, T.ink, 4.2);
      this.bead(ex, ey, 5.5, T.ink);
    }
    if (this.rev > 0) {
      const [ex, ey] = this.nib((f) => this.real(f), this.rev, T.red, 5);
      if (this.rev < 1) this.bead(ex, ey, 6.5, T.red);
      else {
        let ty = this.y(this.real(1 - (pad + 62) / W)) - 15;
        if (far === N && Math.abs(this.mine - ty) < 34) ty = this.y(this.real(1)) + 38;
        this.write(percent(this.real(1)), W - pad, ty, T.pen, 30, "right");
      }
    }
    return busy;
  }
}
