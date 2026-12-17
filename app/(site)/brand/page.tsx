import type { Metadata } from "next";
import { HUES, toneHex, type Role } from "@/lib/color";
import type { Tone } from "@/lib/courses";
import { Icon } from "@/components/Icon";
import { Mark, Wordmark } from "@/components/Logo";
import { TileRow } from "@/components/Tiles";

export const metadata: Metadata = {
  title: "Brand kit",
  description: "The Catch the Error mark, wordmark, colours, type and voice, with files to download.",
  alternates: { canonical: "/brand" },
};

const COLORS = [
  { name: "Desk", hex: "#F4F3EF", role: "The ground. Warm, quiet, never pure white.", fg: "#1C1B19", note: "ink on desk 16:1" },
  { name: "Ink", hex: "#1C1B19", role: "Text, buttons, the seven tiles of the mark.", fg: "#F4F3EF", note: "desk on ink 16:1" },
  { name: "Tile red", hex: "#E5372A", role: "The one tile that hasn't clicked: you are here. Rare on purpose, so it always means something.", fg: "#1C1B19", note: "text uses #C0291D, 5.3:1" },
  { name: "Highlighter", hex: "#F6E6B0", role: "The line worth keeping.", fg: "#1C1B19", note: "ink on it 13:1" },
  { name: "Blue", hex: "#2A4BDB", role: "Learning, information, focus.", fg: "#FDFCFA", note: "6.4:1 on paper" },
  { name: "Green", hex: "#157347", role: "Done, correct, a finished lesson.", fg: "#FDFCFA", note: "5.6:1 on paper" },
];

const LADDER_ROLES: Role[] = ["wash", "card", "cover", "edge", "vivid", "deep", "darkCard"];

const FILES = [
  ["Mark", "/brand/mark.svg", "/brand/mark-light.svg"],
  ["Wordmark", "/brand/wordmark.svg", "/brand/wordmark-light.svg"],
  ["Lockup", "/brand/lockup.svg", "/brand/lockup-light.svg"],
];

