"use client";

import {
  ArrowSquareOut,
  BookOpenText,
  Books,
  Browser,
  CaretUpDown,
  ClockCounterClockwise,
  GitPullRequest,
  List,
  PlugsConnected,
  PlusSquare,
  ShieldCheck,
  SidebarSimple,
  SignOut,
  UsersThree,
  X,
  type Icon,
} from "@phosphor-icons/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { createContext, useCallback, useContext, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { Mark } from "@/components/Logo";
import ThemeSwitch from "@/components/ThemeSwitch";
import { toneVars } from "@/lib/color";
import { api, can, clearCache, useApi, type Overview, type User } from "./client";
import { Spinner } from "./ui";

// Every signed-in studio page sits in this shell, set once in app/admin/(studio)/layout.tsx so it stays put as you
// move between screens. On the left is the studio's own rail, drawn like the course rail beside every lesson: a line
// drops from the logo, each group hangs from it, and the line is lit down to the screen you're on. It folds to a
// strip of icons (the button at its top, or ⌘B / Ctrl+B) and remembers that. On phones it opens from a top bar.
// Who's signed in and the library come from the shared cache (client.ts), so the shell draws at once and refreshes
// quietly; signed out, it sends you to sign in and back again.

type Studio = { user: User; overview: Overview | null; refresh: () => Promise<void>; github: boolean };
const Ctx = createContext<Studio | null>(null);
export const useStudio = () => useContext(Ctx)!;

type Item = { href: string; label: string; icon: Icon; count?: number; hot?: boolean; match?: (p: string) => boolean };
type Group = { title: string; items: Item[] };

