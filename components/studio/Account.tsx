"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  ago,
  api,
  ROLE_NOTE,
  useApi,
  useLocation,
  type Role,
  type User,
} from "./client";
import { AuthFrame, PasswordHint, RecoveryCodes, useProblem } from "./Auth";
import { PageHead } from "./Shell";
import { Button, CodeInput, Field, Input, Leader, Notice, Spinner } from "./ui";

// Your account: your password, recovery codes and the devices signed in. Connecting Claude has its own screen
// (ConnectClaude, /admin/claude), and so does the consent step Claude's connection goes through (Connect).

type Me = {
  user: User;
  session: string;
  sessions: {
    id: string;
    created: number;
    seen: number;
    ip: string | null;
    agent: string | null;
  }[];
  recoveryLeft: number;
  connections: { id: string; client: string; created: number }[];
};

const device = (agent: string | null) => {
  const a = agent ?? "";
  const browser = /Edg\//.test(a)
    ? "Edge"
    : /Chrome\//.test(a)
      ? "Chrome"
      : /Firefox\//.test(a)
        ? "Firefox"
        : /Safari\//.test(a)
          ? "Safari"
          : "A browser";
  const os = /iPhone|iPad/.test(a)
    ? "iOS"
    : /Android/.test(a)
      ? "Android"
      : /Mac OS X/.test(a)
        ? "macOS"
        : /Windows/.test(a)
          ? "Windows"
          : /Linux/.test(a)
            ? "Linux"
            : "";
  return os ? `${browser} on ${os}` : browser;
};

export default function Account() {
  const { data: me, reload } = useApi<Me>("me");
  const loc = useLocation();
  const router = useRouter();
  // the old address for connecting Claude
  useEffect(() => {
    if (loc?.hash === "claude") router.replace("/admin/claude");
  }, [loc, router]);
  if (!me) return <Spinner />;
  return (
    <>
      <PageHead title="Account" lede={`${me.user.name} · ${me.user.email}`}>
        <p className="label mt-3">
          {me.user.role} · {ROLE_NOTE[me.user.role as Role]}
        </p>
      </PageHead>
      <div className="mx-auto mt-12 max-w-[640px] space-y-12 border-t border-line pt-9">
        <Password />
        <Recovery left={me.recoveryLeft} />
        <Sessions me={me} reload={reload} />
      </div>
    </>
  );
}

/** Connecting Claude: the address to add as a connector, the steps, and what's connected now. */
export function ConnectClaude() {
  const { data: me, reload } = useApi<Me>("me");
  const [origin, setOrigin] = useState("");
  useEffect(() => setOrigin(window.location.origin), []);
  if (!me) return <Spinner />;
  return (
    <>
      <PageHead
        title="Connect Claude"
        lede="Claude can do anything you can in the studio: plan and write lessons, create courses and set their covers, edit the site’s text, and publish, always as you and within your role."
      />
      <div className="mx-auto mt-12 max-w-[640px] border-t border-line pt-9">
        <Claude mcp={`${origin}/admin/mcp`} me={me} reload={reload} />
      </div>
    </>
  );
}