export default function Brand() {
  const h = "flex items-baseline gap-3 border-b border-line pb-4";
  const tile = "grid min-h-[220px] place-items-center rounded-lg p-8";
  const cap = "label mt-3";
  return (
    <>
      <section className="wrap pb-16 pt-12 md:pt-20">
        <p className="label">brand · kit</p>
        <h1 className="head mt-8 text-h1">
          The brand, in one page.
        </h1>
        <p className="mt-7 max-w-[56ch] text-lede text-ink-2">
          Seven tiles and one that hasn&apos;t clicked yet. Use it freely to talk about us; please don&apos;t change it.
        </p>
      </section>

      {/* the idea behind the mark */}
      <section className="wrap mb-section" aria-labelledby="idea-h">
        <div className="grid items-center gap-10 rounded-xl bg-sheet p-6 shadow-paper ring-1 ring-line sm:p-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <div className="flex items-center justify-center gap-6 py-6">
          <Mark className="w-40 sm:w-52" />
        </div>
        <div>
          <h2 id="idea-h" className="head text-h2">
            The idea
          </h2>
          <div className="mt-4 flex flex-col gap-3 text-ink-2">
            <p>
              The mark is a C, for Catch, set out in tiles. The tile in its mouth is red and tilted: the one piece that doesn&apos;t fit yet. That&apos;s
              the error, and it&apos;s also the thing you&apos;re about to understand.
            </p>
            <p>
              Across the site every lesson is a tile. It starts outlined, turns solid when you finish it, and the red one is always where you are.
              Hover the logo and the red tile clicks square.
            </p>
          </div>
          <TileRow states={["done", "done", "done", "here", "open", "open", "soon"]} className="mt-6 text-xl text-ink" tile="w-[1em]" />
          <p className="mt-2 font-mono text-2xs text-muted">done · done · done · you are here · open · open · being written</p>
        </div>
        </div>
      </section>

      <section className="wrap" aria-labelledby="logo-h">
        <h2 id="logo-h" className={h}>
          <span className="font-mono text-xs text-muted">01</span>
          <span className="head text-h2">Logo</span>
        </h2>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <figure>
            <div className={`${tile} bg-sheet shadow-paper ring-1 ring-line`}>
              <Mark className="w-24" />
            </div>
            <figcaption className={cap}>mark</figcaption>
          </figure>
          <figure>
            <div className={`${tile} bg-night text-chalk`}>
              <Mark className="w-24" />
            </div>
            <figcaption className={cap}>mark on ink</figcaption>
          </figure>
          <figure>
            <div className={`${tile} grid-paper bg-sheet shadow-paper ring-1 ring-line`}>
              <span className="inline-flex items-center gap-3">
                <Mark className="h-9 w-auto" />
                <Wordmark className="h-[22px] w-auto" />
              </span>
            </div>
            <figcaption className={cap}>lockup</figcaption>
          </figure>
          <figure>
            <div className={`${tile} bg-butter text-paper-ink`}>
              <Wordmark className="h-[26px] w-auto" />
            </div>
            <figcaption className={cap}>wordmark on a course colour</figcaption>
          </figure>
        </div>
        <ul className="mt-8 grid gap-3 text-sm text-ink-2 md:grid-cols-3">
          <li className="rounded-md bg-sheet p-4 ring-1 ring-line">
            <strong className="text-ink">Clear space.</strong> Keep at least one tile&apos;s width clear on every side.
          </li>
          <li className="rounded-md bg-sheet p-4 ring-1 ring-line">
            <strong className="text-ink">Minimum size.</strong> The mark at 16 px, the lockup at 20 px tall.
          </li>
          <li className="rounded-md bg-sheet p-4 ring-1 ring-line">
            <strong className="text-ink">One red tile, always tilted.</strong> Don&apos;t straighten it, recolour it, or add a second.
          </li>
        </ul>
        <div className="mt-8 overflow-hidden rounded-lg bg-sheet shadow-paper ring-1 ring-line">
          {[...FILES, ["Social", "/brand/avatar.png", "/brand/banner.png"]].map(([name, a1, a2]) => (
            <p key={name} className="grid gap-2 border-b border-line px-5 py-4 text-sm last:border-0 sm:grid-cols-[140px_1fr_1fr] sm:items-center">
              <span className="font-medium">{name}</span>
              <a href={a1} download className="link inline-flex items-center gap-2 font-mono text-xs text-ink-2">
                <Icon name="download" size={14} /> {name === "Social" ? "avatar, 1080 px png" : "svg, for light grounds"}
              </a>
              <a href={a2} download className="link inline-flex items-center gap-2 font-mono text-xs text-ink-2">
                <Icon name="download" size={14} /> {name === "Social" ? "channel banner, 2560 × 1440 png" : "svg, for dark grounds"}
              </a>
            </p>
          ))}
        </div>
      </section>

      <section className="wrap mt-section" aria-labelledby="color-h">
        <h2 id="color-h" className={h}>
          <span className="font-mono text-xs text-muted">02</span>
          <span className="head text-h2">Colour</span>
        </h2>
        <p className="mt-6 max-w-[64ch] text-lede text-ink-2">
          Colour is semantic: <strong className="text-pen">red</strong> marks where you are and the one thing to look at,{" "}
          <mark className="hl">highlighter</mark> is the line worth keeping, <strong className="text-blue">blue</strong> is information,{" "}
          <strong className="text-green">green</strong> is done or correct. Each course then owns one flat colour.
        </p>
        <ul className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {COLORS.map((c) => (
            <li key={c.hex} className="flex min-h-[190px] flex-col rounded-lg p-5 ring-1 ring-black/5" style={{ background: c.hex, color: c.fg }}>
              <span className="text-xl font-medium tracking-tight">{c.name}</span>
              <span className="font-mono text-xs opacity-80">{c.hex}</span>
              <span className="mt-auto pt-6 text-sm leading-snug">{c.role}</span>
              <span className="mt-2 font-mono text-2xs opacity-70">{c.note}</span>
            </li>
          ))}
        </ul>
        <p className="label mt-12">course colours: one hue each, one formula for every shade</p>
        <p className="mt-3 max-w-[62ch] text-sm text-ink-2">
          Each course owns a hue. Every shade of it comes from the same OKLCH formula, so a blue card and a yellow card carry the same weight:
          lightness and chroma are fixed per role, with a small correction for hues the eye sees as lighter or louder. The rules are in{" "}
          <code className="font-mono text-code">docs/design-system.md</code>.
        </p>
        <div className="mt-6 overflow-x-auto" tabIndex={0} role="region" aria-label="Course colour shades">
          <table className="w-full min-w-[720px] border-collapse text-left">
            <thead>
              <tr className="font-mono text-2xs uppercase tracking-label text-muted">
                <th className="py-2 pr-4 font-normal">hue</th>
                {LADDER_ROLES.map((r) => (
                  <th key={r} className="px-1 py-2 font-normal">
                    {r}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {(Object.keys(HUES) as Tone[]).map((t) => (
                <tr key={t} className="border-t border-line align-top">
                  <th scope="row" className="max-w-[220px] py-3 pr-4 font-normal">
                    <span className="block text-sm font-medium capitalize">
                      {t} <span className="font-mono text-2xs text-muted">h {HUES[t].h}</span>
                    </span>
                    <span className="block text-xs text-muted">{HUES[t].feel}</span>
                  </th>
                  {LADDER_ROLES.map((r) => (
                    <td key={r} className="px-1 py-3">
                      <span className="block h-12 rounded-md ring-1 ring-black/5" style={{ background: toneHex(t, r) }} />
                      <span className="mt-1 block font-mono text-2xs text-muted">{toneHex(t, r)}</span>
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="wrap mt-section" aria-labelledby="type-h">
        <h2 id="type-h" className={h}>
          <span className="font-mono text-xs text-muted">03</span>
          <span className="head text-h2">Type</span>
        </h2>
        <div className="mt-8 grid gap-4 lg:grid-cols-3">
          {[
            ["Geist · the house voice", <span key="s" className="head text-3xl leading-none">Tech, explained until it clicks.</span>, "Drawn for developer tools, so it reads as technical without looking cold. Headlines, interface and lessons, all in one family."],
            ["Geist Pixel · the accent", <span key="p" className="font-pixel text-3xl leading-none">clicks.</span>, "Letters built from square pixels, the same unit as our tiles. One or two words a page, never a sentence."],
            ["Geist Mono · the machine voice", <span key="m" className="font-mono text-3xl leading-tight tracking-tight">GET /learn 200 OK</span>, "Code, labels, timestamps, citations. Anything a computer would say."],
          ].map(([meta, sample, why]) => (
            <div key={meta as string} className="flex flex-col rounded-lg bg-sheet p-6 shadow-paper ring-1 ring-line">
              <p className="label">{meta}</p>
              <p className="mt-8 flex-1">{sample}</p>
              <p className="mt-8 text-sm text-ink-2">{why}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="wrap mt-section" aria-labelledby="voice-h">
        <h2 id="voice-h" className={h}>
          <span className="font-mono text-xs text-muted">04</span>
          <span className="head text-h2">Voice</span>
        </h2>
        <div className="mt-8 grid gap-4 md:grid-cols-2">
          <div className="rounded-lg bg-green-wash/70 p-6 ring-1 ring-green/20 sm:p-8">
            <p className="label inline-flex items-center gap-1.5 text-green!">
              <Icon name="check" size={13} /> we sound like
            </p>
            <ul className="mt-5 flex flex-col gap-3 font-normal text-lg leading-snug tracking-snug">
              <li>“A token is a chunk of text, not a word.”</li>
              <li>“4xx: fix the request. 5xx: it&apos;s not you.”</li>
              <li>“We don&apos;t know yet, and here&apos;s why.”</li>
              <li className="font-sans text-ui text-ink-2">Short sentences. Specific numbers. Plain words. Every term defined.</li>
            </ul>
          </div>
          <div className="rounded-lg bg-red-wash/50 p-6 ring-1 ring-red/20 sm:p-8">
            <p className="label inline-flex items-center gap-1.5 text-pen!">
              <Icon name="cross" size={13} /> we never say
            </p>
            <ul className="mt-5 flex flex-col gap-3 font-normal text-lg leading-snug tracking-snug text-muted [&_s]:decoration-red [&_s]:decoration-2">
              <li><s>“This changes EVERYTHING.”</s></li>
              <li><s>“Simply leverage the paradigm.”</s></li>
              <li><s>“It&apos;s easy, obviously.”</s></li>
              <li><s>Anything we can&apos;t source.</s></li>
            </ul>
          </div>
        </div>
      </section>
    </>
  );
}