export default function Shell({ children }: { children: ReactNode }) {
  const st = useApi<{ user: User | null; github: boolean }>("state");
  const user = st.data?.user ?? null;
  const ov = useApi<Overview>(user ? "content" : null);
  const path = usePathname() ?? "/admin";
  const [folded, setFolded] = useState(false);
  const [drawer, setDrawer] = useState(false);

  // signed out (the server's word, not the cache's): forget this device's copy and go to sign-in
  useEffect(() => {
    if (st.refreshing) return;
    // no session, or no way to check one and nothing on this device to show: sign in
    const out = (st.data && !st.data.user) || st.error?.status === 401 || (st.error && !st.data?.user);
    if (out) {
      clearCache();
      window.location.replace(`/admin/sign-in?next=${encodeURIComponent(window.location.pathname + window.location.search)}`);
    }
  }, [st.data, st.error, st.refreshing]);

  useLayoutEffect(() => {
    try {
      setFolded(localStorage.getItem("studio:folded") === "1");
    } catch {
      /* storage blocked: start open */
    }
  }, []);
  const fold = useCallback((v: boolean) => {
    setFolded(v);
    try {
      localStorage.setItem("studio:folded", v ? "1" : "0");
    } catch {
      /* fine */
    }
  }, []);
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "b") {
        e.preventDefault();
        fold(!folded);
      }
      if (e.key === "Escape") setDrawer(false);
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [folded, fold]);
  useEffect(() => setDrawer(false), [path]);

  const refresh = useCallback(async () => {
    await ov.reload();
  }, [ov]);

  const drafts = ov.data?.drafts.length ?? 0;
  const lessons = ov.data ? Object.keys(ov.data.lessons).length : undefined;
  // each item owns its own address, so the path alone says where you are
  const isHome = (p: string) => p === "/admin" || p === "/admin/" || p.startsWith("/admin/lesson") || p.startsWith("/admin/course");
  const groups: Group[] = [
    {
      title: "Write",
      items: [
        { href: "/admin", label: "Contents", icon: BookOpenText, count: lessons, match: isHome },
        { href: "/admin/review", label: "Review", icon: GitPullRequest, count: drafts || undefined, hot: drafts > 0 },
        ...(can(user, "editor") ? [{ href: "/admin/new-course", label: "New course", icon: PlusSquare }] : []),
        { href: "/admin/library", label: "Fields and goals", icon: Books },
      ],
    },
    {
      title: "Site",
      items: [
        { href: "/admin/site", label: "Site settings", icon: Browser },
        ...(can(user, "owner") ? [{ href: "/admin/team", label: "Team", icon: UsersThree }] : []),
        { href: "/admin/activity", label: "Activity", icon: ClockCounterClockwise },
      ],
    },
    {
      title: "You",
      items: [
        { href: "/admin/account", label: "Account", icon: ShieldCheck },
        { href: "/admin/claude", label: "Connect Claude", icon: PlugsConnected },
      ],
    },
  ];
  const all = groups.flatMap((g) => g.items);
  const current = all.findIndex((i) => (i.match ? i.match(path) : path.startsWith(i.href)));
  const wide = path.startsWith("/admin/lesson");

  const rail = (open: boolean) => <Rail groups={groups} current={current} open={open} user={user} github={st.data?.github ?? true} onFold={open ? () => fold(true) : () => fold(false)} />;

  return (
    <Ctx.Provider value={user ? { user, overview: ov.data, refresh, github: st.data?.github ?? false } : null}>
      <div className="flex min-h-svh [--studio-top:56px] lg:[--studio-top:0px]" style={toneVars("rose")}>
        {/* desktop: the rail, open or folded */}
        <aside
          aria-label="Studio"
          className={`sticky top-0 z-40 hidden h-svh shrink-0 border-r border-line bg-desk transition-[width] duration-200 ease-out motion-reduce:transition-none lg:block ${folded ? "w-[68px]" : "w-[264px]"}`}
        >
          {rail(!folded)}
        </aside>

        {/* phones and tablets: a top bar, and the rail as a drawer */}
        <div className="min-w-0 flex-1">
          <header className="sticky top-0 z-50 flex h-14 items-center gap-2 border-b border-line bg-desk/90 px-3 backdrop-blur-md lg:hidden">
            <button type="button" onClick={() => setDrawer(true)} aria-label="Open the studio menu" aria-expanded={drawer} className="grid size-10 place-items-center rounded-lg text-ink hover:bg-ink/[0.06]">
              <List aria-hidden="true" className="size-5" weight="bold" />
            </button>
            <Link href="/admin" className="flex items-center gap-2 text-ink no-underline">
              <Mark className="h-5 w-auto" />
              <span className="text-ui font-medium tracking-tight">Studio</span>
            </Link>
            <span className="flex-1" />
            <ThemeSwitch className="grid size-9 place-items-center rounded-lg text-ink-2 transition-colors hover:bg-ink/[0.06] hover:text-ink" />
          </header>
          {drawer ? (
            <div className="fixed inset-0 z-[80] lg:hidden">
              <div aria-hidden="true" className="absolute inset-0 bg-ink/25 backdrop-blur-[2px] dark:bg-black/50" onClick={() => setDrawer(false)} />
              <div role="dialog" aria-modal="true" aria-label="Studio menu" className="absolute inset-y-0 left-0 w-[min(300px,86vw)] animate-[drawer_180ms_var(--ease-out)] border-r border-line bg-desk shadow-2xl motion-reduce:animate-none">
                <button type="button" onClick={() => setDrawer(false)} aria-label="Close the menu" className="absolute right-3 top-3 z-10 grid size-9 place-items-center rounded-lg text-ink-2 hover:bg-ink/[0.06]">
                  <X aria-hidden="true" className="size-4" weight="bold" />
                </button>
                <Rail groups={groups} current={current} open user={user} github={st.data?.github ?? true} />
              </div>
            </div>
          ) : null}

          <main id="main" className={`mx-auto px-gutter pb-section ${wide ? "max-w-[var(--container-app)]" : "max-w-[1240px]"}`}>
            {user ? children : <Spinner />}
          </main>
        </div>
      </div>
    </Ctx.Provider>
  );
}

