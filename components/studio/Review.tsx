"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ago, api, can, useApi, type DraftCheck } from "./client";
import { useProblem } from "./Auth";
import { PageHead, useStudio } from "./Shell";
import { useConfirm } from "./Confirm";
import { Button, Leader, Marker, Notice, Quiet, Spinner } from "./ui";

// Drafts waiting to go live. Each is a pull request: the site's full build and tests run on it, and it can be
// published (merged) only once they pass. Live about five minutes after publishing, once the deploy finishes.

const CHECK: Record<DraftCheck["checks"], [string, string]> = {
  passed: ["Checks passed", "text-green"],
  running: ["Checks running", "text-ink-2"],
  none: ["Checks starting", "text-ink-2"],
  failed: ["Checks failed", "text-pen"],
  unknown: ["Checks unknown", "text-muted"],
};

export default function Review() {
  const { user, refresh, github } = useStudio();
  const { data, error, loading, reload } = useApi<{ drafts: DraftCheck[] }>(github ? "drafts" : null);
  const [done, setDone] = useState<string | null>(null);
  const [busy, setBusy] = useState<number | null>(null);
  const { fail, clear, show } = useProblem();
  const { confirm, dialog } = useConfirm();
  const waiting = data?.drafts.some((d) => d.checks === "running" || d.checks === "none");

  // while checks run, look again every 20 seconds
  useEffect(() => {
    if (!waiting) return;
    const t = setInterval(() => void reload(), 20_000);
    return () => clearInterval(t);
  }, [waiting, reload]);

  const act = async (d: DraftCheck, what: "publish" | "discard") => {
    const name = d.title.replace(/^Studio: /, "");
    const ok =
      what === "discard"
        ? await confirm({ title: `Discard “${name}”?`, body: "Its changes are thrown away. This can’t be undone.", confirm: "Discard", danger: true })
        : await confirm({ title: `Publish “${name}”?`, body: "It goes live on catchtheerror.com about five minutes from now.", confirm: "Publish" });
    if (!ok) return;
    setBusy(d.number);
    clear();
    try {
      const r = await api<{ note?: string }>(`drafts/${what}`, { n: d.number });
      setDone(what === "publish" ? `Published “${d.title}”. ${r.note ?? ""}` : `Discarded “${d.title}”.`);
      await Promise.all([reload(), refresh()]);
    } catch (e) {
      fail(e);
    }
    setBusy(null);
  };

  return (
    <>
      {dialog}
      <PageHead title="Review" lede="Every change waits here as a draft. The site's full build and tests run on each one; publish it once they pass." />
      <div className="mx-auto mt-12 max-w-[820px] border-t border-line pt-9">
        {done ? (
          <div className="mb-6">
            <Notice kind="ok">{done}</Notice>
          </div>
        ) : null}
        {show}
        {!github ? (
          <Quiet>GitHub isn’t connected yet, so there are no drafts. An owner connects it once (Site → Setting up).</Quiet>
        ) : loading && !data ? (
          <Spinner />
        ) : error ? (
          <Notice>{error.message}</Notice>
        ) : !data?.drafts.length ? (
          <Quiet>Nothing waiting. Drafts appear here when someone (or Claude) saves a change.</Quiet>
        ) : (
          <ol className="space-y-5">
            {data.drafts.map((d) => {
              const [label, tone] = CHECK[d.checks];
              return (
                <li key={d.number} className="rounded-md bg-sheet p-5 shadow-[inset_0_0_0_1px_var(--color-line)]">
                  <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                    <Marker mark={d.checks === "failed" ? "flag" : d.checks === "passed" ? "live" : "review"} />
                    <h2 className="text-lg font-medium leading-snug">{d.title.replace(/^Studio: /, "")}</h2>
                    <span className="flex-1" />
                    <span className={`label ${tone}`}>
                      {d.checks === "running" || d.checks === "none" ? <span className="mr-1.5 inline-block size-1.5 animate-pulse rounded-full bg-current align-middle" /> : null}
                      {label}
                    </span>
                  </div>
                  <dl className="mt-3 grid gap-1.5 font-mono text-2xs uppercase tracking-label">
                    <Leader k="Draft" v={`#${d.number} · ${ago(d.updated)}`} />
                    <Leader k="Changes" v={<span className="normal-case tracking-normal">{d.files.map((f) => f.replace(/^content\//, "")).join(", ") || "–"}</span>} />
                  </dl>
                  <div className="mt-4 flex flex-wrap gap-2">
                    {can(user, "editor") ? (
                      <>
                        <Button size="sm" onClick={() => act(d, "publish")} busy={busy === d.number} disabled={d.checks !== "passed"} title={d.checks === "passed" ? undefined : "Publishing opens once the checks pass"}>
                          Publish
                        </Button>
                        <Button kind="line" size="sm" onClick={() => act(d, "discard")} disabled={busy === d.number}>
                          Discard
                        </Button>
                      </>
                    ) : (
                      <span className="text-sm text-muted">An editor or owner publishes.</span>
                    )}
                    <a href={d.url} target="_blank" rel="noopener noreferrer" className="btn btn-sm text-ink-2 hover:bg-sheet-2">
                      Open on GitHub ↗
                    </a>
                  </div>
                </li>
              );
            })}
          </ol>
        )}
        {github ? (
          <p className="mt-8 text-center text-sm text-muted">
            {waiting ? "Checks take about four minutes. This page looks again every 20 seconds." : "Published changes are live about five minutes later."}{" "}
            <Link href="/admin/activity" className="link">
              Activity
            </Link>
          </p>
        ) : null}
      </div>
    </>
  );
}
