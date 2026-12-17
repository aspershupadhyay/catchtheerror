"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { Icon } from "@/components/Icon";
import { Mark, Wordmark } from "@/components/Logo";
import Search, { useSearchShortcut } from "@/components/Search";
import ThemeSwitch, { ThemeChoices } from "@/components/ThemeSwitch";
import { countFor, type LibraryNav, type NavCourse } from "@/lib/nav-types";
import { CHANNELS, NAV, SITE } from "@/lib/site";

// The menu bar, set like the contents pages: the places to go in mono, each with its size beside it, the page you're
// on underlined in pen. Courses opens the library's contents in a panel. On a lesson the places give way to where you
// are (Courses / the course / the lesson), and a line in the course's colour fills as you read. Everything it shows
// comes from `nav`, worked out from the library at build time, and from lib/site.ts.

const MONO = "font-mono text-xs uppercase tracking-[0.06em]";

function Swatch({ course, className = "size-3 rounded-[3px]" }: { course: NavCourse; className?: string }) {
  return <span aria-hidden="true" style={course.style} className={`flex-none bg-tone-cover ring-[1.5px] ring-tone-edge ring-inset ${className}`} />;
}

function Leader({ className = "" }: { className?: string }) {
  return <span aria-hidden="true" className={`min-w-4 flex-1 border-b-[1.5px] border-dotted border-faint ${className}`} />;
}

const written = (c: NavCourse) => `${c.written} ${c.written === 1 ? "lesson" : "lessons"}`;