/** The rail: logo, the three groups hanging from one line lit down to where you are, and you at the foot. */
function Rail({ groups, current, open, user, github, onFold }: { groups: Group[]; current: number; open: boolean; user: User | null; github: boolean; onFold?: () => void }) {
  let n = -1;
  return (
    <div className={`flex h-full flex-col ${open ? "overflow-y-auto overflow-x-hidden px-4 pb-4 pt-4 [scrollbar-width:thin]" : "items-center overflow-visible px-2.5 pb-3 pt-4"}`}>
      <div className={`flex items-center ${open ? "gap-2" : "flex-col gap-3"}`}>
        <Link href="/admin" className="group flex min-w-0 flex-1 items-center gap-3 text-ink no-underline">
          <span className="grid size-10 shrink-0 -rotate-3 place-items-center rounded-[11px] bg-sheet shadow-[0_0_0_1px_var(--color-line),0_6px_12px_-6px_rgb(30_24_16/0.3)] transition-transform duration-300 group-hover:rotate-0">
            <Mark className="h-5 w-auto" />
          </span>
          {open ? (
            <span className="min-w-0">
              <span className="block truncate text-ui font-medium leading-tight">catch the error</span>
              <span className="mt-0.5 block font-mono text-2xs uppercase tracking-[0.06em] text-muted">Studio{user ? ` · ${user.role}` : ""}</span>
            </span>
          ) : (
            <span className="sr-only">Studio</span>
          )}
        </Link>
        {onFold ? (
          <Tip label={open ? "Fold the menu" : "Open the menu"} keys="⌘B" side={open ? "bottom" : "right"} className="shrink-0">
            <button type="button" onClick={onFold} aria-label={open ? "Fold the menu" : "Open the menu"} className="grid size-8 place-items-center rounded-lg text-muted transition-colors hover:bg-ink/[0.06] hover:text-ink">
              <SidebarSimple aria-hidden="true" className="size-[18px]" />
            </button>
          </Tip>
        ) : null}
      </div>

      {open ? <span aria-hidden="true" className={`ml-[19px] mt-3 block h-3 w-0.5 ${current >= 0 ? "bg-tone-vivid" : "bg-line-2"}`} /> : <span className="mt-4" />}

      <nav aria-label="Studio sections" className={open ? "ml-2" : "flex w-full flex-col items-center gap-1"}>
        {groups.map((g, gi) => (
          <div key={g.title} className={open ? "relative" : "flex w-full flex-col items-center gap-1"}>
            {open ? (
              <div className="relative pb-1 pl-[34px] pt-3">
                <span aria-hidden="true" className={`absolute inset-y-0 left-[11px] w-0.5 ${firstOf(groups, gi) <= current ? "bg-tone-vivid" : "bg-line-2"}`} />
                <span aria-hidden="true" className="absolute left-0.5 top-[11px] grid size-5 place-items-center rounded-[5px] bg-ink font-mono text-2xs leading-none text-desk">
                  {gi + 1}
                </span>
                <p className="font-mono text-2xs font-medium uppercase leading-[22px] tracking-label text-ink">{g.title}</p>
              </div>
            ) : gi ? (
              <span aria-hidden="true" className="my-1.5 h-px w-6 bg-line" />
            ) : null}
            <ul className={open ? "" : "flex w-full flex-col items-center gap-1"}>
              {g.items.map((it, ii) => {
                n++;
                const here = n === current;
                const before = n <= current;
                const lastOfAll = gi === groups.length - 1 && ii === g.items.length - 1;
                const I = it.icon;
                if (!open)
                  return (
                    <li key={it.href} className="w-full">
                      <Tip label={it.label} count={it.count} side="right">
                        <Link
                          href={it.href}
                          aria-current={here ? "page" : undefined}
                          aria-label={it.label}
                          className={`relative mx-auto grid size-11 place-items-center rounded-xl no-underline transition-colors ${here ? "bg-tone-card text-tone-ink ring-1 ring-tone-edge ring-inset" : "text-ink-2 hover:bg-ink/[0.05] hover:text-ink"}`}
                        >
                          <I aria-hidden="true" className="size-5" weight={here ? "duotone" : "regular"} />
                          {it.hot ? <span aria-hidden="true" className="absolute right-2 top-2 size-2 rotate-[14deg] rounded-[2px] bg-red ring-2 ring-desk" /> : null}
                        </Link>
                      </Tip>
                    </li>
                  );
                return (
                  <li key={it.href} className="relative py-[3px] pl-[34px]">
                    <span aria-hidden="true" className={`absolute left-[11px] top-0 h-[19px] w-0.5 ${before ? "bg-tone-vivid" : "bg-line-2"}`} />
                    {!lastOfAll ? <span aria-hidden="true" className={`absolute bottom-0 left-[11px] top-[19px] w-0.5 ${n < current ? "bg-tone-vivid" : "bg-line-2"}`} /> : null}
                    <span aria-hidden="true" className={`absolute left-3 top-[18px] h-0.5 w-3 ${here ? "bg-tone-vivid" : "bg-line-2"}`} />
                    <Link
                      href={it.href}
                      aria-current={here ? "page" : undefined}
                      className={`-ml-1.5 flex items-center gap-2.5 rounded-lg px-2 py-[7px] text-sm no-underline transition-colors ${
                        here ? "bg-tone-card font-medium text-tone-ink ring-1 ring-tone-edge ring-inset" : "text-ink hover:bg-ink/[0.045]"
                      }`}
                    >
                      <I aria-hidden="true" className={`size-[18px] shrink-0 ${here ? "" : "text-ink-2"}`} weight={here ? "duotone" : "regular"} />
                      <span className="min-w-0 flex-1 truncate">{it.label}</span>
                      {it.count !== undefined ? (
                        <span className={`shrink-0 font-mono text-2xs ${it.hot ? "grid h-5 min-w-5 place-items-center rounded-full bg-pen px-1.5 font-medium text-white dark:text-desk" : "opacity-70"}`}>
                          <span className="sr-only"> </span>
                          {it.count}
                        </span>
                      ) : null}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      <div className={`mt-auto pt-6 ${open ? "" : "flex w-full flex-col items-center gap-2"}`}>
        {!github ? (
          open ? (
            <Link href="/admin/site#setup" className="mb-3 flex items-center gap-2.5 rounded-lg bg-red-wash px-3 py-2.5 text-sm text-pen no-underline">
              <i aria-hidden="true" className="size-2 shrink-0 rotate-[14deg] rounded-[2px] bg-red" />
              GitHub isn’t connected
            </Link>
          ) : (
            <Tip label="GitHub isn’t connected" side="right">
              <Link href="/admin/site#setup" aria-label="GitHub isn’t connected" className="grid size-11 place-items-center rounded-xl text-pen hover:bg-red-wash">
                <i aria-hidden="true" className="size-2.5 rotate-[14deg] rounded-[2px] bg-red" />
              </Link>
            </Tip>
          )
        ) : null}
        <div className={open ? "flex items-center gap-1 border-t border-line pt-3" : "flex flex-col items-center gap-1 border-t border-line pt-3"}>
          {user ? <AccountMenu user={user} open={open} /> : <span className="h-11 flex-1" />}
          <ThemeSwitch className="grid size-9 place-items-center rounded-lg text-ink-2 transition-colors hover:bg-ink/[0.06] hover:text-ink" />
        </div>
      </div>
    </div>
  );
}

const firstOf = (groups: Group[], gi: number) => groups.slice(0, gi).reduce((n, g) => n + g.items.length, 0);

/** Our own tooltip (never the browser's): shows on hover and keyboard focus, beside the folded rail or below. */
function Tip({ label, keys, count, side = "right", className = "", children }: { label: string; keys?: string; count?: number; side?: "right" | "bottom"; className?: string; children: ReactNode }) {
  return (
    <span className={`group/tip relative ${side === "right" ? "flex justify-center" : "inline-flex"} ${className}`}>
      {children}
      <span
        role="presentation"
        aria-hidden="true"
        className={`pointer-events-none absolute z-[70] flex items-center gap-2 whitespace-nowrap rounded-lg bg-ink px-2.5 py-1.5 text-xs font-medium text-desk opacity-0 shadow-lg transition-opacity duration-150 group-hover/tip:opacity-100 group-has-[:focus-visible]/tip:opacity-100 ${
          side === "right" ? "left-full top-1/2 ml-3 -translate-y-1/2" : "right-0 top-full mt-2"
        }`}
      >
        {label}
        {count !== undefined ? <span className="font-mono opacity-70">{count}</span> : null}
        {keys ? <kbd className="rounded bg-desk/15 px-1 font-mono text-2xs">{keys}</kbd> : null}
      </span>
    </span>
  );
}

function AccountMenu({ user, open: wide }: { user: User; open: boolean }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent | KeyboardEvent) => {
      if (e instanceof KeyboardEvent ? e.key === "Escape" : !ref.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", close);
    return () => {
      document.removeEventListener("mousedown", close);
      document.removeEventListener("keydown", close);
    };
  }, [open]);
  const initials = user.name
    .split(/\s+/)
    .map((w) => w[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
  const signOut = async () => {
    await api("auth/logout", {}).catch(() => null);
    clearCache();
    window.location.replace("/admin/sign-in");
  };
  return (
    <div ref={ref} className={`relative ${wide ? "min-w-0 flex-1" : ""}`}>
      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        className={`flex items-center gap-2.5 rounded-lg text-left transition-colors hover:bg-ink/[0.05] ${wide ? "w-full p-1.5" : "p-1"}`}
      >
        <span aria-hidden="true" className="grid size-8 shrink-0 place-items-center rounded-full bg-ink font-mono text-2xs font-medium text-desk">
          {initials}
        </span>
        {wide ? (
          <span className="min-w-0 flex-1">
            <span className="block truncate text-sm font-medium leading-tight">{user.name}</span>
            <span className="block truncate text-xs text-muted">{user.email}</span>
          </span>
        ) : null}
        <span className="sr-only">Account: {user.name}</span>
        {wide ? <CaretUpDown aria-hidden="true" className="size-4 shrink-0 text-muted" /> : null}
      </button>
      {open ? (
        <div role="menu" className={`popover absolute bottom-full z-[70] mb-2 w-64 p-1.5 ${wide ? "left-0" : "left-0"}`}>
          <div className="px-3 py-2.5">
            <p className="text-ui font-medium">{user.name}</p>
            <p className="truncate text-sm text-muted">{user.email}</p>
          </div>
          <div className="my-1 h-px bg-line" />
          {(
            [
              ["/admin/account", "Account and security", ShieldCheck],
              ["/", "View the site", ArrowSquareOut],
            ] as const
          ).map(([href, label, I]) => (
            <Link key={href} role="menuitem" href={href} onClick={() => setOpen(false)} className="flex items-center gap-2.5 rounded-[7px] px-3 py-2 text-sm text-ink no-underline hover:bg-ink/[0.05]">
              <I aria-hidden="true" className="size-4 text-ink-2" />
              {label}
            </Link>
          ))}
          <button type="button" role="menuitem" onClick={signOut} className="flex w-full items-center gap-2.5 rounded-[7px] px-3 py-2 text-left text-sm text-pen hover:bg-red-wash">
            <SignOut aria-hidden="true" className="size-4" />
            Sign out
          </button>
        </div>
      ) : null}
    </div>
  );
}

/** A page's title block: centred, as on the public contents pages. */
export function PageHead({ title, lede, children }: { title: string; lede?: ReactNode; children?: ReactNode }) {
  return (
    <div className="pt-14 text-center sm:pt-16">
      <h1 className="head text-h1">{title}</h1>
      {lede ? <p className="mx-auto mt-3 max-w-[560px] text-lede text-ink-2">{lede}</p> : null}
      {children}
    </div>
  );
}
