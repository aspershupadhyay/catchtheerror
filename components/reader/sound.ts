// Six small sounds, made in the browser rather than loaded, exactly as the reader's reference design makes them.
// Each part: [noise | tone, from Hz, to Hz, seconds, level, delay].
type Part = readonly ["tone" | "noise", number, number, number, number, number];
export const SOUND = {
  down: [
    ["tone", 1050, 420, 0.045, 0.16, 0],
    ["noise", 1400, 900, 0.025, 0.1, 0],
  ],
  up: [
    ["tone", 2300, 1500, 0.022, 0.07, 0],
    ["noise", 3200, 2600, 0.016, 0.07, 0],
  ],
  click: [
    ["noise", 4300, 3800, 0.02, 0.22, 0],
    ["tone", 3400, 2400, 0.012, 0.05, 0],
  ],
  pop: [
    ["tone", 720, 1650, 0.035, 0.14, 0],
    ["tone", 1250, 520, 0.11, 0.11, 0.03],
  ],
  paper: [["noise", 7800, 7400, 0.28, 0.035, 0]],
  slide: [["noise", 3000, 4400, 0.27, 0.05, 0]],
} as const satisfies Record<string, readonly Part[]>;
export type Sound = keyof typeof SOUND;

function voice(ac: AudioContext, name: Sound, t0: number) {
  for (const [kind, a, b, d, level, late] of SOUND[name] as readonly Part[]) {
    const t = t0 + late;
    const g = ac.createGain();
    let src: AudioScheduledSourceNode;
    if (kind === "tone") {
      const o = ac.createOscillator();
      o.type = "sine";
      o.frequency.setValueAtTime(a, t);
      o.frequency.exponentialRampToValueAtTime(b, t + d);
      o.connect(g);
      src = o;
    } else {
      const n = Math.ceil(ac.sampleRate * (d + 0.02));
      const buf = ac.createBuffer(1, n, ac.sampleRate);
      const x = buf.getChannelData(0);
      for (let i = 0; i < n; i++) x[i] = Math.random() * 2 - 1;
      const s = ac.createBufferSource();
      s.buffer = buf;
      const f = ac.createBiquadFilter();
      f.type = "bandpass";
      f.Q.value = 1.2;
      f.frequency.setValueAtTime(a, t);
      f.frequency.linearRampToValueAtTime(b, t + d);
      s.connect(f).connect(g);
      src = s;
    }
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(level, t + (d > 0.2 ? d * 0.4 : 0.002));
    g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    g.connect(ac.destination);
    src.start(t);
    src.stop(t + d + 0.01);
  }
}

let ac: AudioContext | null = null;
let muted = false;

export const setMuted = (on: boolean) => {
  muted = on;
};

/** Plays one sound, if the page has been pressed once (browsers allow sound only then) and sound isn't muted. */
export function play(name: Sound) {
  if (!ac || ac.state !== "running" || muted) return;
  try {
    voice(ac, name, ac.currentTime + 0.005);
  } catch {}
}

/** Browsers allow sound only after the first press or key: wake the audio then. Returns the clean-up. */
export function wakeOnInput() {
  const wake = () => {
    try {
      ac = ac ?? new AudioContext();
      if (ac.state === "suspended") void ac.resume();
    } catch {}
  };
  const kinds = ["pointerdown", "pointerup", "keydown"] as const;
  for (const k of kinds) addEventListener(k, wake, true);
  return () => {
    for (const k of kinds) removeEventListener(k, wake, true);
  };
}

/** The reader's saved choices, under the same keys as its reference: reader-mute and reader-big. */
export const store = {
  get: (k: string) => {
    try {
      return localStorage.getItem(`reader-${k}`);
    } catch {
      return null;
    }
  },
  set: (k: string, v: string) => {
    try {
      localStorage.setItem(`reader-${k}`, v);
    } catch {}
  },
};
