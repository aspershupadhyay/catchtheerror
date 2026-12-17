"use client";

import { useState } from "react";
import { ago, api, ROLE_NOTE, useApi, type Role, type User } from "./client";
import { useProblem } from "./Auth";
import { PageHead, useStudio } from "./Shell";
import { useConfirm } from "./Confirm";
import { Button, Field, Input, Leader, Notice, Select, Spinner } from "./ui";

// Team (owners): who's in the studio and with what role, open invites, and inviting someone new.
// Activity (everyone): who did what, newest first, whether in the studio or through Claude.

const ROLES: Role[] = ["writer", "editor", "owner"];

export function Team() {
  const { user } = useStudio();
  const { data, error, reload } = useApi<{ users: User[]; invites: { email: string; role: Role; by: string; expires: number }[] }>("team");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<Role>("writer");
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState<{ email: string; sent: boolean; link?: string } | null>(null);
  const { fail, clear, show } = useProblem();
  const { confirm, dialog } = useConfirm();
  if (error) return <Notice>{error.message}</Notice>;
  if (!data) return <Spinner />;

  const invite = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    clear();
    try {
      const r = await api<{ sent: boolean; link?: string }>("team/invite", { email, role });
      setSent({ email, ...r });
      setEmail("");
      await reload();
    } catch (err) {
      fail(err);
    }
    setBusy(false);
  };
  const change = async (id: string, next: Role) => {
    clear();
    try {
      await api("team/role", { id, role: next });
      await reload();
    } catch (e) {
      fail(e);
    }
  };
  const remove = async (u: User) => {
    if (!(await confirm({ title: `Remove ${u.name}?`, body: `${u.email} is signed out everywhere, and every Claude connection they made ends.`, confirm: "Remove", danger: true }))) return;
    clear();
    try {
      await api("team/remove", { id: u.id });
      await reload();
    } catch (e) {
      fail(e);
    }
  };

  return (
    <>
      {dialog}
      <PageHead title="Team" lede="Who can sign in to the studio, and what they can do. Everyone uses two-factor." />
      <div className="mx-auto mt-12 grid max-w-[1000px] gap-12 border-t border-line pt-9 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        <section>
          <h2 className="label text-ink">People · {data.users.length}</h2>
          <ul className="mt-3 divide-y divide-line">
            {data.users.map((u) => (
              <li key={u.id} className="flex flex-wrap items-center gap-3 py-3.5">
                <span className="grid size-9 shrink-0 place-items-center rounded-full bg-sheet-2 font-mono text-2xs">{u.name.slice(0, 2).toUpperCase()}</span>
                <div className="min-w-0 flex-1">
                  <p className="text-ui font-medium">
                    {u.name}
                    {u.id === user.id ? <span className="label ml-2">you</span> : null}
                  </p>
                  <p className="truncate text-sm text-muted">
                    {u.email} · joined {ago(u.created)}
                  </p>
                </div>
                <Select aria-label={`Role for ${u.name}`} value={u.role} onChange={(e) => change(u.id, e.target.value as Role)} className="h-9 w-auto text-sm">
                  {ROLES.map((r) => (
                    <option key={r}>{r}</option>
                  ))}
                </Select>
                {u.id !== user.id ? (
                  <Button kind="quiet" size="sm" onClick={() => remove(u)} aria-label={`Remove ${u.name}`}>
                    Remove
                  </Button>
                ) : null}
              </li>
            ))}
          </ul>
          {data.invites.length ? (
            <>
              <h2 className="label mt-9 text-ink">Invited · {data.invites.length}</h2>
              <dl className="mt-3 grid gap-2 text-sm">
                {data.invites.map((i) => (
                  <Leader key={i.email} k={i.email} v={<span className="label">{i.role} · expires {new Date(i.expires).toLocaleDateString("en-GB", { day: "numeric", month: "short" })}</span>} />
                ))}
              </dl>
            </>
          ) : null}
        </section>

        <section>
          <h2 className="label text-ink">Invite someone</h2>
          <form onSubmit={invite} className="mt-3 space-y-4">
            <Field label="Email">{(id) => <Input id={id} type="email" value={email} onChange={(e) => setEmail(e.target.value)} />}</Field>
            <Field label="Role" hint={ROLE_NOTE[role]}>
              {(id, d) => (
                <Select id={id} value={role} onChange={(e) => setRole(e.target.value as Role)} aria-describedby={d}>
                  {ROLES.map((r) => (
                    <option key={r}>{r}</option>
                  ))}
                </Select>
              )}
            </Field>
            {show}
            <Button type="submit" busy={busy} disabled={!email}>
              Send invite
            </Button>
          </form>
          {sent ? (
            <div className="mt-5">
              {sent.sent ? (
                <Notice kind="ok">Invite sent to {sent.email}. It lasts 7 days.</Notice>
              ) : (
                <Notice kind="note">
                  Email isn’t set up, so no message went out. Send them this link yourself (it works once, for 7 days):
                  <span className="mt-2 block select-all break-all font-mono text-2xs">{sent.link}</span>
                </Notice>
              )}
            </div>
          ) : null}
        </section>
      </div>
    </>
  );
}

type Entry = { id: number; at: number; actor: string | null; via: string; action: string; target: string | null; detail: string | null };

export function Activity() {
  const { data, error } = useApi<{ items: Entry[] }>("activity");
  if (error) return <Notice>{error.message}</Notice>;
  if (!data) return <Spinner />;
  let day = "";
  return (
    <>
      <PageHead title="Activity" lede="Everything done in the studio, newest first: by people here, or by Claude on their behalf." />
      <div className="mx-auto mt-12 max-w-[820px] border-t border-line pt-6">
        <ol>
          {data.items.map((e) => {
            const d = new Date(e.at).toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" });
            const head = d !== day ? (day = d) : null;
            return (
              <li key={e.id}>
                {head ? <p className="label mb-2 mt-7 text-ink">{head}</p> : null}
                <div className="flex items-baseline gap-3 py-1.5 text-sm">
                  <span className="w-12 shrink-0 font-mono text-2xs tabular-nums text-muted">{new Date(e.at).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" })}</span>
                  <span className="min-w-0 flex-1">
                    <span className="text-ink">{e.actor ?? "Someone"}</span> <span className="text-ink-2">{e.action}</span>
                    {e.target ? <span className="text-ink"> {e.target}</span> : null}
                    {e.detail ? <span className="text-muted"> · {e.detail}</span> : null}
                  </span>
                  {e.via === "claude" ? <span className="chip shrink-0">via Claude</span> : null}
                </div>
              </li>
            );
          })}
        </ol>
        {!data.items.length ? <p className="py-16 text-center text-sm text-muted">Nothing yet.</p> : null}
      </div>
    </>
  );
}