export default function Header({ nav }: { nav: LibraryNav }) {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false); // the courses panel
  const bar = useRef<HTMLElement>(null);
  const panel = useRef<HTMLLIElement>(null);
  const hovered = useRef(false);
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

  const path = pathname.replace(/\/$/, "") || "/";
  const lesson = nav.lessons.find((l) => l.href === path);
  const course = lesson ? nav.courses.find((c) => c.slug === lesson.course) : undefined;

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 4);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);

  // on a lesson, how far through it you are, written to a CSS variable (no re-render per frame)
  useEffect(() => {
    const el = bar.current;
    if (!el || !lesson) return;
    let raf = 0;
    const update = () => {
      raf = 0;
      // the same reading position as the lesson's ruler
      const room = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      el.style.setProperty("--read", String(Math.min(1, Math.max(0, window.scrollY / room))));
    };
    const on = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", on, { passive: true });
    window.addEventListener("resize", on);
    return () => {
      window.removeEventListener("scroll", on);
      window.removeEventListener("resize", on);
      cancelAnimationFrame(raf);
    };
  }, [lesson]);

  useEffect(() => {
    dialog.current?.close();
    searchDialog.current?.close();
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!open) return;
    const key = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    const away = (e: PointerEvent) => {
      if (!panel.current?.contains(e.target as Node)) setOpen(false);
    };
    window.addEventListener("keydown", key);
    document.addEventListener("pointerdown", away);
    return () => {
      window.removeEventListener("keydown", key);
      document.removeEventListener("pointerdown", away);
    };
  }, [open]);

  const close = () => dialog.current?.close();
  const isActive = (href: string) => path === href || path.startsWith(href + "/");

  return (
    <header
      ref={bar}
      className={`fixed inset-x-0 top-0 z-50 h-header border-b bg-desk/85 backdrop-blur-md backdrop-saturate-150 transition-colors duration-300 [--read:0] ${
        scrolled || lesson ? "border-line" : "border-transparent"
      }`}
    >
      <div className={`flex h-full items-center ${lesson ? "wrap-app app-grid max-lg:gap-5 lg:grid" : "wrap gap-8"}`}>
        <Link href="/" className="group inline-flex flex-none items-center gap-2.5 justify-self-start no-underline" aria-label={`${SITE.name}, home`}>
          <Mark className="h-7 w-auto" />
          <Wordmark className="h-[18px] w-auto" />
        </Link>

        <div className="flex min-w-0 flex-1 items-center gap-3">
          {lesson && course ? (
            // where you are, in place of the places to go
            <nav aria-label="Where you are" className={`hidden min-w-0 items-center gap-2.5 text-muted md:flex ${MONO}`}>
              <span aria-hidden="true" className="h-5 w-px bg-line-2 lg:hidden" />
              <Link href="/learn" className="no-underline hover:text-ink">
                Courses
              </Link>
              <span aria-hidden="true" className="text-faint">
                /
              </span>
              <Link href={course.href} className="inline-flex min-w-0 items-center gap-2 text-ink no-underline hover:text-pen">
                <Swatch course={course} className="size-2.5 rounded-[3px]" />
                <span className="truncate">{course.title}</span>
              </Link>
              <span aria-hidden="true" className="text-faint">
                /
              </span>
              <span aria-current="page" className="flex-none text-ink">
                {lesson.code}
                <span className="hidden xl:inline"> · {lesson.short}</span>
              </span>
            </nav>
          ) : (
            <nav aria-label="Main" className="hidden md:block">
              <ul className={`flex items-center gap-6 ${MONO}`}>
                {NAV.map((n) => {
                  const on = isActive(n.href);
                  const count = "count" in n ? countFor(nav, n.count) : undefined;
                  const link = (
                    <Link
                      href={n.href}
                      aria-current={on ? "page" : undefined}
                      className={`inline-flex h-11 items-center gap-1.5 no-underline transition-colors ${
                        on ? "text-pen underline decoration-[1.5px] underline-offset-[6px]" : "text-ink-2 hover:text-ink"
                      }`}
                    >
                      {n.label}
                      {count ? <span className="text-muted no-underline">{count}</span> : null}
                    </Link>
                  );
                  if (n.href !== "/learn") return <li key={n.href}>{link}</li>;
                  // Courses: the link, plus a button that opens the library's contents (hover opens it too)
                  return (
                    <li
                      key={n.href}
                      ref={panel}
                      className="relative flex items-center"
                      onPointerEnter={(e) => {
                        if (e.pointerType !== "mouse") return;
                        hovered.current = true;
                        setOpen(true);
                      }}
                      onPointerLeave={(e) => {
                        if (e.pointerType !== "mouse") return;
                        hovered.current = false;
                        setOpen(false);
                      }}
                    >
                      {link}
                      <button
                        type="button"
                        aria-expanded={open}
                        aria-controls="courses-panel"
                        aria-label="Show every course"
                        // a mouse opens the panel by hovering, so its click only keeps it open; keys and taps toggle it
                        onClick={(e) => setOpen((o) => (e.detail === 0 || !hovered.current ? !o : true))}
                        className="-mr-2 grid size-8 place-items-center rounded-md text-muted hover:text-ink"
                      >
                        <Icon name="chevron" size={14} className={`transition-transform duration-200 ${open ? "rotate-180" : ""}`} />
                      </button>
                      {open ? (
                        <div
                          id="courses-panel"
                          className="absolute left-0 top-full w-[min(560px,calc(100vw-48px))] pt-1.5 normal-case tracking-normal"
                        >
                          <div className="rounded-lg bg-sheet p-4 pb-3.5 font-sans shadow-[0_18px_40px_-12px_rgb(30_24_16/0.28)] ring-1 ring-line">
                            <p className={`px-1.5 text-2xs text-muted ${MONO.replace("text-xs", "")}`}>Contents</p>
                            <ul className="mt-2 text-ui">
                              {nav.courses.map((c) => (
                                <li key={c.slug}>
                                  <Link
                                    href={c.href}
                                    style={c.style}
                                    className={`group/c flex items-center gap-2.5 rounded-lg px-1.5 py-2 no-underline transition-colors hover:bg-tone-card ${
                                      c.written ? "font-medium text-ink" : "text-ink-2"
                                    }`}
                                  >
                                    <Swatch course={c} />
                                    <span className="group-hover/c:text-tone-ink">{c.title}</span>
                                    <Leader className="group-hover/c:border-tone-edge" />
                                    <span className="font-mono text-2xs font-normal uppercase text-muted group-hover/c:text-tone-ink">
                                      {written(c)}
                                    </span>
                                  </Link>
                                </li>
                              ))}
                            </ul>
                            <div
                              className={`mt-2.5 flex items-center gap-5 border-t border-line px-1.5 pt-3 text-2xs ${MONO.replace("text-xs", "")}`}
                            >
                              <Link href="/learn" className="text-ink no-underline hover:text-pen">
                                All contents →
                              </Link>
                              <Link href="/learn#map" className="text-ink no-underline hover:text-pen">
                                The map →
                              </Link>
                              <span className="ml-auto text-muted">
                                {nav.counts.courses} courses · {nav.counts.lessons} lessons
                              </span>
                            </div>
                          </div>
                        </div>
                      ) : null}
                    </li>
                  );
                })}
              </ul>
            </nav>
          )}

          <div className="ml-auto flex items-center gap-1.5">
            <button
              type="button"
              onClick={openSearch}
              className="hidden h-9 w-[min(240px,22vw)] items-center gap-2 rounded-[10px] bg-ink/[0.045] pl-3 pr-1.5 text-left text-code text-muted ring-1 ring-inset ring-ink/[0.06] transition-colors hover:text-ink-2 lg:flex"
            >
              <Icon name="search" size={15} />
              <span className="flex-1 truncate">Search {nav.counts.lessons} lessons</span>
              <kbd className="rounded-[5px] bg-sheet px-1.5 py-px font-mono text-2xs text-muted ring-1 ring-line">{mod}K</kbd>
            </button>
            <button
              type="button"
              onClick={openSearch}
              aria-label="Search the library"
              className="grid size-11 place-items-center rounded-lg text-ink-2 hover:bg-ink/[0.06] hover:text-ink lg:hidden"
            >
              <Icon name="search" size={18} />
            </button>
            <ThemeSwitch className="hidden md:grid" />
            {nav.start && !lesson ? (
              <Link href={nav.start.href} className="btn btn-sm btn-ink ml-1.5 hidden sm:inline-flex">
                Start lesson
                <span className="rounded-[4px] bg-current/15 px-1.5 py-px font-mono text-2xs font-normal">{nav.start.minutes} min</span>
              </Link>
            ) : null}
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

      {course ? (
        <span
          aria-hidden="true"
          style={course.style}
          className="absolute inset-x-0 -bottom-px h-0.5 origin-left scale-x-(--read) bg-tone-vivid transition-transform duration-150 ease-linear motion-reduce:transition-none"
        />
      ) : null}

      <Search dialog={searchDialog} />

      {/* the phone menu: a page of contents */}
      <dialog
        ref={dialog}
        aria-label="Menu"
        onClose={() => toggle.current?.focus()}
        className="m-0 h-dvh max-h-none w-full max-w-none bg-desk p-0 text-ink backdrop:bg-ink/30 open:flex open:flex-col"
      >
        <div className="wrap flex h-header flex-none items-center justify-between border-b border-line">
          <Link href="/" onClick={close} className="group inline-flex items-center gap-2.5 no-underline" aria-label={`${SITE.name}, home`}>
            <Mark className="h-7 w-auto" />
            <Wordmark className="h-[18px] w-auto" />
          </Link>
          <button type="button" onClick={close} autoFocus className="-mr-2 grid size-11 place-items-center rounded-full hover:bg-ink/[0.06]">
            <Icon name="close" size={20} />
            <span className="sr-only">Close menu</span>
          </button>
        </div>

        <div className="wrap flex-1 overflow-y-auto pb-6 pt-4">
          <button
            type="button"
            onClick={openSearch}
            className="flex h-12 w-full items-center gap-2.5 rounded-md bg-sheet px-3.5 text-left text-ui text-muted ring-1 ring-line"
          >
            <Icon name="search" size={17} />
            Search {nav.counts.lessons} lessons and {nav.counts.terms} terms
          </button>

          <p className={`mt-7 text-2xs text-muted ${MONO.replace("text-xs", "")}`}>Contents</p>
          <nav aria-label="Main" className="mt-1">
            <ul>
              {NAV.map((n) => {
                const on = isActive(n.href);
                const count = "count" in n ? countFor(nav, n.count) : undefined;
                return (
                  <li key={n.href}>
                    <Link
                      href={n.href}
                      onClick={close}
                      aria-current={on ? "page" : undefined}
                      className={`flex items-baseline gap-2.5 py-2.5 text-2xl font-medium tracking-snug no-underline ${on ? "text-pen" : "text-ink"}`}
                    >
                      {n.label}
                      <Leader />
                      <span className="font-mono text-xs font-normal uppercase tracking-[0.04em] text-muted">
                        {n.href === "/learn" ? `${count} · ${nav.counts.lessons} lessons` : count ? `${count} ${n.hint}` : n.hint}
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>

          <ul className="mt-3 border-t border-line pt-2 text-ui">
            {nav.courses.map((c) => (
              <li key={c.slug}>
                <Link
                  href={c.href}
                  onClick={close}
                  className={`flex min-h-11 items-center gap-2.5 no-underline ${c.written ? "text-ink" : "text-ink-2"}`}
                >
                  <Swatch course={c} />
                  {c.title}
                  <span className="ml-auto font-mono text-2xs text-muted">{c.written}</span>
                </Link>
              </li>
            ))}
          </ul>

          <div className={`mt-5 flex items-center gap-3 text-xs ${MONO}`}>
            <span className="text-muted">Theme</span>
            <Leader />
            <ThemeChoices />
          </div>
        </div>

        <div className="wrap flex flex-none flex-col gap-3 border-t border-line pb-6 pt-4">
          {nav.start ? (
            <Link href={nav.start.href} onClick={close} className="btn btn-ink w-full">
              Start lesson
              <span className="rounded-[4px] bg-current/15 px-1.5 py-px font-mono text-2xs font-normal">{nav.start.minutes} min</span>
            </Link>
          ) : null}
          <p className={`flex justify-center gap-5 text-2xs ${MONO.replace("text-xs", "")}`}>
            {CHANNELS.map((c) => (
              <a
                key={c.name}
                href={c.href}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-11 items-center text-ink-2 no-underline hover:text-ink"
              >
                {c.name} ↗
              </a>
            ))}
          </p>
        </div>
      </dialog>
    </header>
  );
}
