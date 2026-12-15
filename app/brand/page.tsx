import type { Metadata } from "next";
import { Icon } from "@/components/Icon";
import { Mark, Wordmark } from "@/components/Logo";
import { Circled } from "@/components/Proof";

export const metadata: Metadata = {
  title: "Brand kit",
  description: "The Catch the Error mark, wordmark, colours, type and voice, with files to download.",
  alternates: { canonical: "/brand" },
};

const COLORS = [
  { name: "Desk", hex: "#F4F3EF", role: "The ground. Warm, quiet, never pure white.", fg: "#1C1B19", note: "ink on desk 16:1" },
  { name: "Ink", hex: "#1C1B19", role: "Text, buttons, the brackets of the mark.", fg: "#F4F3EF", note: "desk on ink 16:1" },
  { name: "Pen red", hex: "#E5372A", role: "The error, the catch. Rare on purpose, so it always means something.", fg: "#1C1B19", note: "text uses #C0291D, 5.3:1" },
  { name: "Highlighter", hex: "#F6E6B0", role: "The line worth keeping.", fg: "#1C1B19", note: "ink on it 13:1" },
  { name: "Blue", hex: "#2A4BDB", role: "Learning, information, focus.", fg: "#FDFCFA", note: "6.4:1 on paper" },
  { name: "Green", hex: "#157347", role: "A passing check. Sources verified.", fg: "#FDFCFA", note: "5.6:1 on paper" },
];

const COVERS = [
  ["Sky", "#C3D3E6"],
  ["Butter", "#F1DE9E"],
  ["Rose", "#ECC8BF"],
  ["Sage", "#C9D1BC"],
  ["Lilac", "#D8CDE7"],
  ["Clay", "#E7B896"],
  ["Kraft", "#C69460"],
  ["Sticky", "#FFD94F"],
] as const;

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
        <h1 className="head mt-8 text-display">
          The brand, in one <Circled>page</Circled>.
        </h1>
        <p className="mt-7 max-w-[56ch] text-lede text-ink-2">
          A mark from code, a squiggle from every spell-checker, and an editor&apos;s red pen. Use it freely to talk about us;
          please don&apos;t change it.
        </p>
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
            <figcaption className={cap}>mark · catch (e)</figcaption>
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
                <Mark className="h-10 w-auto" />
                <Wordmark className="h-7 w-auto" />
              </span>
            </div>
            <figcaption className={cap}>lockup</figcaption>
          </figure>
          <figure>
            <div className={`${tile} bg-sticky text-paper-ink`}>
              <Wordmark className="h-8 w-auto" />
            </div>
            <figcaption className={cap}>wordmark on a sticky note</figcaption>
          </figure>
        </div>
        <ul className="mt-8 grid gap-3 text-sm text-ink-2 md:grid-cols-3">
          <li className="rounded-md bg-sheet p-4 ring-1 ring-line">
            <strong className="text-ink">Clear space.</strong> Keep at least the width of one bracket clear on every side.
          </li>
          <li className="rounded-md bg-sheet p-4 ring-1 ring-line">
            <strong className="text-ink">Minimum size.</strong> The mark at 16 px, the lockup at 20 px tall.
          </li>
          <li className="rounded-md bg-sheet p-4 ring-1 ring-line">
            <strong className="text-ink">The e is always red,</strong> and always tipping. Don&apos;t straighten it, recolour it or remove
            the squiggle.
          </li>
        </ul>
        <div className="mt-8 overflow-hidden rounded-lg bg-sheet shadow-paper ring-1 ring-line">
          {[...FILES, ["Social", "/brand/avatar.png", "/brand/banner.png"]].map(([name, a1, a2]) => (
            <p key={name} className="grid gap-2 border-b border-line px-5 py-4 text-sm last:border-0 sm:grid-cols-[140px_1fr_1fr] sm:items-center">
              <span className="font-semibold">{name}</span>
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
          Colour is semantic, borrowed from editors and proofreaders: <strong className="text-pen">red</strong> is an error,{" "}
          <mark className="hl">highlighter</mark> is the line worth keeping, <strong className="text-blue">blue</strong> is
          information, <strong className="text-green">green</strong> is a passing check. Our audience reads these without being taught.
        </p>
        <ul className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {COLORS.map((c) => (
            <li key={c.hex} className="flex min-h-[190px] flex-col rounded-lg p-5 ring-1 ring-black/5" style={{ background: c.hex, color: c.fg }}>
              <span className="text-xl font-semibold tracking-tight">{c.name}</span>
              <span className="font-mono text-xs opacity-80">{c.hex}</span>
              <span className="mt-auto pt-6 text-sm leading-snug">{c.role}</span>
              <span className="mt-2 font-mono text-[10.5px] opacity-70">{c.note}</span>
            </li>
          ))}
        </ul>
        <p className="label mt-10">lesson covers and desk objects</p>
        <ul className="mt-3 grid grid-cols-4 gap-2 sm:grid-cols-8">
          {COVERS.map(([n, hex]) => (
            <li key={hex}>
              <span className="block aspect-square rounded-md ring-1 ring-black/5" style={{ background: hex }} />
              <span className="mt-2 block text-xs font-medium">{n}</span>
              <span className="block font-mono text-[10px] text-muted">{hex}</span>
            </li>
          ))}
        </ul>
      </section>

      <section className="wrap mt-section" aria-labelledby="type-h">
        <h2 id="type-h" className={h}>
          <span className="font-mono text-xs text-muted">03</span>
          <span className="head text-h2">Type</span>
        </h2>
        <div className="mt-8 grid gap-4 lg:grid-cols-3">
          {[
            ["Schibsted Grotesk · the house voice", <span key="s" className="head text-[44px] leading-none">Every big claim has a catch.</span>, "Drawn for a news media group, so it was built for headlines and interfaces. Set at a medium weight: big type doesn't need to shout."],
            ["Newsreader · the reading voice", <span key="n" className="font-serif text-[44px] italic leading-none">so, what&apos;s the catch?</span>, "Designed for long reading on screens. Notes, video pages and the red pen's handwriting."],
            ["JetBrains Mono · the machine voice", <span key="m" className="font-mono text-[30px] leading-tight tracking-tight">catch (e) {"{"} receipts() {"}"}</span>, "Code, labels, timestamps, citations. Anything a computer would say."],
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
            <ul className="mt-5 flex flex-col gap-3 font-serif text-[19px] leading-snug">
              <li>“It&apos;s quick, and it eats your hours quickly too.”</li>
              <li>“These are its own tests.”</li>
              <li>“Would you leave it running? Yes or no?”</li>
              <li className="font-sans text-[15px] text-ink-2">Short sentences. Specific numbers. Plain words.</li>
            </ul>
          </div>
          <div className="rounded-lg border-[1.5px] border-dashed border-red/45 bg-red-wash/50 p-6 sm:p-8">
            <p className="label inline-flex items-center gap-1.5 text-pen!">
              <Icon name="cross" size={13} /> we never say
            </p>
            <ul className="mt-5 flex flex-col gap-3 font-serif text-[19px] leading-snug text-muted [&_s]:decoration-red [&_s]:decoration-2">
              <li><s>“This changes EVERYTHING.”</s></li>
              <li><s>“You&apos;re falling behind.”</s></li>
              <li><s>“Game-changer. Revolutionary. Insane.”</s></li>
              <li><s>Anything we can&apos;t source.</s></li>
            </ul>
          </div>
        </div>
      </section>
    </>
  );
}
