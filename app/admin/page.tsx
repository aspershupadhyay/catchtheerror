import type { Metadata } from "next";
import Link from "next/link";
import { Icon } from "@/components/Icon";
import { TONES } from "@/components/Tiles";
import type { Tone } from "@/lib/courses";
import { studio } from "@/lib/studio";

// The studio: the whole library's state on one screen, for the people who write it. Built at build time from the
// content files, so it's always exactly what's live. Read-only for now; editing, sign-in and drafts are planned in
// docs/admin.md. Kept out of search and the sitemap.

export const metadata: Metadata = {
  title: "Studio",
  description: "The state of the library: what's live, what's planned and what needs attention. Read-only.",
  robots: { index: false, follow: false },
  alternates: { canonical: "/admin" },
};

const fmt = new Intl.NumberFormat("en");

const ROADMAP = [
  ["Sign-in", "Cloudflare Access in front of /admin: only named people get in, with their Google or GitHub account."],
  ["Drafts", "Write and edit lessons in the browser. Every save is a commit on a draft branch, never straight to the live site."],
  ["Review", "Each draft opens a pull request with a preview link. The checks on this page and the test suite run on it."],
  ["Publish", "Merging publishes. Every change is in git, so anything can be undone and every fix is on the record."],
] as const;

export default function Studio() {
  const { lessons, planned, next, totals } = studio();
  const stats = [
    ["lessons live", totals.lessons],
    ["planned", totals.planned],
    ["words published", totals.words],
    ["sources cited", totals.sources],
    ["labs", totals.labs],
    ["glossary terms", totals.terms],
  ] as const;

  return (
    <div className="min-h-[calc(100svh-var(--spacing-header))] bg-night pb-section text-chalk">
      <div className="wrap pt-10">
        {/* the studio's own top bar */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-6">
          <div className="flex items-center gap-3">
            <span className="grid size-10 place-items-center rounded-[11px] bg-white/[0.06] ring-1 ring-white/10">
              <i className="size-3.5 rotate-[14deg] rounded-[3px] bg-red" />
            </span>
            <div>
              <h1 className="text-[22px] font-semibold leading-none tracking-tight">Studio</h1>
              <p className="mt-1 font-mono text-[11px] text-chalk/45">
                build {process.env.BUILD_COMMIT} · {process.env.BUILD_DATE}
              </p>
            </div>
          </div>
          <span className="inline-flex items-center gap-2 rounded-full bg-white/[0.06] px-3 py-1.5 font-mono text-[11px] uppercase tracking-label text-chalk/70 ring-1 ring-white/10">
            <i className="size-1.5 rounded-full bg-[#5ad08f]" /> read-only · editing is planned
          </span>
        </div>

        {/* the numbers */}
        <dl className="mt-8 grid grid-cols-2 gap-px overflow-hidden rounded-xl bg-white/10 ring-1 ring-white/10 sm:grid-cols-3 lg:grid-cols-6">
          {stats.map(([label, n]) => (
            <div key={label} className="bg-night-2 p-5">
              <dt className="font-mono text-[10.5px] uppercase tracking-label text-chalk/50">{label}</dt>
              <dd className="mt-3 font-mono text-[34px] font-medium leading-none tabular-nums tracking-tight">{fmt.format(n)}</dd>
            </div>
          ))}
        </dl>

        <div className="mt-10 grid gap-10 xl:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
          {/* health: every live lesson against the house rules */}
          <section aria-labelledby="health-h">
            <div className="flex items-baseline justify-between gap-4">
              <h2 id="health-h" className="text-[17px] font-semibold tracking-snug">
                Lesson health
              </h2>
              <p className="font-mono text-[11px] text-chalk/50">
                {totals.passing} of {totals.lessons} pass every check
              </p>
            </div>
            <div className="mt-4 overflow-x-auto rounded-xl ring-1 ring-white/10">
              <table className="w-full min-w-[760px] text-left text-[13.5px]">
                <thead className="bg-white/[0.03] font-mono text-[10.5px] uppercase tracking-label text-chalk/45">
                  <tr>
                    <th className="px-4 py-3 font-normal">lesson</th>
                    <th className="px-3 py-3 text-right font-normal">words</th>
                    <th className="px-3 py-3 text-right font-normal">min</th>
                    <th className="px-3 py-3 text-right font-normal">sources</th>
                    <th className="px-3 py-3 font-normal">checks</th>
                    <th className="px-4 py-3 font-normal">updated</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.07]">
                  {lessons.map((l) => (
                    <tr key={l.slug} className="hover:bg-white/[0.025]">
                      <td className="px-4 py-3">
                        <Link href={l.href} className="flex items-center gap-3 no-underline">
                          <i className="size-3 flex-none rounded-[3px]" style={{ background: TONES[l.tone as Tone] }} />
                          <span className="whitespace-nowrap font-mono text-[11px] text-chalk/45">
                            {l.course} {l.code}
                          </span>
                          <span className="truncate text-chalk hover:underline">{l.title}</span>
                        </Link>
                      </td>
                      <td className="px-3 py-3 text-right font-mono tabular-nums text-chalk/75">{fmt.format(l.words)}</td>
                      <td className="px-3 py-3 text-right font-mono tabular-nums text-chalk/75">{l.minutes}</td>
                      <td className="px-3 py-3 text-right font-mono tabular-nums text-chalk/75">{l.sources}</td>
                      <td className="px-3 py-3">
                        <span className="flex gap-1">
                          {l.checks.map((c) => (
                            <i
                              key={c.label}
                              title={`${c.ok ? "✓" : "✕"} ${c.label}`}
                              aria-label={`${c.ok ? "passes" : "fails"}: ${c.label}`}
                              className={`size-3 rounded-[3px] ${c.ok ? "bg-[#5ad08f]" : "rotate-[14deg] bg-red"}`}
                            />
                          ))}
                        </span>
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 font-mono text-[12px] text-chalk/50">{l.updated}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="mt-3 text-[12.5px] text-chalk/45">
              Checks: description fits search results · two or more sources · a check question · something to touch (a lab, a diagram or a command to run) · stated time matches
              the text · its own cover. Hover a square for its name.
            </p>
          </section>

          {/* the pipeline */}
          <section aria-labelledby="next-h">
            <h2 id="next-h" className="text-[17px] font-semibold tracking-snug">
              Write next
            </h2>
            <ol className="mt-4 flex flex-col gap-2">
              {next.map((p, i) => (
                <li key={`${p.course.slug}-${p.code}`} className="rounded-xl bg-night-2 p-4 ring-1 ring-white/10">
                  <p className="flex items-center gap-2 font-mono text-[10.5px] uppercase tracking-label text-chalk/50">
                    <i className="size-2.5 rounded-[2px]" style={{ background: TONES[p.course.tone] }} />
                    {i + 1} · {p.course.short} {p.code} · {p.module}
                  </p>
                  <p className="mt-2 font-medium leading-snug">{p.title}</p>
                  <p className="mt-1 text-[13px] text-chalk/60">{p.question}</p>
                </li>
              ))}
            </ol>
            <p className="mt-3 text-[12.5px] text-chalk/45">
              The first planned lesson in each course, open courses first. {planned.length} planned in all; the full routes are on each
              course page.
            </p>
          </section>
        </div>

        {/* what comes next for the studio itself */}
        <section className="mt-14" aria-labelledby="road-h">
          <h2 id="road-h" className="text-[17px] font-semibold tracking-snug">
            Editing, as planned
          </h2>
          <ol className="mt-4 grid gap-3 md:grid-cols-2 xl:grid-cols-4">
            {ROADMAP.map(([title, text], i) => (
              <li key={title} className="rounded-xl border border-dashed border-white/15 p-5">
                <span className="font-mono text-[11px] text-chalk/45">0{i + 1}</span>
                <p className="mt-6 text-[16px] font-semibold">{title}</p>
                <p className="mt-1.5 text-[13.5px] leading-snug text-chalk/60">{text}</p>
              </li>
            ))}
          </ol>
          <p className="mt-4 inline-flex items-center gap-2 text-[13px] text-chalk/55">
            <Icon name="book" size={15} /> The full plan is in docs/admin.md in the repository.
          </p>
        </section>
      </div>
    </div>
  );
}
