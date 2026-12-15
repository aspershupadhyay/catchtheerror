import type { Metadata } from "next";
import Link from "next/link";
import { Icon } from "@/components/Icon";
import JsonLd from "@/components/JsonLd";
import { Mark } from "@/components/Logo";
import { RULES } from "@/lib/rules";
import { breadcrumbs, graph } from "@/lib/seo";
import { absolute, CHANNELS, SITE } from "@/lib/site";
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
      <section className="page-head surface-paper" data-hud="about">
        <div className="container">
          <p className="eyebrow mono">about / the house</p>
          <h1 className="page-title">
            A media house
            <br />
            for the <em>fine print</em>.
          </h1>
          <p className="page-lede">
            Tech news is mostly launch posts read aloud. We read them too, and then we read the system card, the
            changelog, the paper and the pricing page. That's where the catch lives.
          </p>
        </div>
      </section>

      <section className="section surface-paper about-intro" style={{ paddingTop: 0 }} aria-label="What we do">
        <div className="container about-cols">
          <div className="about-copy">
            <p>
              <strong>Catch the Error</strong> makes short videos and lessons about AI and software. Every video follows
              the same shape: the claim at its best, then <em>“so, what's the catch?”</em>, answered with sources you
              can check. {VIDEOS.length} videos in, the shape hasn't changed.
            </p>
            <p>
              We're not here to dunk on anyone. Most of what we cover is genuinely impressive, and we say so. But
              impressive and right-for-you aren't the same thing, and the difference is usually in the details nobody
              puts in the headline.
            </p>
            <p>The lessons go one level deeper: the ideas you need to spot catches yourself, taught through the mistakes everyone makes.</p>
          </div>
          <div className="about-cover">
            <p className="mono eyebrow">what we cover</p>
            <ul>
              {COVER.map((c) => (
                <li key={c}>{c}</li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="section surface-ink name-story" data-surface="dark" data-hud="the name" aria-labelledby="name-h">
        <div className="container name-grid">
          <Mark className="name-mark" title="The catch (e) mark" />
          <div>
            <p className="eyebrow mono">the name</p>
            <h2 id="name-h" className="section-title name-title">
              <code>catch (e)</code>
            </h2>
            <p className="name-copy">
              In code, <code>try</code> runs something risky and <code>catch (e)</code> handles what goes wrong. The{" "}
              <code>e</code> is the error, and catching it is how good software stays standing. Our mark is that moment:
              two brackets cupping a red <em>e</em> that's tipping over. The error, caught mid-fall.
            </p>
            <p className="name-copy">
              The red squiggle under our name is the one every spell-checker uses. Everybody already knows what it
              means: <span className="squiggle">look again</span>.
            </p>
          </div>
        </div>
      </section>

      <section className="section surface-paper" data-hud="house rules" aria-labelledby="rules-h">
        <div className="container">
          <header className="section-head">
            <p className="eyebrow mono">house rules / {RULES.length}</p>
            <h2 id="rules-h" className="section-title">
              The rules we
              <br />
              <em>lint</em> against.
            </h2>
            <p className="section-lede">Every video and lesson has to pass all of them before it ships.</p>
          </header>
          <ol className="rule-list">
            {RULES.map((r, i) => (
              <li key={r.id} className="reveal">
                <span className="rule-n mono">{String(i + 1).padStart(2, "0")}</span>
                <p className="rule-id mono">
                  {r.id} <span className={r.level === "error" ? "lvl-error" : "lvl-warn"}>{r.level}</span>
                </p>
                <h3 className="rule-short">{r.short.charAt(0).toUpperCase() + r.short.slice(1)}.</h3>
                <p className="rule-long">{r.long}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section id="corrections" className="section surface-red corrections" data-hud="corrections" aria-labelledby="corr-h">
        <div className="container corr-grid">
          <h2 id="corr-h" className="section-title corr-title">
            When <em>we're</em>
            <br />
            the error.
          </h2>
          <div className="corr-copy">
            <p>We will get things wrong. A number will be off, a product will change the day after we post, a source will turn out to be weaker than it looked.</p>
            <p>
              <strong>Tell us</strong> in the comments under the video. If you're right, we pin a correction to the
              video saying what was wrong and what's right, and add a note to the video's page here. We don't delete
              and pretend it didn't happen.
            </p>
            <p>That's the deal. It's the same rule we hold everyone else to.</p>
          </div>
        </div>
      </section>

      <section className="section surface-paper" aria-labelledby="say-h">
        <div className="container say">
          <h2 id="say-h" className="say-title">
            Have a claim we should check? <em>Send it.</em>
          </h2>
          <p className="say-copy">The best catches come from viewers. Drop it in the comments or a DM.</p>
          <div className="say-actions">
            {CHANNELS.map((c) => (
              <a key={c.name} className="btn btn-line" href={c.href} target="_blank" rel="noopener noreferrer">
                <Icon name={c.name === "YouTube" ? "youtube" : "instagram"} /> {c.handle}
              </a>
            ))}
            <Link className="btn btn-ink" href="/brand">
              Brand kit <Icon name="arrow" size={18} />
            </Link>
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
