"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { api, safeNext, useLocation, type User } from "./client";
import { AuthFrame, Enroll, PasswordHint, RecoveryCodes, useProblem } from "./Auth";
import { Button, CodeInput, Field, Input, Notice, Spinner } from "./ui";

// Signing in: email and password, then a code from the authenticator app (or a recovery code). The first time, the
// studio sets up two-factor before anything else. While the studio has no owner yet, the same page sets one up with
// the one-time setup code.

type Step = { kind: "password" } | { kind: "setup" } | { kind: "totp"; ticket: string } | { kind: "enroll"; ticket: string } | { kind: "codes"; codes: string[] };

export default function SignIn() {
  const loc = useLocation();
  const [step, setStep] = useState<Step | null>(null);
  const next = safeNext(loc?.query.get("next") ?? null);
  const go = useCallback(() => window.location.replace(next), [next]);

  useEffect(() => {
    if (!loc) return;
    api<{ setup: boolean; user: User | null }>("state")
      .then((s) => (s.user ? go() : setStep({ kind: s.setup ? "setup" : "password" })))
      .catch(() => setStep({ kind: "password" }));
  }, [loc, go]);

  if (!step) return <Spinner />;
  if (step.kind === "setup") return <Setup onTicket={(ticket) => setStep({ kind: "enroll", ticket })} />;
  if (step.kind === "enroll")
    return (
      <AuthFrame step="Step 2 of 3 · Two-factor" title="Protect your account" lede="Every account in the studio uses a second step. It takes a minute, once.">
        <Enroll ticket={step.ticket} onDone={(r) => setStep({ kind: "codes", codes: r.recovery })} />
      </AuthFrame>
    );
  if (step.kind === "codes")
    return (
      <AuthFrame step="Step 3 of 3 · Recovery codes" title="Keep these somewhere safe" lede="If you lose your phone, each of these signs you in once. Store them in a password manager.">
        <RecoveryCodes codes={step.codes} onDone={go} />
      </AuthFrame>
    );
  if (step.kind === "totp") return <Totp ticket={step.ticket} onDone={go} onRestart={() => setStep({ kind: "password" })} />;
  return <Password onStep={(s) => setStep(s)} />;
}

function Password({ onStep }: { onStep: (s: Step) => void }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const { fail, clear, show } = useProblem();
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    clear();
    try {
      const r = await api<{ step: "totp" | "enroll"; ticket: string }>("auth/login", { email, password });
      onStep({ kind: r.step, ticket: r.ticket });
    } catch (err) {
      fail(err);
      setBusy(false);
    }
  };
  return (
    <AuthFrame step="Sign in" title="Welcome back" foot={<>No account? The studio is invite-only: ask an owner.</>}>
      <form onSubmit={submit} className="space-y-4" noValidate>
        <Field label="Email">{(id) => <Input id={id} type="email" autoComplete="username" required value={email} onChange={(e) => setEmail(e.target.value)} autoFocus />}</Field>
        <Field label="Password" hint={<Link href="/admin/forgot" className="link">Forgot your password?</Link>}>
          {(id, d) => <Input id={id} type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} aria-describedby={d} />}
        </Field>
        {show}
        <Button type="submit" className="w-full" busy={busy} disabled={!email || !password}>
          Continue
        </Button>
      </form>
    </AuthFrame>
  );
}

function Totp({ ticket, onDone, onRestart }: { ticket: string; onDone: () => void; onRestart: () => void }) {
  const [recovery, setRecovery] = useState(false);
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [left, setLeft] = useState<number | null>(null);
  const { fail, clear, show } = useProblem();
  const verify = useCallback(
    async (body: { code?: string; recovery?: string }) => {
      setBusy(true);
      clear();
      try {
        const r = await api<{ recoveryLeft: number }>("auth/verify", { ticket, ...body });
        if (body.recovery) setLeft(r.recoveryLeft);
        else onDone();
      } catch (e) {
        fail(e);
        setBusy(false);
      }
    },
    [ticket, onDone, fail, clear],
  );
  if (left !== null)
    return (
      <AuthFrame step="Signed in" title="You used a recovery code" lede={`${left} left. If you've lost your authenticator, make new codes and set it up again from Account.`}>
        <Button className="w-full" onClick={onDone}>
          Continue
        </Button>
      </AuthFrame>
    );
  return (
    <AuthFrame
      step="Sign in · Step 2 of 2"
      title={recovery ? "Use a recovery code" : "Enter your code"}
      lede={recovery ? "One of the ten codes you saved when you set up two-factor. Each works once." : "From the authenticator app on your phone."}
      foot={
        <span className="flex justify-center gap-4">
          <button type="button" className="link" onClick={() => (setRecovery((r) => !r), clear())}>
            {recovery ? "Use the app instead" : "Use a recovery code"}
          </button>
          <button type="button" className="link" onClick={onRestart}>
            Start again
          </button>
        </span>
      }
    >
      {recovery ? (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void verify({ recovery: code });
          }}
          className="space-y-4"
        >
          <Field label="Recovery code">{(id) => <Input id={id} value={code} onChange={(e) => setCode(e.target.value)} autoComplete="off" spellCheck={false} placeholder="xxxxx-xxxxx" className="font-mono" autoFocus />}</Field>
          {show}
          <Button type="submit" className="w-full" busy={busy} disabled={code.length < 10}>
            Sign in
          </Button>
        </form>
      ) : (
        <div className="space-y-4">
          <CodeInput onComplete={(c) => void verify({ code: c })} disabled={busy} />
          {show}
        </div>
      )}
    </AuthFrame>
  );
}

