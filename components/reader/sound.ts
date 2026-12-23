// The site's sounds: a few soft notes, like a felt mallet on wood, made in the browser. They only ever answer a tap. Nothing
// plays on scroll, on hover or by itself. A picture pops upwards as it opens and downwards as it closes. Taps walk up and down a five-note scale, so however you poke at a drawing it
// sounds like it was meant to.

const SCALE = [261.63, 293.66, 329.63, 392, 440, 523.25, 587.33, 659.25]; // C D E G A, and round again
export type Sound = "tap" | "open" | "close" | "done" | "grow" | "shrink";

let ac: AudioContext | null = null;
let out: AudioNode | null = null;
let at = 3;

/** the reader's saved choices */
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

/** Off is off, even where the browser won't let a page save anything: the choice is kept here, and saved if it can be. */
let muted: boolean | null = null;
export const isMuted = () => (muted ??= store.get("mute") === "1");
export function setMuted(on: boolean) {
  muted = on;
  store.set("mute", on ? "1" : "0");
}

/** a small wooden room for the notes to ring in */
function room(c: AudioContext) {
  const dry = c.createGain();
  const soft = c.createBiquadFilter();
  soft.type = "lowpass";
  soft.frequency.value = 2400;
  dry.connect(soft).connect(c.destination);
  const n = Math.floor(c.sampleRate * 0.7);
  const echo = c.createBuffer(2, n, c.sampleRate);
  for (const ch of [0, 1]) {
    const x = echo.getChannelData(ch);
    for (let i = 0; i < n; i++) x[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 3.4;
  }
  const verb = c.createConvolver();
  verb.buffer = echo;
  const wet = c.createGain();
  wet.gain.value = 0.16;
  soft.connect(verb).connect(wet).connect(c.destination);
  return dry;
}

/** one note: the bar itself, and the knock of the mallet four times higher, gone in a blink */
function note(c: AudioContext, hz: number, late: number, level: number, ring: number) {
  const t = c.currentTime + 0.01 + late;
  for (const [times, loud, long] of [[1, 1, ring], [3.94, 0.16, 0.07]] as const) {
    const o = c.createOscillator();
    const g = c.createGain();
    o.type = "sine";
    o.frequency.value = hz * times;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(level * loud, t + 0.006);
    g.gain.exponentialRampToValueAtTime(0.0001, t + long);
    o.connect(g).connect(out!);
    o.start(t);
    o.stop(t + long + 0.02);
  }
}

/** a pop: one tone that slides, with a puff of air on it. Up as something opens, down as it goes back */
function pop(c: AudioContext, from: number, to: number, long: number, level: number) {
  const t = c.currentTime + 0.005;
  for (const [times, loud] of [[1, 1], [2.02, 0.22]] as const) {
    const o = c.createOscillator();
    const g = c.createGain();
    o.type = "sine";
    o.frequency.setValueAtTime(from * times, t);
    o.frequency.exponentialRampToValueAtTime(to * times, t + long * 0.55);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(level * loud, t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t + long);
    o.connect(g).connect(out!);
    o.start(t);
    o.stop(t + long + 0.02);
  }
  const air = c.createBufferSource();
  const n = Math.floor(c.sampleRate * long);
  const puff = c.createBuffer(1, n, c.sampleRate);
  const x = puff.getChannelData(0);
  for (let i = 0; i < n; i++) x[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 2;
  air.buffer = puff;
  const band = c.createBiquadFilter();
  band.type = "bandpass";
  band.Q.value = 1.2;
  band.frequency.setValueAtTime(from * 2, t);
  band.frequency.exponentialRampToValueAtTime(to * 2.4, t + long);
  const g = c.createGain();
  g.gain.value = level * 0.14;
  air.connect(band).connect(g).connect(out!);
  air.start(t);
}

/** Plays one sound, straight from a tap or a key (browsers allow it only then), unless sound is off. */
export function play(name: Sound) {
  if (isMuted()) return;
  try {
    ac ??= new AudioContext();
    out ??= room(ac);
    if (ac.state === "suspended") void ac.resume();
    const c = ac;
    if (name === "tap") {
      at = Math.max(0, Math.min(SCALE.length - 1, at + [-2, -1, 1, 2][Math.floor(Math.random() * 4)]));
      note(c, SCALE[at], 0, 0.055, 0.42);
    } else if (name === "grow") pop(c, 330, 880, 0.2, 0.075);
    else if (name === "shrink") pop(c, 520, 175, 0.24, 0.075);
    else if (name === "done") [523.25, 659.25, 783.99].forEach((hz, i) => note(c, hz, i * 0.09, 0.045, 0.75));
    else (name === "open" ? [392, 523.25] : [523.25, 392]).forEach((hz, i) => note(c, hz, i * 0.07, 0.035, 0.36));
  } catch {
    // no sound is fine
  }
}
