"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { Mark } from "@/components/Logo";
import ThemeSwitch from "@/components/ThemeSwitch";
import { api, can, useApi, type Overview, type User } from "./client";
import { Spinner } from "./ui";

// Every signed-in studio page sits in this shell: the studio's own bar (the site's menu bar, with the studio's
// sections), and the signed-in person and the library's state, shared with the page. Signed out, it sends you to
// sign in and back again.

type Studio = { user: User; overview: Overview | null; refresh: () => Promise<void>; github: boolean };
const Ctx = createContext<Studio | null>(null);
export const useStudio = () => useContext(Ctx)!;

export default function Shell({ children, wide = false }: { children: ReactNode; wide?: boolean }) {
  const [state, setState] = useState<{ user: User; github: boolean } | null>(null);
  const ov = useApi<Overview>(state ? "content" : null);
  const path = usePathname();

  useEffect(() => {
    api<{ user: User | null; github: boolean }>("state")
      .then((s) => {
        if (!s.user) window.location.replace(`/admin/sign-in?next=${encodeURIComponent(window.location.pathname + window.location.search)}`);
        else setState({ user: s.user, github: s.github });
      })
      .catch(() => window.location.replace("/admin/sign-in"));
  }, []);

  const refresh = useCallback(async () => {
    await ov.reload();
  }, [ov]);

  if (!state) return <Spinner />;
  const drafts = ov.data?.drafts.length ?? 0;
  const nav: [string, string, ReactNode?, boolean?][] = [
    ["/admin", "Contents", ov.data ? Object.keys(ov.data.lessons).length : undefined],
    ["/admin/review", "Review", drafts || undefined, drafts > 0],
    ["/admin/site", "Site", undefined],
    ...(can(state.user, "owner") ? [["/admin/team", "Team"] as [string, string]] : []),
    ["/admin/activity", "Activity", undefined],
  ];

  return (
    <Ctx.Provider value={{ user: state.user, overview: ov.data, refresh, github: state.github }}>
      <header className="sticky top-0 z-50 border-b border-line bg-desk/90 backdrop-blur-md">
        <div className={`mx-auto flex h-header items-center gap-5 px-gutter ${wide ? "max-w-[var(--container-app)]" : "max-w-[1240px]"}`}>
          <Link href="/admin" className="group flex shrink-0 items-center gap-2.5 text-ink no-underline">
            <Mark className="h-6 w-auto" />
            <span className="sr-only text-ui font-medium tracking-tight sm:not-sr-only">catch the error</span>
            <span className="label hidden min-[420px]:inline">/ Studio</span>
          </Link>
          <nav aria-label="Studio" className="-mx-2 flex min-w-0 flex-1 gap-1 overflow-x-auto px-2 [mask-image:linear-gradient(to_right,black_80%,transparent)] [scrollbar-width:none] lg:[mask-image:none]">
            {nav.map(([href, label, n, hot]) => {
              const here = href === "/admin" ? path === "/admin" || path === "/admin/" || path.startsWith("/admin/course") || path.startsWith("/admin/lesson") : path.startsWith(href);
              return (
                <Link
                  key={href}
                  href={href}
                  aria-current={here ? "page" : undefined}
                  className={`shrink-0 rounded-sm px-2.5 py-1.5 font-mono text-xs uppercase tracking-label no-underline transition-colors ${
                    here ? "text-pen underline decoration-[1.5px] underline-offset-[7px]" : "text-ink-2 hover:text-ink"
                  }`}
                >
                  {label}
                  {n !== undefined ? <span className={`ml-1.5 ${hot ? "text-pen" : "text-muted"}`}><span className="sr-only"> </span>{n}</span> : null}
                </Link>
              );
            })}
          </nav>
          {!state.github ? (
            <Link href="/admin/site#setup" className="chip hidden shrink-0 no-underline lg:inline-flex" title="Saving needs a GitHub token">
              <i className="size-[7px] rotate-[14deg] rounded-[2px] bg-red" /> GitHub not connected
            </Link>
          ) : null}
          <ThemeSwitch className="shrink-0" />
          <AccountMenu user={state.user} />
        </div>
      </header>
      <div className={`mx-auto px-gutter pb-section ${wide ? "max-w-[var(--container-app)]" : "max-w-[1240px]"}`}>{children}</div>
    </Ctx.Provider>
  );
}

function AccountMenu({ user }: { user: User }) {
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
    window.location.replace("/admin/sign-in");
  };
  return (
    <div ref={ref} className="relative shrink-0">
      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        className="grid size-9 place-items-center rounded-full bg-ink font-mono text-2xs font-medium text-desk transition-transform active:scale-95"
      >
        <span aria-hidden="true">{initials}</span>
        <span className="sr-only">Account: {user.name}</span>
      </button>
      {open ? (
        <div role="menu" className="absolute right-0 top-11 w-64 rounded-md bg-sheet p-1.5 shadow-[0_0_0_1px_var(--color-line),0_24px_48px_-20px_rgb(48_36_22/0.45)]">
          <div className="px-3 py-2.5">
            <p className="text-ui font-medium">{user.name}</p>
            <p className="truncate text-sm text-muted">{user.email}</p>
            <p className="label mt-1.5">{user.role}</p>
          </div>
          <div className="my-1 h-px bg-line" />
          {[
            ["/admin/account", "Account and security"],
            ["/admin/account#claude", "Connect Claude"],
            ["/", "View the site"],
          ].map(([href, label]) => (
            <Link key={href} role="menuitem" href={href} onClick={() => setOpen(false)} className="block rounded-sm px-3 py-2 text-ui text-ink no-underline hover:bg-sheet-2">
              {label}
            </Link>
          ))}
          <button type="button" role="menuitem" onClick={signOut} className="block w-full rounded-sm px-3 py-2 text-left text-ui text-pen hover:bg-red-wash">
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