function Setup({ onTicket }: { onTicket: (t: string) => void }) {
  const [f, setF] = useState({ code: "", name: "", email: "", password: "" });
  const [busy, setBusy] = useState(false);
  const { fail, clear, show } = useProblem();
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement>) => setF({ ...f, [k]: e.target.value });
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    clear();
    try {
      onTicket((await api<{ ticket: string }>("auth/setup", f)).ticket);
    } catch (err) {
      fail(err);
      setBusy(false);
    }
  };
  return (
    <AuthFrame step="Step 1 of 3 · Set up the studio" title="Create the first owner" lede="This works once. Use the setup code you were given; after this, people join by invite.">
      <form onSubmit={submit} className="space-y-4" noValidate>
        <Field label="Setup code">{(id) => <Input id={id} value={f.code} onChange={set("code")} autoComplete="off" spellCheck={false} className="font-mono uppercase" autoFocus />}</Field>
        <Field label="Your name">{(id) => <Input id={id} value={f.name} onChange={set("name")} autoComplete="name" />}</Field>
        <Field label="Email">{(id) => <Input id={id} type="email" value={f.email} onChange={set("email")} autoComplete="username" />}</Field>
        <Field label="Password" hint={<PasswordHint value={f.password} />}>
          {(id, d) => <Input id={id} type="password" value={f.password} onChange={set("password")} autoComplete="new-password" aria-describedby={d} />}
        </Field>
        {show}
        <Button type="submit" className="w-full" busy={busy} disabled={!f.code || !f.name || !f.email || f.password.length < 12}>
          Create owner
        </Button>
      </form>
    </AuthFrame>
  );
}

// ------------------------------------------------------------------------------------------------ forgot and reset
export function Forgot() {
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState<{ dev?: string } | null>(null);
  const { fail, clear, show } = useProblem();
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    clear();
    try {
      setSent(await api<{ dev?: string }>("auth/forgot", { email }));
    } catch (err) {
      fail(err);
    }
    setBusy(false);
  };
  if (sent)
    return (
      <AuthFrame step="Check your email" title="If that account exists, a link is on its way" lede="It works once and lasts 30 minutes. Using it signs you out everywhere else." foot={<Link href="/admin/sign-in" className="link">Back to sign in</Link>}>
        {sent.dev ? (
          <Notice kind="note">
            Development mode, so no email was sent:{" "}
            <a className="link break-all" href={sent.dev}>
              open the reset link
            </a>
          </Notice>
        ) : (
          <p className="text-sm text-ink-2">Nothing after a few minutes? Check spam, then try again.</p>
        )}
      </AuthFrame>
    );
  return (
    <AuthFrame step="Reset your password" title="Forgot your password?" lede="We’ll email you a link to choose a new one. You’ll still need your authenticator to sign in." foot={<Link href="/admin/sign-in" className="link">Back to sign in</Link>}>
      <form onSubmit={submit} className="space-y-4">
        <Field label="Email">{(id) => <Input id={id} type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="username" autoFocus />}</Field>
        {show}
        <Button type="submit" className="w-full" busy={busy} disabled={!email}>
          Send the link
        </Button>
      </form>
    </AuthFrame>
  );
}

