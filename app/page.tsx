import Link from "next/link";
import { Icon } from "@/components/Icon";
import Linter, { type LintItem } from "@/components/Linter";
import Method from "@/components/Method";
import VideoCard from "@/components/VideoCard";
import { cap, day, sentence } from "@/lib/format";
import { LESSONS } from "@/lib/lessons";
import { RULES } from "@/lib/rules";
import { latest, VIDEOS } from "@/lib/videos";

export const metadata = { alternates: { canonical: "/" } };


export default function Home() {
  const lint: LintItem[] = VIDEOS.filter((v) => v.catch)
    .slice(0, 6)
    .map((v) => ({
      slug: v.slug,
      claim: v.claim,
      catch: cap(sentence(v.catch.replace(/^\d+\.\s*/, ""), 190)),
      sources: v.sources.length,
      date: day(v.published),
    }));
  const newest = VIDEOS[0];
  const receipts = VIDEOS.reduce((n, v) => n + v.sources.length, 0);
  const ticker = VIDEOS.slice(0, 10).map((v) => v.claim.replace(/[.?]$/, ""));

  return (
    <>
      {/* ------------------------------------------------------------------ hero */}
      <section className="hero surface-ink" data-surface="dark" data-hud="every big claim">
        <div className="container hero-grid">
          <p className="hero-kicker mono">
            <span className="hero-dot" aria-hidden="true" /> catch (e) · a tech media house for AI &amp; software
          </p>
          <h1 className="hero-title">
            Every big claim
            <br />
            has a <em className="hero-catch">catch.</em>
          </h1>
          <div className="hero-side">
            <p className="hero-lede">
              Short videos and lessons on AI and tech. We take the hype at its best, find the catch, and show you the
              receipts.
            </p>
            <div className="hero-actions">
              <Link className="btn btn-accent" href={`/watch/${newest.slug}`}>
                <Icon name="play" size={16} /> Watch the latest
              </Link>
              <Link className="btn btn-ghost" href="/learn">
                Start learning <Icon name="arrow" size={18} />
              </Link>
            </div>
          </div>
          <div className="hero-linter">
            <Linter items={lint} />
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------------------ ticker: the latest headlines */}
      <div className="marquee surface-red" aria-hidden="true">
        <div className="marquee-track">
          {[0, 1].map((k) => (
            <p key={k} className="marquee-row">
              {ticker.map((t) => (
                <span key={t}>
                  {t}
                  <i>(e)</i>
                </span>
              ))}
            </p>
          ))}
        </div>
      </div>

      {/* ------------------------------------------------------------------ latest */}
      <section className="section surface-paper" data-hud="latest catches" aria-labelledby="latest-h">
        <div className="container">
          <header className="section-head">
            <p className="eyebrow mono">01 / watch</p>
            <h2 id="latest-h" className="section-title">
              The latest <em>catches</em>
            </h2>
            <p className="section-lede">
              Sixty seconds each. The claim, the catch, the sources. Every one has its own page with the receipts.
            </p>
            <Link className="link-arrow" href="/watch">
              All {VIDEOS.length} videos <Icon name="arrow" size={16} />
            </Link>
          </header>
          <div className="rail" role="list">
            {latest(5).map((v, k) => (
              <div role="listitem" key={v.id} className="reveal">
                <VideoCard v={v} priority={k < 2} />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------------------ what we make */}
      <section className="section surface-paper formats-section" data-hud="what we make" aria-labelledby="make-h">
        <div className="container">
          <header className="section-head">
            <p className="eyebrow mono">02 / the house</p>
            <h2 id="make-h" className="section-title">
              One question.
              <br />
              Three ways in.
            </h2>
            <p className="section-lede">
              Watch it in a minute. Learn it in ten. Check it yourself with the receipts.
            </p>
          </header>
          <ul className="formats">
            <li className="format format-red reveal">
              <p className="format-n mono">{VIDEOS.length} so far</p>
              <h3>Catches</h3>
              <p>Sixty-second videos. A big claim at its best, then the catch, with the sources on screen.</p>
              <Link href="/watch" className="link-arrow">
                Watch <Icon name="arrow" size={16} />
              </Link>
            </li>
            <li className="format format-blue reveal">
              <p className="format-n mono">{LESSONS.length} lessons</p>
              <h3>Lessons</h3>
              <p>Tutorials that start at the mistake everyone makes. Short, interactive, and sourced.</p>
              <Link href="/learn" className="link-arrow">
                Learn <Icon name="arrow" size={16} />
              </Link>
            </li>
            <li className="format format-green reveal">
              <p className="format-n mono">{receipts} sources filed</p>
              <h3>Receipts</h3>
              <p>Every video gets a page listing what it's based on, so you can check our work instead of trusting it.</p>
              <Link href={`/watch/${newest.slug}#receipts`} className="link-arrow">
                See an example <Icon name="arrow" size={16} />
              </Link>
            </li>
          </ul>
        </div>
      </section>

      {/* ------------------------------------------------------------------ method */}
      <section className="section surface-paper method-section" data-hud="how a catch is made" aria-labelledby="method-h">
        <div className="container">
          <header className="section-head">
            <p className="eyebrow mono">03 / the method</p>
            <h2 id="method-h" className="section-title">
              How a catch
              <br />
              is <em>made</em>.
            </h2>
          </header>
          <Method slug="free-google-workspace-alternative" />
        </div>
      </section>

      {/* ------------------------------------------------------------------ learn */}
      <section className="section surface-blue learn-band" data-surface="dark" data-hud="learn by the error" aria-labelledby="learn-h">
        <div className="container">
          <header className="section-head">
            <p className="eyebrow mono">04 / learn</p>
            <h2 id="learn-h" className="section-title">
              Learn by
              <br />
              the <em>error</em>.
            </h2>
            <p className="section-lede">
              Every lesson is built around one mistake: the thing most people get wrong. We name it, show why it
              happens, and give you the fix.
            </p>
          </header>
          <ol className="lesson-list">
            {LESSONS.map((l, k) => (
              <li key={l.slug} className="reveal">
                <Link href={`/learn/${l.slug}`} className="lesson-row">
                  <span className="lesson-n mono">{String(k + 1).padStart(2, "0")}</span>
                  <span className="lesson-main">
                    <span className="lesson-title">{l.title}</span>
                    <span className="lesson-mistake">
                      <span className="mono">common error:</span> <s>{l.mistake}</s>
                    </span>
                  </span>
                  <span className="lesson-meta mono">
                    {l.minutes} min · {l.level}
                  </span>
                  <Icon name="arrow" className="lesson-arrow" />
                </Link>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* ------------------------------------------------------------------ the question */}
      <section className="question surface-red" data-hud="the question" aria-label="The question">
        <div className="container">
          <p className="question-big reveal">
            So… what's
            <br />
            the <em>catch</em>?
          </p>
          <p className="question-note mono">The question at the turn of every video. Ask it everywhere.</p>
        </div>
      </section>

      {/* ------------------------------------------------------------------ house rules */}
      <section className="section surface-paper" data-hud="house rules" aria-labelledby="rules-h">
        <div className="container rules">
          <header className="section-head rules-head">
            <p className="eyebrow mono">05 / house rules</p>
            <h2 id="rules-h" className="section-title">
              We lint
              <br />
              ourselves too.
            </h2>
            <p className="section-lede">
              These are the rules every video and lesson has to pass before it ships. If one of ours fails them, tell
              us: corrections go where you'll see them.
            </p>
            <Link className="link-arrow" href="/about">
              About the house <Icon name="arrow" size={16} />
            </Link>
          </header>
          <figure className="code code-file reveal">
            <figcaption className="code-lang mono">.catchrc.json</figcaption>
            <pre>
              <code>
                <span className="tk-p">{"{"}</span>
                {"\n  "}
                <span className="tk-k">&quot;rules&quot;</span>
                <span className="tk-p">: {"{"}</span>
                {RULES.map(({ id: rule, level, short: why }) => (
                  <span key={rule}>
                    {"\n    "}
                    <span className="tk-c">{`// ${why}`}</span>
                    {"\n    "}
                    <span className="tk-k">&quot;{rule}&quot;</span>
                    <span className="tk-p">: </span>
                    <span className={level === "error" ? "tk-e" : "tk-w"}>&quot;{level}&quot;</span>
                    <span className="tk-p">,</span>
                  </span>
                ))}
                {"\n  "}
                <span className="tk-p">{"}"}</span>
                {"\n"}
                <span className="tk-p">{"}"}</span>
              </code>
            </pre>
          </figure>
        </div>
      </section>

    </>
  );
}
