import type { Metadata } from "next";
import JsonLd from "@/components/JsonLd";
import { Mark } from "@/components/Logo";
import { Circled, Correct } from "@/components/Proof";
import { RULES } from "@/lib/rules";
import { breadcrumbs, graph } from "@/lib/seo";
import { absolute, SITE } from "@/lib/site";
import { VIDEOS } from "@/lib/videos";

export const metadata: Metadata = {
  title: "About: a media house for the fine print",
  description:
    "Catch the Error is a tech media house for AI and software. Who we are, the house rules every video has to pass, and how we correct our mistakes.",
  alternates: { canonical: "/about" },
};

const COVER = ["AI models and launches", "AI agents and dev tools", "Benchmarks and research", "Security", "Open source", "Apple silicon and hardware"];

export default function About() {
  return (
    <>
      <section className="wrap pb-16 pt-12 md:pt-20">
        <p className="label">about · the house</p>
        <h1 className="head mt-8 max-w-[16ch] text-display">
          A media house for the <Circled>fine print</Circled>.
        </h1>
        <p className="mt-7 max-w-[56ch] text-lede text-ink-2">
          Tech news is mostly launch posts read aloud. We read them too, and then we read the system card, the changelog, the
          paper and the pricing page. That&apos;s where the catch lives.
        </p>
      </section>

      <section className="wrap" aria-label="What we do">
        <div className="grid gap-10 rounded-xl bg-sheet p-6 shadow-paper ring-1 ring-line sm:p-10 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] lg:gap-16">
          <div className="flex flex-col gap-5 font-serif text-[19px] leading-[1.65] text-ink-2">
            <p>
              <strong className="font-sans text-[0.92em] text-ink">Catch the Error</strong> makes short videos and lessons about AI and
              software. Every video follows the same shape: the claim at its best, then{" "}
              <em className="text-ink">“so, what&apos;s the catch?”</em>, answered with sources you can check. {VIDEOS.length} videos in, the
              shape hasn&apos;t changed.
            </p>
            <p>
              We&apos;re not here to dunk on anyone. Most of what we cover is genuinely impressive, and we say so. But impressive and
              right-for-you aren&apos;t the same thing, and the difference is usually in the details nobody puts in the headline.
            </p>
            <p>The lessons go one level deeper: the ideas you need to spot catches yourself, taught through the mistakes everyone makes.</p>
          </div>
          <div className="lg:border-l lg:border-line lg:pl-10">
            <p className="label">what we cover</p>
            <ul className="mt-4 flex flex-col">
              {COVER.map((c) => (
                <li key={c} className="flex items-center gap-3 border-b border-dashed border-line-2 py-3 text-[15px] last:border-0">
                  <span className="font-mono text-faint" aria-hidden="true">
                    +
                  </span>
                  {c}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* the name */}
      <section className="wrap mt-section" aria-labelledby="name-h">
        <div className="grid items-center gap-10 overflow-hidden rounded-xl bg-night p-8 text-chalk sm:p-12 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:gap-16">
          <div className="grid-paper grid aspect-[4/3] place-items-center rounded-lg bg-night-2 text-chalk [--color-ink:var(--color-chalk)]">
            <Mark className="w-[46%] text-chalk" title="The catch (e) mark" />
          </div>
          <div>
            <p className="label text-chalk/60!">the name</p>
            <h2 id="name-h" className="mt-4 font-mono text-[clamp(34px,24px+2.4vw,60px)] font-semibold tracking-[-0.04em]">
              catch (e)
            </h2>
            <p className="mt-5 max-w-[54ch] text-[16px] leading-relaxed text-chalk/80">
              In code, <code className="rounded-[5px] bg-night-3 px-1.5 py-0.5 text-[0.88em] text-chalk">try</code> runs something
              risky and <code className="rounded-[5px] bg-night-3 px-1.5 py-0.5 text-[0.88em] text-chalk">catch (e)</code> handles
              what goes wrong. The <code className="rounded-[5px] bg-night-3 px-1.5 py-0.5 text-[0.88em] text-chalk">e</code> is the
              error, and catching it is how good software stays standing. Our mark is that moment: two brackets cupping a red{" "}
              <em>e</em> that&apos;s tipping over. The error, caught mid-fall.
            </p>
            <p className="mt-4 max-w-[54ch] text-[16px] leading-relaxed text-chalk/80">
              The red squiggle under our name is the one every spell-checker uses. Everybody already knows what it means:{" "}
              <span className="squiggle text-chalk">look again</span>.
            </p>
          </div>
        </div>
      </section>

      {/* house rules */}
      <section id="rules" className="wrap mt-section" aria-labelledby="rules-h">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,0.75fr)_minmax(0,1.25fr)] lg:gap-16">
          <header className="lg:sticky lg:top-[calc(var(--spacing-header)+32px)] lg:self-start">
            <p className="label">house rules · {RULES.length}</p>
            <h2 id="rules-h" className="head mt-4 text-display">
              The rules we lint against.
            </h2>
            <p className="mt-5 max-w-[40ch] text-lede text-ink-2">Every video and lesson has to pass all of them before it ships.</p>
          </header>
          <ol className="flex flex-col gap-3">
            {RULES.map((r, i) => (
              <li key={r.id} className="reveal rounded-lg bg-sheet p-6 shadow-paper ring-1 ring-line sm:p-7">
                <p className="flex flex-wrap items-center gap-2.5 font-mono text-xs">
                  <span className="text-muted">{String(i + 1).padStart(2, "0")}</span>
                  <span className="text-ink">{r.id}</span>
                  <span
                    className={`rounded-[4px] px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${
                      r.level === "error" ? "bg-red-wash text-pen" : "bg-hl text-ink"
                    }`}
                  >
                    {r.level}
                  </span>
                </p>
                <h3 className="mt-3 text-xl font-semibold leading-snug tracking-tight">{r.short.charAt(0).toUpperCase() + r.short.slice(1)}.</h3>
                <p className="mt-2 leading-relaxed text-ink-2">{r.long}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* corrections */}
      <section id="corrections" className="wrap mt-section" aria-labelledby="corr-h">
        <div className="grid gap-10 rounded-xl border-[1.5px] border-dashed border-red/45 bg-red-wash/50 p-8 sm:p-12 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:gap-16">
          <h2 id="corr-h" className="head text-display">
            When <Correct wrong="they're" right="we're" /> the error.
          </h2>
          <div className="flex flex-col gap-4 font-serif text-[19px] leading-[1.6] text-ink-2">
            <p>We will get things wrong. A number will be off, a product will change the day after we post, a source will turn out to be weaker than it looked.</p>
            <p>
              <strong className="font-sans text-[0.92em] text-ink">Tell us</strong> in the comments under the video. If you&apos;re right, we pin a
              correction to the video saying what was wrong and what&apos;s right, and add a note to the video&apos;s page here. We don&apos;t
              delete and pretend it didn&apos;t happen.
            </p>
            <p className="pen-note text-[22px]">That&apos;s the deal. It&apos;s the same rule we hold everyone else to.</p>
          </div>
        </div>
      </section>

      <JsonLd
        data={graph(
          breadcrumbs([
            { name: "Home", path: "/" },
            { name: "About", path: "/about" },
          ]),
          { "@type": "AboutPage", name: "About", url: absolute("/about"), about: { "@id": absolute("/#org") }, publisher: { "@id": absolute("/#org") }, description: SITE.description },
        )}
      />
    </>
  );
}
