"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Icon } from "@/components/Icon";

// How a catch is made, as a story you scroll through. One real video (Mailflare) is built up layer by layer on a
// sticky "page": the claim, the squiggle and margin note, the receipts, the question. Without JS, or on a phone, all
// four layers simply show at once.
const STEPS = [
  {
    n: "01",
    title: "The claim, at its best",
    body: "We start where the launch post starts, and we pitch it fairly. If it's impressive, we say so. No strawmen.",
  },
  {
    n: "02",
    title: "Then we find the catch",
    body: "The fine print, the missing benchmark, who ran the test, what it costs. The part the launch video skips.",
  },
  {
    n: "03",
    title: "The receipts, on screen",
    body: "Every number comes with a source you can open. Changelogs, papers, system cards, filings. Then it all goes on the video's page.",
  },
  {
    n: "04",
    title: "Then you decide",
    body: "We end on a question, not a verdict. You have the claim, the catch and the sources. Your call.",
  },
];

export default function Method({ slug }: { slug: string }) {
  const [step, setStep] = useState(1);
  const [live, setLive] = useState(false);
  const refs = useRef<(HTMLLIElement | null)[]>([]);

  useEffect(() => {
    setLive(true);
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setStep(Number((e.target as HTMLElement).dataset.step));
      },
      { rootMargin: "-45% 0px -45% 0px" },
    );
    refs.current.forEach((el) => el && io.observe(el));
    return () => io.disconnect();
  }, []);

  return (
    <div className={`method${live ? " is-live" : ""}`} data-step={step}>
      <ol className="method-steps">
        {STEPS.map((s, k) => (
          <li
            key={s.n}
            ref={(el) => {
              refs.current[k] = el;
            }}
            data-step={k + 1}
            className={step === k + 1 ? "is-on" : undefined}
          >
            <span className="method-n mono">{s.n}</span>
            <h3>{s.title}</h3>
            <p>{s.body}</p>
          </li>
        ))}
      </ol>

      <div className="method-stage" aria-hidden="true">
        <div className="paper-doc">
          <p className="doc-chip mono">launch post · github.com</p>
          <p className="doc-title">
            A free, open-source Google Workspace you host on your own{" "}
            <span className="doc-flag">Cloudflare account</span>.
          </p>
          <p className="doc-line" />
          <p className="doc-line" />
          <p className="doc-line short" />
          <p className="doc-row">
            <span className="doc-pill">Email</span>
            <span className="doc-pill">Calendar</span>
            <span className="doc-pill">Drive</span>
            <span className="doc-pill">AI agents</span>
          </p>

          <div className="doc-note layer-2">
            <p className="mono">catch</p>
            <p>
              It's v0.5, and it patched <strong>nine security advisories</strong> in two days. Keeping it patched is your job.
            </p>
          </div>

          <div className="doc-receipts layer-3">
            <p className="mono">receipts</p>
            <ul>
              <li><Icon name="check" size={16} /> README, AGPL-3.0</li>
              <li><Icon name="check" size={16} /> Changelog 0.5.6 and 0.5.7</li>
              <li><Icon name="check" size={16} /> 9 GitHub security advisories</li>
            </ul>
          </div>

          <div className="doc-ask layer-4">
            <p>Would you move your team's email to it?</p>
            <p className="doc-yn">
              <span>Yes</span>
              <span>No</span>
            </p>
          </div>
        </div>
        <Link href={`/watch/${slug}`} className="method-link mono" tabIndex={-1}>
          watch this one <Icon name="arrow" size={14} />
        </Link>
      </div>
      <p className="method-cta">
        <Link href={`/watch/${slug}`} className="link-arrow">
          Watch the Mailflare catch <Icon name="arrow" size={16} />
        </Link>
      </p>
    </div>
  );
}
