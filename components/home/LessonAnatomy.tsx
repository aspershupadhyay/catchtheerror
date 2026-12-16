import { tone } from "@/components/Tiles";
import type { Tone } from "@/lib/courses";

// How a lesson works, shown rather than told: four panels, each a cut-out of the real thing. Same four parts, same
// order, in every lesson, so after the first one you stop reading the page and start reading the idea.

function Question() {
  return (
    <div className="rotate-[-2deg] rounded-[3px] bg-sticky p-4 pb-5 shadow-[0_14px_20px_-10px_rgb(48_36_22/0.45)]">
      <p className="font-[480] tracking-snug text-[19px] leading-tight">You press Enter. What happens in the next second?</p>
      <p className="mt-3 text-[12px] opacity-70">
        Most people think: <s className="decoration-red decoration-2">&ldquo;it downloads one page&rdquo;</s>
      </p>
    </div>
  );
}

function Picture() {
  const steps = ["DNS", "TCP", "TLS", "HTTP"];
  return (
    <div className="flex flex-col gap-1.5 font-mono text-[11px]">
      {steps.map((s, i) => (
        <span key={s} className="flex items-center gap-2" style={{ marginLeft: `${i * 22}px` }}>
          <span className="rounded-[5px] bg-[var(--tone-deep)] px-2.5 py-1 text-paper">{s}</span>
          <span className="opacity-50">↘</span>
        </span>
      ))}
      <span className="ml-[96px] w-fit rounded-[5px] bg-red px-2.5 py-1 text-white">page</span>
    </div>
  );
}

function Touch() {
  return (
    <div className="rounded-lg bg-paper p-4 shadow-paper">
      <div className="flex justify-between font-mono text-[11px] opacity-70">
        <span>each step right</span>
        <b className="font-semibold">95%</b>
      </div>
      <div className="relative mt-3 h-1.5 rounded-full bg-black/10">
        <i className="absolute inset-y-0 left-0 w-[78%] rounded-full bg-paper-ink" />
        <i className="absolute left-[78%] top-1/2 size-4 -translate-x-1/2 -translate-y-1/2 rounded-full bg-paper ring-2 ring-paper-ink" />
      </div>
      <p className="mt-4 font-mono text-[26px] font-semibold leading-none text-[#c0291d]">
        36%<span className="ml-2 align-middle text-[11px] font-normal text-paper-ink/60">clean runs at step 20</span>
      </p>
    </div>
  );
}

function Check() {
  return (
    <div className="flex flex-col gap-2 text-[13px]">
      <p className="flex items-center gap-2.5 rounded-md bg-paper px-3 py-2 opacity-60">
        <span className="grid size-4 place-items-center rounded-[4px] ring-[1.5px] ring-current text-[10px]">✕</span>
        <s>One server sends the page</s>
      </p>
      <p className="flex items-center gap-2.5 rounded-md bg-paper px-3 py-2 font-semibold shadow-paper">
        <span className="grid size-4 place-items-center rounded-[4px] bg-[#157347] text-[10px] text-white">✓</span>
        Four systems hand it over
      </p>
      <p className="mt-1 flex gap-1.5 font-mono text-[10px] uppercase tracking-label opacity-70">
        {["MDN", "HPBN", "WHATWG"].map((s) => (
          <span key={s} className="rounded-[4px] bg-black/[0.07] px-1.5 py-0.5">
            {s}
          </span>
        ))}
      </p>
    </div>
  );
}

const PANELS: { n: string; title: string; line: string; tone: Tone; Visual: () => React.ReactElement }[] = [
  { n: "01", title: "One real question", line: "and the belief it corrects", tone: "butter", Visual: Question },
  { n: "02", title: "Explained in pictures", line: "short sentences, every term defined", tone: "sky", Visual: Picture },
  { n: "03", title: "Then you touch it", line: "a lab inside the lesson", tone: "sage", Visual: Touch },
  { n: "04", title: "Check, with sources", line: "one question, every fact linked", tone: "rose", Visual: Check },
];

export default function LessonAnatomy() {
  return (
    <ol className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
      {PANELS.map(({ n, title, line, tone: t, Visual }) => (
        <li key={n} className="tone-field flex min-h-[360px] flex-col rounded-xl p-6" style={tone(t)}>
          <span className="flex items-start justify-between">
            <span className="font-mono text-2xs uppercase tracking-label opacity-60">step</span>
            <span className="text-[44px] font-[620] leading-[0.8] tracking-[-0.04em]">{n}</span>
          </span>
          <div className="my-auto py-8">
            <Visual />
          </div>
          <span>
            <span className="block text-[21px] font-[600] leading-tight tracking-snug">{title}</span>
            <span className="mt-1 block text-[13.5px] opacity-70">{line}</span>
          </span>
        </li>
      ))}
    </ol>
  );
}
