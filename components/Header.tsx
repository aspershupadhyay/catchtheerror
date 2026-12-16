"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { Icon } from "@/components/Icon";
import { Mark, Wordmark } from "@/components/Logo";
import Search, { useSearchShortcut } from "@/components/Search";
import ThemeSwitch from "@/components/ThemeSwitch";
import { CHANNELS, NAV, SITE } from "@/lib/site";

// The header: the name, four places to go on a recessed track, search (⌘K), the theme, and one way in. It gains a
// hairline once you scroll. On lesson pages it sits on the workspace grid, so the menu starts where the lesson does.
export default function Header({ start }: { start: string }) {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  const searchDialog = useRef<HTMLDialogElement>(null);
  const [mod, setMod] = useState("⌘");
  const openSearch = useCallback(() => {
    dialog.current?.close();
    if (!searchDialog.current?.open) searchDialog.current?.showModal();
  }, []);
  useSearchShortcut(openSearch);
  useEffect(() => {
    if (!/Mac|iPhone|iPad/.test(navigator.platform)) setMod("Ctrl ");
  }, []);

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 4);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);

  useEffect(() => {
    dialog.current?.close();
    searchDialog.current?.close();
  }, [pathname]);

  const close = () => dialog.current?.close();
  const isActive = (href: string) => pathname === href || pathname.startsWith(href + "/");
  // lesson pages are a full-width workspace: the header lines up with its rail and its column
  const app = /^\/learn\/[^/]+\/[^/]+$/.test(pathname);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 h-header border-b bg-desk/85 backdrop-blur-md backdrop-saturate-150 transition-colors duration-300 ${
        scrolled ? "border-line" : "border-transparent"
      }`}
    >
      <div className={`flex h-full items-center ${app ? "wrap-app app-grid lg:grid" : "wrap gap-6"}`}>
        <Link
          href="/"
          className="group inline-flex flex-none items-center gap-2.5 justify-self-start no-underline"
          aria-label={`${SITE.name}, home`}
        >
          <Mark className="h-7 w-auto" />
          <Wordmark className="h-[18px] w-auto" />
        </Link>

        <div className="flex min-w-0 flex-1 items-center gap-3">
          {/* the four places to go, on a recessed track; the page you're on sits raised on it */}
          <nav aria-label="Main" className="hidden md:block">
            <ul className="flex items-center gap-0.5 rounded-[11px] bg-ink/[0.045] p-[3px] ring-1 ring-inset ring-ink/[0.05]">
              {NAV.map((n) => {
                const on = isActive(n.href);
                return (
                  <li key={n.href}>
                    <Link
                      href={n.href}
                      aria-current={on ? "page" : undefined}
                      className={`inline-flex h-[30px] items-center rounded-[8px] px-3 text-[14px] font-[520] no-underline transition-[color,background-color,box-shadow] duration-200 ${
                        on ? "bg-sheet text-ink shadow-[0_1px_2px_rgb(0_0_0/0.08),0_0_0_1px_var(--color-line)]" : "text-ink-2 hover:text-ink"
                      }`}
                    >
                      {n.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>

          <div className="ml-auto flex items-center gap-1.5">
            <button
              type="button"
              onClick={openSearch}
              className="hidden h-9 w-[min(240px,22vw)] items-center gap-2 rounded-[10px] bg-sheet pl-3 pr-1.5 text-left text-[13.5px] text-muted shadow-[0_1px_2px_rgb(0_0_0/0.04)] ring-1 ring-line transition-[box-shadow,color] hover:text-ink-2 hover:ring-line-2 lg:flex"
            >
              <Icon name="search" size={15} />
              <span className="flex-1 truncate">Search the library</span>
              <kbd className="rounded-[5px] bg-sheet-2 px-1.5 py-px font-mono text-[11px] text-muted ring-1 ring-line">{mod}K</kbd>
            </button>
            <button
              type="button"
              onClick={openSearch}
              aria-label="Search the library"
              className="grid size-9 place-items-center rounded-lg text-ink-2 hover:bg-ink/[0.06] hover:text-ink lg:hidden"
            >
              <Icon name="search" size={18} />
            </button>
            <ThemeSwitch />
            <Link href={start} className="btn btn-sm btn-ink ml-1.5 hidden sm:inline-flex">
              Start learning
            </Link>
            <button
              ref={toggle}
              type="button"
              onClick={() => dialog.current?.showModal()}
              aria-haspopup="dialog"
              className="-mr-2 grid size-11 place-items-center rounded-full hover:bg-ink/[0.06] md:hidden"
            >
              <Icon name="menu" size={20} />
              <span className="sr-only">Open menu</span>
            </button>
          </div>
        </div>
      </div>

      <Search dialog={searchDialog} />

      <dialog
        ref={dialog}
        aria-label="Menu"
        onClose={() => toggle.current?.focus()}
        className="m-0 h-dvh max-h-none w-full max-w-none bg-desk p-0 text-ink backdrop:bg-ink/30 open:flex open:flex-col"
      >
        <div className="wrap flex h-header flex-none items-center justify-between">
          <Link href="/" onClick={close} className="group inline-flex items-center gap-2.5 no-underline" aria-label={`${SITE.name}, home`}>
            <Mark className="h-7 w-auto" />
            <Wordmark className="h-[18px] w-auto" />
          </Link>
          <button
            type="button"
            onClick={close}
            autoFocus
            className="-mr-2 grid size-11 place-items-center rounded-full hover:bg-ink/[0.06]"
          >
            <Icon name="close" size={20} />
            <span className="sr-only">Close menu</span>
          </button>
        </div>
        <nav aria-label="Main" className="wrap mt-4">
          <ol className="border-t border-line">
            {NAV.map((n, i) => (
              <li key={n.href} className="border-b border-line">
                <Link
                  href={n.href}
                  onClick={close}
                  aria-current={isActive(n.href) ? "page" : undefined}
                  className="grid grid-cols-[2.5rem_1fr] items-baseline gap-y-1 py-5 no-underline"
                >
                  <span className="label">0{i + 1}</span>
                  <span className="head text-[40px] leading-none">{n.label}</span>
                  <span className="col-start-2 font-[480] tracking-snug text-lg text-muted">{n.hint}</span>
                </Link>
              </li>
            ))}
          </ol>
        </nav>
        <div className="wrap mt-auto flex flex-col gap-5 pb-8 pt-6">
          <Link href={start} onClick={close} className="btn btn-ink w-full">
            Start learning
          </Link>
          <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-ink-2">
            {CHANNELS.map((c) => (
              <a
                key={c.name}
                href={c.href}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 no-underline hover:text-ink"
              >
                <Icon name={c.name === "YouTube" ? "youtube" : "instagram"} size={18} /> {c.handle}
              </a>
            ))}
          </div>
        </div>
      </dialog>
    </header>
  );
}
