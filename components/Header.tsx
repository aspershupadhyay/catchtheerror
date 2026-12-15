"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Icon } from "@/components/Icon";
import { Mark, Wordmark } from "@/components/Logo";
import { CHANNELS, NAV, SITE } from "@/lib/site";

// The header is a HUD. It turns dark when a dark section passes under it ([data-surface="dark"]), and on long pages
// it names the section you're reading ([data-hud]), the way an editor shows where your cursor is.
export default function Header() {
  const pathname = usePathname();
  const [dark, setDark] = useState(false);
  const [hud, setHud] = useState("");
  const [scrolled, setScrolled] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const darks = Array.from(document.querySelectorAll<HTMLElement>('[data-surface="dark"]'));
    const huds = Array.from(document.querySelectorAll<HTMLElement>("[data-hud]"));
    let raf = 0;
    const update = () => {
      raf = 0;
      const y = 34; // the header's middle line
      setDark(darks.some((el) => {
        const r = el.getBoundingClientRect();
        return r.top <= y && r.bottom >= y;
      }));
      const mid = window.innerHeight * 0.4;
      let label = "";
      for (const el of huds) {
        const r = el.getBoundingClientRect();
        if (r.top <= mid && r.bottom >= mid) label = el.dataset.hud ?? "";
      }
      setHud(label);
      setScrolled(window.scrollY > 8);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(raf);
    };
  }, [pathname]);

  // close the menu on navigation
  useEffect(() => {
    dialog.current?.close();
  }, [pathname]);

  const open = () => dialog.current?.showModal();
  const close = () => dialog.current?.close();
  const isActive = (href: string) => pathname === href || pathname.startsWith(href + "/");

  return (
    <header className={`site-header${dark ? " is-dark" : ""}${scrolled ? " is-scrolled" : ""}`}>
      <div className="container site-header-inner">
        <Link href="/" className="brand" aria-label={`${SITE.name}, home`}>
          <Mark />
          <Wordmark />
        </Link>

        <p className="hud mono" aria-hidden="true">
          <span key={hud} className="hud-text">{hud ? `// ${hud}` : ""}</span>
        </p>

        <nav className="nav" aria-label="Main">
          <ul>
            {NAV.map((n) => (
              <li key={n.href}>
                <Link href={n.href} aria-current={isActive(n.href) ? "page" : undefined}>
                  {n.label}
                </Link>
              </li>
            ))}
          </ul>
          <a className="btn btn-sm btn-accent" href={SITE.youtube.subscribe} target="_blank" rel="noopener noreferrer">
            Subscribe
          </a>
        </nav>

        <button ref={toggle} type="button" className="menu-toggle" onClick={open} aria-haspopup="dialog">
          <Icon name="menu" size={22} />
          <span className="sr-only">Open menu</span>
        </button>
      </div>

      <dialog ref={dialog} className="menu surface-ink" aria-label="Menu" onClose={() => toggle.current?.focus()}>
        <div className="menu-top container">
          <Link href="/" className="brand" onClick={close} aria-label={`${SITE.name}, home`}>
            <Mark />
            <Wordmark />
          </Link>
          <button type="button" className="menu-toggle" onClick={close} autoFocus>
            <Icon name="close" size={22} />
            <span className="sr-only">Close menu</span>
          </button>
        </div>
        <nav className="menu-nav container" aria-label="Main">
          <ol>
            {NAV.map((n, i) => (
              <li key={n.href}>
                <Link href={n.href} onClick={close} aria-current={isActive(n.href) ? "page" : undefined}>
                  <span className="mono menu-n">0{i + 1}</span>
                  <span className="menu-label">{n.label}</span>
                  <span className="menu-hint">{n.hint}</span>
                </Link>
              </li>
            ))}
          </ol>
        </nav>
        <div className="menu-foot container">
          {CHANNELS.map((c) => (
            <a key={c.name} href={c.href} target="_blank" rel="noopener noreferrer">
              <Icon name={c.name === "YouTube" ? "youtube" : "instagram"} /> {c.handle}
            </a>
          ))}
        </div>
      </dialog>
    </header>
  );
}
