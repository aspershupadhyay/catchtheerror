"use client";

import Link from "next/link";
import qrcode from "qrcode-generator";
import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import { Mark } from "@/components/Logo";
import { api, ApiError, type User } from "./client";
import { Button, CodeInput, Notice, Spinner } from "./ui";

// The sign-in screens share one frame: a single sheet of paper on the desk, the mark above it, and a step counter in
// the machine's voice. Quiet, centred, nothing to distract from the one thing being asked.

export function AuthFrame({ step, title, lede, children, foot }: { step?: string; title: string; lede?: ReactNode; children: ReactNode; foot?: ReactNode }) {
  return (
    <div className="grid min-h-svh grid-rows-[1fr_auto] bg-desk">
      <div className="grid place-items-center px-gutter py-14">
        <div className="w-full max-w-[420px]">
          <Link href="/" className="group mx-auto mb-8 flex w-fit items-center gap-2.5 text-ink no-underline">
            <Mark className="h-8 w-auto" />
            <span className="sr-only">catch the error</span>
            <span className="label">Studio</span>
          </Link>
          <div className="rounded-lg bg-sheet p-6 shadow-[0_0_0_1px_var(--color-line),0_30px_60px_-36px_rgb(48_36_22/0.45)] sm:p-8">
            {step ? <p className="label">{step}</p> : null}
            <h1 className="head mt-2 text-h2">{title}</h1>
            {lede ? <p className="mt-2 text-sm leading-relaxed text-ink-2">{lede}</p> : null}
            <div className="mt-6">{children}</div>
          </div>
          {foot ? <div className="mt-5 text-center text-sm text-muted">{foot}</div> : null}
        </div>
      </div>
      <p className="label pb-6 text-center">Two-factor sign-in · every change is a reviewed draft</p>
    </div>
  );
}

/** Problems from the API, shown under a form. */
export function useProblem() {
  const [err, setErr] = useState<{ msg: string; problems?: string[] } | null>(null);
  const fail = useCallback((e: unknown) => setErr({ msg: e instanceof ApiError ? e.message : "Something went wrong. Try again.", problems: e instanceof ApiError ? e.problems : undefined }), []);
  const show = err ? <Notice problems={err.problems}>{err.msg}</Notice> : null;
  return { fail, clear: () => setErr(null), show };
}

// ------------------------------------------------------------------------------------------------ two-factor setup
/** Draws an otpauth:// address as a QR code, module by module, in ink on paper. */
function Qr({ text }: { text: string }) {
  const { n, path } = useMemo(() => {
    const q = qrcode(0, "M");
    q.addData(text);
    q.make();
    const n = q.getModuleCount();
    let d = "";
    for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (q.isDark(r, c)) d += `M${c} ${r}h1v1h-1z`;
    return { n, path: d };
  }, [text]);
  return (
    <svg viewBox={`-2 -2 ${n + 4} ${n + 4}`} className="size-44 rounded-sm bg-paper p-1 text-paper-ink" role="img" aria-label="QR code for your authenticator app" shapeRendering="crispEdges">
      <path d={path} fill="currentColor" />
    </svg>
  );
}

export function Enroll({ ticket, onDone }: { ticket: string; onDone: (r: { user: User; recovery: string[] }) => void }) {
  const [setup, setSetup] = useState<{ secret: string; uri: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const { fail, clear, show } = useProblem();
  useEffect(() => {
    api<{ secret: string; uri: string }>("auth/enroll/start", { ticket }).then(setSetup, fail);
  }, [ticket, fail]);
  const finish = useCallback(
    async (code: string) => {
      setBusy(true);
      clear();
      try {
        onDone(await api<{ user: User; recovery: string[] }>("auth/enroll/finish", { ticket, code }));
      } catch (e) {
        fail(e);
        setBusy(false);
      }
    },
    [ticket, onDone, fail, clear],
  );
  if (!setup) return show ?? <Spinner />;
  return (
    <div className="space-y-5">
      <ol className="space-y-4 text-sm text-ink-2">
        <li className="flex gap-3">
          <span className="label mt-0.5 text-ink">1</span>
          <span>Open an authenticator app (1Password, Google Authenticator, Authy, your phone’s passwords app) and scan this.</span>
        </li>
      </ol>
      <div className="flex flex-col items-center gap-3">
        <Qr text={setup.uri} />
        <details className="w-full text-center">
          <summary className="label cursor-pointer">Can’t scan? Type the key</summary>
          <p className="mt-2 select-all break-all rounded-sm bg-sheet-2 px-3 py-2 font-mono text-code tracking-[0.12em]">{setup.secret.match(/.{1,4}/g)?.join(" ")}</p>
        </details>
      </div>
      <div className="flex gap-3 text-sm text-ink-2">
        <span className="label mt-0.5 text-ink">2</span>
        <span>Type the six-digit code it shows.</span>
      </div>
      <CodeInput onComplete={finish} disabled={busy} />
      {show}
    </div>
  );
}

/** Shown once, right after two-factor is set up or new codes are made. */
export function RecoveryCodes({ codes, onDone, done = "Continue to the studio" }: { codes: string[]; onDone: () => void; done?: string }) {
  const [saved, setSaved] = useState(false);
  const [copied, setCopied] = useState(false);
  const text = `catch the error studio: recovery codes\nEach works once, if you lose your authenticator.\n\n${codes.join("\n")}\n`;
  const copy = async () => {
    await navigator.clipboard.writeText(text).catch(() => null);
    setCopied(true);
  };
  const download = () => {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([text], { type: "text/plain" }));
    a.download = "catchtheerror-recovery-codes.txt";
    a.click();
    URL.revokeObjectURL(a.href);
  };
  return (
    <div className="space-y-5">
      <ol className="grid grid-cols-2 gap-x-6 gap-y-1.5 rounded-sm bg-sheet-2 px-4 py-4 font-mono text-code tabular-nums">
        {codes.map((c, i) => (
          <li key={c} className="flex gap-2">
            <span className="text-faint">{String(i + 1).padStart(2, "0")}</span>
            {c}
          </li>
        ))}
      </ol>
      <div className="flex gap-2">
        <Button kind="line" size="sm" onClick={copy}>
          {copied ? "Copied" : "Copy"}
        </Button>
        <Button kind="line" size="sm" onClick={download}>
          Download
        </Button>
      </div>
      <label className="flex items-start gap-3 text-sm text-ink-2">
        <input type="checkbox" checked={saved} onChange={(e) => setSaved(e.target.checked)} className="mt-0.5 size-4 accent-ink" />
        I’ve saved these somewhere safe. They won’t be shown again.
      </label>
      <Button className="w-full" disabled={!saved} onClick={onDone}>
        {done}
      </Button>
    </div>
  );
}

// ------------------------------------------------------------------------------------------------ password rules
export function PasswordHint({ value }: { value: string }) {
  const n = value.length;
  const strong = n >= 16;
  return (
    <span className="flex items-center gap-2">
      <span aria-hidden="true" className="flex gap-1">
        {[12, 14, 16].map((t) => (
          <i key={t} className={`h-1 w-6 rounded-full ${n >= t ? (strong ? "bg-green" : "bg-ink") : "bg-line-2"}`} />
        ))}
      </span>
      {n < 12 ? `At least 12 characters (${n})` : strong ? "Strong" : "Good. Longer is stronger."}
    </span>
  );
}
