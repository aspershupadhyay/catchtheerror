import Cover from "@/components/Cover";
import { Tile } from "@/components/Tiles";

// Real pieces of real lessons, laid on the desk around the home page's headline. Each one shows a part of how a lesson
// works without a sentence of explanation: a question on a sticky note, a diagram, a lab's result, a request you can
// read. Every number on them comes from the lesson it's cut from.

export function Notebooks({ className = "" }: { className?: string }) {
  return (
    <div className={`relative h-[250px] w-[250px] ${className}`}>
      <Cover slug="tokens" label={false} className="absolute left-[78px] top-[18px] w-[150px] rotate-[9deg] drop-shadow-[0_18px_22px_rgb(48_36_22/0.22)]" />
      <Cover slug="url-to-page" label={false} className="absolute left-0 top-0 w-[160px] -rotate-[8deg] drop-shadow-[0_18px_22px_rgb(48_36_22/0.25)]" />
      <p className="absolute left-[36px] top-[150px] w-[164px] rotate-[-3deg] bg-sticky px-4 pb-4 pt-3 font-serif text-[17px] italic leading-tight text-paper-ink shadow-[0_14px_20px_-8px_rgb(48_36_22/0.4)]">
        <span className="mb-1 block font-mono text-[9px] not-italic uppercase tracking-label opacity-60">the question</span>
        Why does the AI miscount the letters in a word?
      </p>
    </div>
  );
}

export function NoteCard({ className = "" }: { className?: string }) {
  const bars = Array.from({ length: 20 }, (_, i) => 0.95 ** (i + 1));
  return (
    <div className={`w-[268px] rounded-lg bg-paper p-5 text-paper-ink shadow-float ring-1 ring-black/5 ${className}`}>
      <p className="font-mono text-[9.5px] uppercase tracking-label text-paper-ink/55">reading note · 02.02</p>
      <p className="mt-2 text-[19px] font-[620] leading-[1.1] tracking-tight">Why AI agents fall apart at step 14</p>
      <div className="mt-4 flex h-14 items-end gap-[3px]" aria-hidden="true">
        {bars.map((b, i) => (
          <i key={i} className={`flex-1 rounded-t-[2px] ${b < 0.5 ? "bg-red" : "bg-paper-ink/80"}`} style={{ height: `${b * 100}%` }} />
        ))}
      </div>
      <p className="mt-3 border-t border-black/10 pt-2.5 font-mono text-[11px] text-paper-ink/70">
        0.95<sup>20</sup> = <b className="font-semibold text-[#c0291d]">36%</b> clean runs
      </p>
    </div>
  );
}

export function Checkpoint({ className = "" }: { className?: string }) {
  return (
    <div className={`inline-flex items-center gap-3 rounded-[14px] bg-night px-3.5 py-2.5 text-chalk shadow-float ring-1 ring-white/10 ${className}`}>
      <span className="rounded-md bg-white/10 px-2 py-1 font-mono text-[10px] uppercase tracking-label text-chalk/80">lesson 01.01</span>
      <span className="flex gap-1 text-chalk" aria-hidden="true">
        <Tile state="done" className="w-2.5" />
        <Tile state="done" className="w-2.5" />
        <Tile state="done" className="w-2.5" />
        <Tile state="here" className="w-2.5" />
        <Tile state="open" className="w-2.5" />
      </span>
      <span className="font-mono text-[15px] font-medium tabular-nums">7 / 9 min</span>
    </div>
  );
}

const URL_PARTS = [
  ["https://", "scheme", "text-[#2a4bdb]"],
  ["example.com", "host", "font-semibold"],
  ["/learn/web", "path", "text-[#157347]"],
  ["?q=dns", "query", "text-[#c0291d]"],
] as const;

export function UrlCard({ className = "" }: { className?: string }) {
  return (
    <div className={`w-[318px] rounded-lg bg-paper p-5 text-paper-ink shadow-float ring-1 ring-black/5 ${className}`}>
      <p className="font-mono text-[9.5px] uppercase tracking-label text-paper-ink/55">lab · url anatomy</p>
      <div className="mt-4 flex font-mono text-[12.5px]">
        {URL_PARTS.map(([t, l, c]) => (
          <span key={l} className="flex flex-col">
            <span className={c}>{t}</span>
            <span className="mx-[3px] mt-1.5 h-1.5 rounded-b-[3px] border-x border-b border-paper-ink/30" />
            <span className="mt-1 text-center text-[9.5px] uppercase tracking-label text-paper-ink/55">{l}</span>
          </span>
        ))}
      </div>
    </div>
  );
}

export function HttpCard({ className = "" }: { className?: string }) {
  return (
    <div className={`w-[290px] rounded-lg bg-night p-5 font-mono text-[11.5px] leading-[1.7] text-chalk/80 shadow-float ring-1 ring-white/10 ${className}`}>
      <p className="mb-2 flex items-center gap-1.5" aria-hidden="true">
        <i className="size-2 rounded-full bg-white/15" />
        <i className="size-2 rounded-full bg-white/15" />
        <i className="size-2 rounded-full bg-white/15" />
      </p>
      <p>
        <span className="text-chalk/40">→</span> <b className="font-semibold text-chalk">GET</b> /learn HTTP/2
      </p>
      <p className="pl-4 text-chalk/50">host: example.com</p>
      <p className="mt-1">
        <span className="text-chalk/40">←</span> <b className="font-semibold text-[#5ad08f]">200 OK</b> <span className="text-chalk/40">· 38 ms</span>
      </p>
      <p className="pl-4 text-chalk/50">content-type: text/html</p>
    </div>
  );
}

export function QuizChip({ className = "" }: { className?: string }) {
  return (
    <div className={`w-[236px] rounded-lg bg-paper p-4 text-paper-ink shadow-float ring-1 ring-black/5 ${className}`}>
      <p className="font-mono text-[9.5px] uppercase tracking-label text-paper-ink/55">check yourself</p>
      <p className="mt-2 text-[13.5px] font-semibold leading-snug">Model A scores 2 points higher on 200 questions. Is it better?</p>
      <p className="mt-3 flex items-center gap-2 rounded-md bg-[#e6f2eb] px-2.5 py-1.5 text-[12.5px] text-[#157347]">
        <span className="grid size-4 place-items-center rounded-[4px] bg-[#157347] text-[10px] text-white">✓</span> Can&apos;t tell. It&apos;s noise.
      </p>
    </div>
  );
}