function Claude({
  mcp,
  me,
  reload,
}: {
  mcp: string;
  me: Me;
  reload: () => Promise<void>;
}) {
  const [copied, setCopied] = useState(false);
  const { fail, show } = useProblem();
  const revoke = async (id: string) => {
    try {
      await api("me/connections/revoke", { id });
      await reload();
    } catch (e) {
      fail(e);
    }
  };
  return (
    <section>
      <h2 className="label text-ink">The address</h2>
      <div className="mt-3 flex items-center gap-2 rounded-sm bg-sheet p-1.5 pl-3.5 shadow-[inset_0_0_0_1px_var(--color-line-2)]">
        <code className="min-w-0 flex-1 truncate font-mono text-code">
          {mcp}
        </code>
        <Button
          kind="line"
          size="sm"
          onClick={async () => {
            await navigator.clipboard.writeText(mcp).catch(() => null);
            setCopied(true);
          }}
        >
          {copied ? "Copied" : "Copy"}
        </Button>
      </div>
      <ol className="mt-5 space-y-3 text-sm text-ink-2">
        {[
          "In Claude, open Settings → Connectors → Add custom connector.",
          "Paste the address above and choose Connect.",
          "Sign in here if asked, then approve with a code from your authenticator.",
          "Ask Claude anything: “plan three lessons on DNS”, “make the Git course green”, “what’s waiting to publish?”",
        ].map((s, i) => (
          <li key={i} className="flex gap-3">
            <span className="label mt-px text-ink">{i + 1}</span>
            {s}
          </li>
        ))}
      </ol>
      <p className="mt-4 text-sm text-muted">
        Every change Claude makes is a draft with your name on it. It asks you
        before publishing, deleting or changing who has access.
      </p>
      <h3 className="label mt-8 text-ink">
        Connected · {me.connections.length}
      </h3>
      {me.connections.length ? (
        <ul className="mt-2 divide-y divide-line">
          {me.connections.map((c) => (
            <li key={c.id} className="flex items-center gap-3 py-2.5">
              <i
                className="size-[7px] rounded-[2px] bg-green"
                aria-hidden="true"
              />
              <span className="flex-1 text-ui">
                {c.client}{" "}
                <span className="text-sm text-muted">
                  · since {ago(c.created * 1000)}
                </span>
              </span>
              <Button kind="quiet" size="sm" onClick={() => revoke(c.id)}>
                Disconnect
              </Button>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-2 text-sm text-muted">Nothing connected yet.</p>
      )}
      {show}
    </section>
  );
}

function Password() {
  const [f, setF] = useState({ current: "", next: "" });
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const { fail, clear, show } = useProblem();
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    clear();
    try {
      await api("me/password", f);
      setDone(true);
      setF({ current: "", next: "" });
    } catch (err) {
      fail(err);
    }
    setBusy(false);
  };
  return (
    <section>
      <h2 className="label text-ink">Password</h2>
      <form onSubmit={submit} className="mt-3 space-y-4">
        <Field label="Current password">
          {(id) => (
            <Input
              id={id}
              type="password"
              autoComplete="current-password"
              value={f.current}
              onChange={(e) => setF({ ...f, current: e.target.value })}
            />
          )}
        </Field>
        <Field label="New password" hint={<PasswordHint value={f.next} />}>
          {(id, d) => (
            <Input
              id={id}
              type="password"
              autoComplete="new-password"
              value={f.next}
              onChange={(e) => setF({ ...f, next: e.target.value })}
              aria-describedby={d}
            />
          )}
        </Field>
        {show}
        {done ? (
          <Notice kind="ok">
            Changed. Your other devices were signed out.
          </Notice>
        ) : null}
        <Button
          type="submit"
          kind="line"
          busy={busy}
          disabled={!f.current || f.next.length < 12}
        >
          Change password
        </Button>
      </form>
    </section>
  );
}

function Recovery({ left }: { left: number }) {
  const [asking, setAsking] = useState(false);
  const [codes, setCodes] = useState<string[] | null>(null);
  const [busy, setBusy] = useState(false);
  const { fail, clear, show } = useProblem();
  const make = async (code: string) => {
    setBusy(true);
    clear();
    try {
      setCodes(
        (await api<{ recovery: string[] }>("me/recovery", { code })).recovery,
      );
    } catch (e) {
      fail(e);
    }
    setBusy(false);
  };
  return (
    <section>
      <h2 className="label text-ink">Two-factor and recovery codes</h2>
      <dl className="mt-3 grid gap-1.5 font-mono text-2xs uppercase tracking-label">
        <Leader k="Authenticator" v="On" tone="text-green" />
        <Leader
          k="Recovery codes left"
          v={`${left} / 10`}
          tone={left < 4 ? "text-pen" : "text-ink"}
        />
      </dl>
      {codes ? (
        <div className="mt-4">
          <RecoveryCodes
            codes={codes}
            onDone={() => (setCodes(null), setAsking(false))}
            done="Done"
          />
        </div>
      ) : asking ? (
        <div className="mt-4 space-y-3">
          <p className="text-sm text-ink-2">
            Enter a code from your authenticator. The old recovery codes stop
            working.
          </p>
          <CodeInput onComplete={make} disabled={busy} />
          {show}
        </div>
      ) : (
        <Button
          kind="line"
          size="sm"
          className="mt-4"
          onClick={() => setAsking(true)}
        >
          Make new recovery codes
        </Button>
      )}
    </section>
  );
}

function Sessions({ me, reload }: { me: Me; reload: () => Promise<void> }) {
  const end = async (body: { id?: string; all?: boolean }) => {
    await api("me/sessions/end", body).catch(() => null);
    await reload();
  };
  return (
    <section>
      <div className="flex items-baseline gap-3">
        <h2 className="label text-ink">Signed in · {me.sessions.length}</h2>
        <span className="flex-1" />
        {me.sessions.length > 1 ? (
          <button
            type="button"
            className="label link text-pen"
            onClick={() => end({ all: true })}
          >
            Sign out everywhere else
          </button>
        ) : null}
      </div>
      <ul className="mt-2 divide-y divide-line">
        {me.sessions.map((s) => (
          <li key={s.id} className="flex items-center gap-3 py-2.5">
            <span className="flex-1">
              <span className="text-ui">{device(s.agent)}</span>
              {s.id === me.session ? (
                <span className="label ml-2 text-green">this device</span>
              ) : null}
              <span className="block text-sm text-muted">
                Active {ago(s.seen)} · signed in {ago(s.created)}
              </span>
            </span>
            {s.id !== me.session ? (
              <Button kind="quiet" size="sm" onClick={() => end({ id: s.id })}>
                Sign out
              </Button>
            ) : null}
          </li>
        ))}
      </ul>
    </section>
  );
}

// ------------------------------------------------------------------------------------------------ consent
export function Connect() {
  const loc = useLocation();
  const [req, setReq] = useState<{
    client: string;
    domain?: string;
    redirectHost: string;
    loopback: boolean;
    role: string;
    name: string;
  } | null>(null);
  const [handle, setHandle] = useState("");
  const [busy, setBusy] = useState(false);
  const { fail, clear, show } = useProblem();
  useEffect(() => {
    if (!loc) return;
    const h = loc.hash;
    if (!h || h === "error") return void fail(new Error("x"));
    setHandle(h);
    api<NonNullable<typeof req>>("oauth/describe", { handle: h }).then(
      setReq,
      (e) => {
        if ((e as { status?: number }).status === 401)
          window.location.replace(
            `/admin/sign-in?next=${encodeURIComponent("/admin")}`,
          );
        else fail(e);
      },
    );
  }, [loc, fail]);
  const decide = async (allow: boolean, code?: string) => {
    setBusy(true);
    clear();
    try {
      const r = await api<{ redirect: string }>("oauth/decide", {
        handle,
        allow,
        code,
      });
      window.location.assign(r.redirect);
    } catch (e) {
      fail(e);
      setBusy(false);
    }
  };
  if (!loc) return <Spinner />;
  if (!req)
    return (
      <AuthFrame
        step="Connect"
        title="This request can’t be used"
        lede="It may have expired (they last ten minutes). Start connecting again from Claude."
      >
        {loc.hash && loc.hash !== "error" ? show : null}
      </AuthFrame>
    );
  return (
    <AuthFrame
      step="Connect an app"
      title={`Let ${req.client} use the studio?`}
      lede={
        <>
          It will act as <b className="font-medium text-ink">{req.name}</b>,
          with your {req.role} role: everything you can do here, nothing more.
        </>
      }
    >
      <dl className="grid gap-1.5 font-mono text-2xs uppercase tracking-label">
        <Leader
          k="App"
          v={<span className="normal-case tracking-normal">{req.client}</span>}
        />
        {req.domain ? (
          <Leader
            k="Verified site"
            v={
              <span className="normal-case tracking-normal">{req.domain}</span>
            }
          />
        ) : null}
        <Leader
          k="Sends you back to"
          v={
            <span className="normal-case tracking-normal">
              {req.redirectHost}
            </span>
          }
          tone={req.loopback ? "text-pen" : "text-ink"}
        />
        <Leader k="Changes" v="Always drafts" />
      </dl>
      {req.loopback ? (
        <div className="mt-4">
          <Notice>
            This goes to an app on this computer. Only allow it if you started
            this from an app you trust.
          </Notice>
        </div>
      ) : null}
      <p className="mt-6 text-sm text-ink-2">
        To allow it, enter a code from your authenticator.
      </p>
      <div className="mt-3">
        <CodeInput onComplete={(c) => decide(true, c)} disabled={busy} />
      </div>
      <div className="mt-4">{show}</div>
      <Button
        kind="line"
        className="mt-4 w-full"
        onClick={() => decide(false)}
        disabled={busy}
      >
        Don’t allow
      </Button>
    </AuthFrame>
  );
}
