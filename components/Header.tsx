"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Icon } from "@/components/Icon";
import { Mark, Wordmark } from "@/components/Logo";
import { CHANNELS, NAV, SITE } from "@/lib/site";

// A quiet header: the name, three places to go, and the newest catch. It gains a hairline once you scroll.
export default function Header({ fresh }: { fresh: { slug: string; claim: string } }) {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 4);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);

  useEffect(() => {
    dialog.current?.close();
  }, [pathname]);

  const close = () => dialog.current?.close();
  const isActive = (href: string) => pathname === href || pathname.startsWith(href + "/");

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 h-header border-b bg-desk/85 backdrop-blur-md backdrop-saturate-150 transition-colors duration-300 ${
        scrolled ? "border-line" : "border-transparent"
      }`}
    >
      <div className="wrap flex h-full items-center gap-6">
        <Link href="/" className="group inline-flex flex-none items-center gap-2.5 no-underline" aria-label={`${SITE.name}, home`}>
          <Mark className="h-7 w-auto" />
          <Wordmark className="mt-0.5 h-[19px] w-auto" />
        </Link>

        <nav aria-label="Main" className="hidden md:block">
          <ul className="flex items-center gap-0.5">
            {NAV.map((n) => {
              const on = isActive(n.href);
              return (
                <li key={n.href}>
                  <Link
                    href={n.href}
                    aria-current={on ? "page" : undefined}
                    className={`inline-flex h-9 items-center rounded-full px-3.5 text-[14.5px] font-[540] tracking-snug no-underline transition-colors hover:bg-ink/[0.06] ${
                      on ? "squiggle" : "text-ink-2"
                    }`}
                  >
                    {n.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="ml-auto flex items-center gap-2">
          <Link
            href={`/watch/${fresh.slug}`}
            title={fresh.claim}
            className="group hidden h-9 max-w-[330px] items-center gap-2 rounded-full bg-sheet pl-2.5 pr-3 text-[13px] no-underline shadow-paper ring-1 ring-line transition-shadow hover:ring-line-2 xl:inline-flex"
          >
            <span className="size-1.5 flex-none animate-pulse-dot rounded-full bg-red" aria-hidden="true" />
            <span className="label flex-none text-pen!">New</span>
            <span className="truncate text-ink-2">{fresh.claim}</span>
            <Icon name="arrow" size={14} className="flex-none text-muted transition-transform group-hover:translate-x-0.5" />
          </Link>
          <a className="btn btn-sm btn-ink hidden sm:inline-flex" href={SITE.youtube.subscribe} target="_blank" rel="noopener noreferrer">
            Subscribe
          </a>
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

      <dialog
        ref={dialog}
        aria-label="Menu"
        onClose={() => toggle.current?.focus()}
        className="m-0 h-dvh max-h-none w-full max-w-none bg-desk p-0 text-ink backdrop:bg-ink/30 open:flex open:flex-col"
      >
        <div className="wrap flex h-header flex-none items-center justify-between">
          <Link href="/" onClick={close} className="group inline-flex items-center gap-2.5 no-underline" aria-label={`${SITE.name}, home`}>
            <Mark className="h-7 w-auto" />
            <Wordmark className="mt-0.5 h-[19px] w-auto" />
          </Link>
          <button type="button" onClick={close} autoFocus className="-mr-2 grid size-11 place-items-center rounded-full hover:bg-ink/[0.06]">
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
                  <span className="col-start-2 font-serif text-lg italic text-muted">{n.hint}</span>
                </Link>
              </li>
            ))}
          </ol>
        </nav>
        <div className="wrap mt-auto flex flex-col gap-5 pb-8 pt-6">
          <Link
            href={`/watch/${fresh.slug}`}
            onClick={close}
            className="flex items-start gap-3 rounded-md bg-sheet p-4 no-underline shadow-paper ring-1 ring-line"
          >
            <span className="mt-2 size-1.5 flex-none animate-pulse-dot rounded-full bg-red" aria-hidden="true" />
            <span>
              <span className="label block text-pen!">New catch</span>
              <span className="mt-1 block text-[15px] font-medium leading-snug">{fresh.claim}</span>
            </span>
          </Link>
          <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-ink-2">
            {CHANNELS.map((c) => (
              <a key={c.name} href={c.href} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 no-underline hover:text-ink">
                <Icon name={c.name === "YouTube" ? "youtube" : "instagram"} size={18} /> {c.handle}
              </a>
            ))}
          </div>
        </div>
      </dialog>
    </header>
  );
}
