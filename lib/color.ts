import type { CSSProperties } from "react";
import type { Tone } from "@/lib/courses";

// The colour system, as numbers. Every colour on the site is OKLCH: lightness (0–1), chroma (how much colour) and
// hue (an angle). OKLCH is perceptual: equal steps in L look like equal steps to the eye, whatever the hue, so one
// formula gives every course the same visual weight. The CSS side (styles/globals.css) uses the same formula, and
// docs/design-system.md explains the choices.

/**
 * Each course owns one hue, chosen for what it should feel like.
 * dL and k correct for the eye: yellow is naturally light, so its shades sit higher and carry more chroma; blue and
 * green look loud early, so they get less.
 */
export const HUES: Record<Tone, { h: number; dl: number; k: number; feel: string }> = {
  butter: { h: 90, dl: 0.055, k: 1.35, feel: "warm yellow: optimism and beginnings. The web course, where everyone starts." },
  sky: { h: 248, dl: 0, k: 0.78, feel: "blue: calm, trust and thought. The AI course." },
  sage: { h: 150, dl: -0.005, k: 0.72, feel: "green: safety and growth, nothing is lost. The Git course." },
  rose: { h: 32, dl: 0, k: 0.88, feel: "coral: caution, from the brand red's family. The security course." },
  lilac: { h: 298, dl: 0, k: 0.85, feel: "violet: depth and structure. The system design course." },
  clay: { h: 58, dl: 0, k: 1, feel: "orange: energy and hands-on work. The labs." },
};

/**
 * The shade ladder: [lightness, chroma, hue shift, how much of the hue's dL applies].
 * Light surfaces get little chroma (they're backgrounds); the cover is the colour itself; deep is ink for text and
 * lines on the colour, shifted a few degrees of hue the way real pigment darkens.
 */
export const LADDER = {
  wash: [0.965, 0.02, 0, 0.4], // a tint behind a section
  card: [0.92, 0.042, 0, 0.7], // a card in the course's colour
  cover: [0.83, 0.085, 0, 1], // the book, the field, the course's own colour
  edge: [0.75, 0.09, 0, 1], // spine, back cover, a rule on the colour
  vivid: [0.62, 0.15, 0, 1], // graphics that need to pop
  deep: [0.335, 0.08, -6, 0.6], // ink on the colour, 7:1 or better on the cover (tested)
  darkCard: [0.3, 0.045, 0, 0.3], // the card in dark mode
  darkWash: [0.235, 0.025, 0, 0.2],
} as const;
export type Role = keyof typeof LADDER;

export function toneLch(t: Tone, role: Role) {
  const { h, dl, k } = HUES[t];
  const [l, c, dh, w] = LADDER[role];
  return { l: l + dl * w, c: c * k, h: h + dh };
}

/** For the inline style of anything in a course's colour: the CSS formula reads these three numbers. */
export const toneVars = (t: Tone) => {
  const { h, dl, k } = HUES[t];
  return { "--h": h, "--dl": dl, "--k": k } as CSSProperties;
};

// ---------------------------------------------------------------------------------------- OKLCH → sRGB hex
// For places CSS can't reach (the generated SVG covers). Out-of-gamut colours lose chroma, not hue, until they fit.
const toLinear = (l: number, c: number, h: number) => {
  const a = c * Math.cos((h * Math.PI) / 180);
  const b = c * Math.sin((h * Math.PI) / 180);
  const L = (l + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const M = (l - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const S = (l - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [
    4.0767416621 * L - 3.3077115913 * M + 0.2309699292 * S,
    -1.2684380046 * L + 2.6097574011 * M - 0.3413193965 * S,
    -0.0041960863 * L - 0.7034186147 * M + 1.707614701 * S,
  ];
};
const gamma = (x: number) => (x <= 0.0031308 ? 12.92 * x : 1.055 * x ** (1 / 2.4) - 0.055);

export function oklchHex(l: number, c: number, h: number) {
  let rgb = toLinear(l, c, h);
  while (c > 0 && rgb.some((v) => v < -1e-4 || v > 1 + 1e-4)) {
    c = Math.max(0, c - 0.002);
    rgb = toLinear(l, c, h);
  }
  return (
    "#" +
    rgb
      .map((v) => Math.round(gamma(Math.min(1, Math.max(0, v))) * 255).toString(16).padStart(2, "0"))
      .join("")
  );
}

export const toneHex = (t: Tone, role: Role) => {
  const { l, c, h } = toneLch(t, role);
  return oklchHex(l, c, h);
};

/** WCAG contrast ratio between two hex colours, used by the tests to keep text on colour readable. */
export function contrast(a: string, b: string) {
  const lum = (hex: string) => {
    const [r, g, bl] = [1, 3, 5].map((i) => {
      const v = parseInt(hex.slice(i, i + 2), 16) / 255;
      return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * bl;
  };
  const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
}
