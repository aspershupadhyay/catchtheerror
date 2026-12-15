import type { Metadata } from "next";
import { Icon } from "@/components/Icon";
import { Mark, Wordmark } from "@/components/Logo";

export const metadata: Metadata = {
  title: "Brand kit",
  description: "The Catch the Error mark, wordmark, colours, type and voice, with files to download.",
  alternates: { canonical: "/brand" },
};

const COLORS = [
  { name: "Ink", hex: "#111113", role: "The ground at night. Text on paper.", fg: "#f3f1ec", note: "16.7:1 with paper" },
  { name: "Paper", hex: "#F3F1EC", role: "The reading surface. Warmer and calmer than white.", fg: "#111113", note: "16.7:1 with ink" },
  { name: "Signal red", hex: "#EE3524", role: "The error, the catch. Rare on purpose, so it always means something.", fg: "#111113", note: "ink on red 4.6:1" },
  { name: "Info blue", hex: "#2440E6", role: "Learning. Calm and trust.", fg: "#f3f1ec", note: "paper on blue 6.3:1" },
  { name: "Highlighter", hex: "#FFD84D", role: "Insight. The line worth remembering.", fg: "#111113", note: "ink on yellow 13.6:1" },
  { name: "Receipt green", hex: "#16794A", role: "A passing check. Sources verified.", fg: "#f3f1ec", note: "4.8:1 on paper" },
];

const FILES = [
  ["Mark", "/brand/mark.svg", "/brand/mark-light.svg"],
  ["Wordmark", "/brand/wordmark.svg", "/brand/wordmark-light.svg"],
  ["Lockup", "/brand/lockup.svg", "/brand/lockup-light.svg"],
];

export default function Brand() {
  return (
    <>
      <section className="page-head surface-paper" data-hud="brand kit">
        <div className="container">
          <p className="eyebrow mono">brand / kit</p>
          <h1 className="page-title">
            The <em>brand</em>,
            <br />
            in one page.
          </h1>
          <p className="page-lede">
            A mark from code, a squiggle from every spell-checker, and a palette borrowed from the tools our audience
            lives in. Use it freely to talk about us; please don't change it.
          </p>
        </div>
      </section>

      <section className="section surface-paper kit-sec" style={{ paddingTop: 0 }} aria-labelledby="logo-h">
        <div className="container">
          <h2 id="logo-h" className="kit-h mono">01 · logo</h2>
          <div className="kit-logos">
            <figure className="kit-tile kit-tile-paper">
              <Mark className="kit-mark" />
              <figcaption className="mono">mark · catch (e)</figcaption>
            </figure>
            <figure className="kit-tile kit-tile-ink">
              <Mark className="kit-mark" />
              <figcaption className="mono">mark on ink</figcaption>
            </figure>
            <figure className="kit-tile kit-tile-paper kit-wide">
              <span className="kit-lockup">
                <Mark />
                <Wordmark />
              </span>
              <figcaption className="mono">lockup</figcaption>
            </figure>
            <figure className="kit-tile kit-tile-red kit-wide">
              <Wordmark className="kit-word" />
              <figcaption className="mono">wordmark on red</figcaption>
            </figure>
          </div>
          <ul className="kit-rules">
            <li><strong>Clear space:</strong> keep at least the width of one bracket clear on every side.</li>
            <li><strong>Minimum size:</strong> the mark at 16 px, the lockup at 20 px tall.</li>
            <li><strong>The e is always red,</strong> and always tipping. Don't straighten it, recolour it or remove the squiggle.</li>
          </ul>
          <div className="kit-downloads">
            {FILES.map(([name, dark, light]) => (
              <p key={name} className="kit-dl">
                <span>{name}</span>
                <a href={dark} download className="mono">
                  <Icon name="download" size={15} /> svg, for light grounds
                </a>
                <a href={light} download className="mono">
                  <Icon name="download" size={15} /> svg, for dark grounds
                </a>
              </p>
            ))}
            <p className="kit-dl">
              <span>Social</span>
              <a href="/brand/avatar.png" download className="mono">
                <Icon name="download" size={15} /> avatar, 1080 px png
              </a>
              <a href="/brand/banner.png" download className="mono">
                <Icon name="download" size={15} /> channel banner, 2560 × 1440 png
              </a>
            </p>
          </div>
        </div>
      </section>

      <section className="section surface-paper kit-sec" aria-labelledby="color-h">
        <div className="container">
          <h2 id="color-h" className="kit-h mono">02 · colour</h2>
          <p className="kit-lede">
            Colour is semantic. The palette comes from editors and terminals: <strong>red</strong> is an error,{" "}
            <strong>blue</strong> is information, <strong>yellow</strong> is a highlight, <strong>green</strong> is a
            passing check. Our audience reads these meanings without being taught them.
          </p>
          <ul className="swatches">
            {COLORS.map((c) => (
              <li key={c.hex} className="swatch" style={{ background: c.hex, color: c.fg }}>
                <span className="swatch-name">{c.name}</span>
                <span className="swatch-hex mono">{c.hex}</span>
                <span className="swatch-role">{c.role}</span>
                <span className="swatch-note mono">{c.note}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="section surface-paper kit-sec" aria-labelledby="type-h">
        <div className="container">
          <h2 id="type-h" className="kit-h mono">03 · type</h2>
          <div className="type-specimens">
            <div className="type-spec">
              <p className="mono type-meta">Schibsted Grotesk · 400–900 · the house voice</p>
              <p className="type-sample type-sans">Every big claim has a catch.</p>
              <p className="type-why">Drawn for a news media group, so it was built for headlines and interfaces. Tight, confident, never cute.</p>
            </div>
            <div className="type-spec">
              <p className="mono type-meta">Newsreader · italic · the emphasis</p>
              <p className="type-sample type-serif">
                <em>so, what's the catch?</em>
              </p>
              <p className="type-why">Designed for long reading on screens. Its italic is how we raise an eyebrow.</p>
            </div>
            <div className="type-spec">
              <p className="mono type-meta">JetBrains Mono · the machine voice</p>
              <p className="type-sample type-mono mono">catch (e) {"{"} receipts() {"}"}</p>
              <p className="type-why">Code, diagnostics, metadata, timestamps. Anything a computer would say.</p>
            </div>
          </div>
        </div>
      </section>

      <section className="section surface-ink" data-surface="dark" aria-labelledby="voice-h">
        <div className="container">
          <h2 id="voice-h" className="kit-h mono">04 · voice</h2>
          <div className="voice">
            <div>
              <p className="voice-h mono lvl-ok">
                <Icon name="check" size={16} /> we sound like
              </p>
              <ul>
                <li>“It's quick, and it eats your hours quickly too.”</li>
                <li>“These are its own tests.”</li>
                <li>“Would you leave it running? Yes or no?”</li>
                <li>Short sentences. Specific numbers. Plain words.</li>
              </ul>
            </div>
            <div>
              <p className="voice-h mono lvl-error">
                <Icon name="cross" size={16} /> we never say
              </p>
              <ul>
                <li><s>“This changes EVERYTHING.”</s></li>
                <li><s>“You're falling behind.”</s></li>
                <li><s>“Game-changer. Revolutionary. Insane.”</s></li>
                <li><s>Anything we can't source.</s></li>
              </ul>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