export function Reset() {
  const loc = useLocation();
  const [password, setPassword] = useState("");
  const [again, setAgain] = useState("");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const { fail, clear, show } = useProblem();
  const token = loc?.hash ?? "";
  useEffect(() => {
    // keep the token out of the address bar (and history) once it's been read
    if (token) history.replaceState(null, "", window.location.pathname);
  }, [token]);
  const [kept] = useState(() => ({ t: "" }));
  if (token) kept.t = token;
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    clear();
    try {
      await api("auth/reset", { token: kept.t, password });
      setDone(true);
    } catch (err) {
      fail(err);
      setBusy(false);
    }
  };
  if (!loc) return <Spinner />;
  if (done)
    return (
      <AuthFrame step="Done" title="Your password is changed" lede="Every device was signed out. Sign in with the new one and your authenticator code.">
        <Link href="/admin/sign-in" className="btn btn-ink w-full">
          Sign in
        </Link>
      </AuthFrame>
    );
  if (!kept.t)
    return (
      <AuthFrame step="Reset your password" title="This link is incomplete" lede="Open the link from the email again, or ask for a new one.">
        <Link href="/admin/forgot" className="btn btn-ink w-full">
          Ask for a new link
        </Link>
      </AuthFrame>
    );
  return (
    <AuthFrame step="Reset your password" title="Choose a new password">
      <form onSubmit={submit} className="space-y-4">
        <Field label="New password" hint={<PasswordHint value={password} />}>
          {(id, d) => <Input id={id} type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="new-password" aria-describedby={d} autoFocus />}
        </Field>
        <Field label="Again" error={again && again !== password ? "The two don’t match yet." : null}>
          {(id, d) => <Input id={id} type="password" value={again} onChange={(e) => setAgain(e.target.value)} autoComplete="new-password" aria-describedby={d} />}
        </Field>
        {show}
        <Button type="submit" className="w-full" busy={busy} disabled={password.length < 12 || password !== again}>
          Change password
        </Button>
      </form>
    </AuthFrame>
  );
}

// ------------------------------------------------------------------------------------------------ invites
export function Invite() {
  const loc = useLocation();
  const [kept] = useState(() => ({ t: "" }));
  const [invite, setInvite] = useState<{ email: string; role: string } | null>(null);
  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [step, setStep] = useState<{ kind: "form" } | { kind: "enroll"; ticket: string } | { kind: "codes"; codes: string[] }>({ kind: "form" });
  const { fail, clear, show } = useProblem();
  useEffect(() => {
    if (!loc) return;
    if (loc.hash) {
      kept.t = loc.hash;
      history.replaceState(null, "", window.location.pathname);
    }
    if (kept.t) api<{ email: string; role: string }>("auth/invite/peek", { token: kept.t }).then(setInvite, fail);
  }, [loc, kept, fail]);
  if (!loc) return <Spinner />;
  if (step.kind === "enroll")
    return (
      <AuthFrame step="Step 2 of 3 · Two-factor" title="Protect your account" lede="Every account in the studio uses a second step.">
        <Enroll ticket={step.ticket} onDone={(r) => setStep({ kind: "codes", codes: r.recovery })} />
      </AuthFrame>
    );
  if (step.kind === "codes")
    return (
      <AuthFrame step="Step 3 of 3 · Recovery codes" title="Keep these somewhere safe">
        <RecoveryCodes codes={step.codes} onDone={() => window.location.replace("/admin")} />
      </AuthFrame>
    );
  if (!kept.t || (!invite && show))
    return (
      <AuthFrame step="Invite" title="This invite can’t be used" lede="It may have expired (invites last 7 days) or been used already. Ask whoever invited you for a new one.">
        {show}
      </AuthFrame>
    );
  if (!invite) return <Spinner />;
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    clear();
    try {
      setStep({ kind: "enroll", ticket: (await api<{ ticket: string }>("auth/invite/accept", { token: kept.t, name, password })).ticket });
    } catch (err) {
      fail(err);
      setBusy(false);
    }
  };
  return (
    <AuthFrame step="Step 1 of 3 · Join the studio" title="You’re invited" lede={<>As {invite.role === "editor" ? "an" : "a"} <b className="font-medium text-ink">{invite.role}</b>, with {invite.email}.</>}>
      <form onSubmit={submit} className="space-y-4">
        <Field label="Your name">{(id) => <Input id={id} value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" autoFocus />}</Field>
        <Field label="Password" hint={<PasswordHint value={password} />}>
          {(id, d) => <Input id={id} type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="new-password" aria-describedby={d} />}
        </Field>
        <input type="email" value={invite.email} autoComplete="username" readOnly hidden />
        {show}
        <Button type="submit" className="w-full" busy={busy} disabled={!name || password.length < 12}>
          Join
        </Button>
      </form>
    </AuthFrame>
  );
}
