import { DrawOnView, Marked, PenMark, type Gesture } from "@/components/Pen";
import { SITE } from "@/lib/site";

const STEPS: { n: string; kind: Gesture; title: string; body: string }[] = [
  {
    n: "01",
    kind: "underline",
    title: "The hype, at its best",
    body: "We start with the claim the way its makers would pitch it. No strawmen: if it's impressive, we say so.",
  },
  {
    n: "02",
    kind: "circle",
    title: "So, what's the catch?",
    body: "Then the question the launch video skips. The fine print, the missing benchmark, the thing that happened last time.",
  },
  {
    n: "03",
    kind: "tick",
    title: "The receipts, on screen",
    body: "Every answer is sourced in the video: papers, filings, dates. No dunking, no fake urgency. You decide.",
  },
];

function ChannelIcon({ name }: { name: string }) {
  if (name === "YouTube")
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <rect x="2.5" y="5" width="19" height="14" rx="4" fill="none" stroke="currentColor" strokeWidth="1.6" />
        <path d="M10 9.2v5.6l4.8-2.8z" fill="currentColor" />
      </svg>
    );
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <rect x="3.5" y="3.5" width="17" height="17" rx="5" fill="none" stroke="currentColor" strokeWidth="1.6" />
      <circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" strokeWidth="1.6" />
      <circle cx="17" cy="7" r="1.1" fill="currentColor" />
    </svg>
  );
}

export default function Home() {
  const [youtube, instagram] = SITE.channels;
  return (
    <>
      <header className="top wrap">
        <a href="/" className="brand" aria-label="Catch the Error, home">
          <img src="/brand/mascot-avatar.png" alt="" width={40} height={40} className="brand-avatar" />
          <span>Catch the Error</span>
        </a>
        <nav aria-label="Channels">
          {SITE.channels.map((c) => (
            <a key={c.name} href={c.href} target="_blank" rel="noopener" className="icon-link" aria-label={`${c.name} ${c.handle}`}>
              <ChannelIcon name={c.name} />
            </a>
          ))}
        </nav>
      </header>

      <main>
        <section className="hero wrap">
          <img className="mascot" src="/brand/mascot.png" alt="The Catch the Error mascot peeks over a fact-check card, the fallen e circled in red pen" width={400} height={350} />
          <h1 data-draw>
            Every big claim
            <br />
            has a <Marked kind="circle"><em>catch</em></Marked>.
            <br />
            We find it.
          </h1>
          <p className="lede">{SITE.description}</p>
          <div className="ctas">
            <a className="btn btn-ink" href={youtube.href} target="_blank" rel="noopener">
              <ChannelIcon name="YouTube" /> Watch on YouTube
            </a>
            <a className="btn btn-line" href={instagram.href} target="_blank" rel="noopener">
              <ChannelIcon name="Instagram" /> Follow on Instagram
            </a>
          </div>
        </section>

        <section className="how wrap" aria-labelledby="how-title">
          <p className="kicker" id="how-title">How every video works</p>
          <ol className="steps">
            {STEPS.map((s) => (
              <li key={s.n} className="step" data-draw>
                <span className="num">{s.n}</span>
                <span className={`glyph glyph-${s.kind}`}>
                  <PenMark kind={s.kind} />
                </span>
                <h2>{s.title}</h2>
                <p>{s.body}</p>
              </li>
            ))}
          </ol>
        </section>

        <section className="ink-band" aria-label="The question">
          <div className="wrap" data-draw>
            <p className="big">
              So&hellip; what&rsquo;s the <Marked kind="underline"><em>catch</em></Marked>?
            </p>
            <p className="note">The question at the turn of every video. Ask it in the comments too.</p>
          </div>
        </section>
      </main>

      <footer className="foot wrap">
        <img src="/brand/mascot.png" alt="Catch the Error" width={180} height={158} className="foot-logo" />
        <ul className="foot-links">
          {SITE.channels.map((c) => (
            <li key={c.name}>
              <a href={c.href} target="_blank" rel="noopener">
                {c.name} <span>{c.handle}</span>
              </a>
            </li>
          ))}
        </ul>
        <ul className="foot-links legal-links">
          <li><a href="/privacy">Privacy</a></li>
          <li><a href="/terms">Terms</a></li>
          <li><a href="/data-deletion">Delete your data</a></li>
          <li><a href="mailto:hello@catchtheerror.com">hello@catchtheerror.com</a></li>
        </ul>
        <p className="fine">© {new Date().getFullYear()} Catch the Error · catchtheerror.com</p>
      </footer>
      <DrawOnView />
    </>
  );
}
