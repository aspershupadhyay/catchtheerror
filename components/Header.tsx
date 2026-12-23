"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef } from "react";
import { Icon } from "@/components/Icon";
import { Wordmark } from "@/components/Logo";
import Search, { useSearchShortcut } from "@/components/Search";
import ThemeSwitch from "@/components/ThemeSwitch";
import { NAV, SITE } from "@/lib/site";

// The top of every page: the name, three places to go, search and light or dark. It scrolls away with the page. Phones find
// search and the theme in the footer, or in the list of lessons beside a lesson. Search opens from anywhere with ⌘K, "/" or
// the cte:search event.

export default function Header() {
  const path = usePathname().replace(/\/$/, "") || "/";
  const dialog = useRef<HTMLDialogElement>(null);
  const open = useCallback(() => {
    if (!dialog.current?.open) dialog.current?.showModal();
  }, []);
  useSearchShortcut(open);
  useEffect(() => {
    addEventListener("cte:search", open);
    return () => removeEventListener("cte:search", open);
  }, [open]);
  useEffect(() => dialog.current?.close(), [path]);
  // pressed before this was running (lib/theme.ts): open it now. After the line above, which would close it again
  useEffect(() => {
    const d = document.documentElement.dataset;
    d.ready = "";
    if (d.asked === undefined) return;
    delete d.asked;
    open();
  }, [open]);

  return (
    <header className="site-bar">
      <Link href="/" className="logo" aria-label={`${SITE.name}, home`}>
        <Wordmark />
      </Link>
      <nav aria-label="Main">
        <ul>
          {NAV.map((n) => (
            <li key={n.href}>
              <Link href={n.href} aria-current={path === n.href || path.startsWith(`${n.href}/`) ? "page" : undefined}>
                {n.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
      <div className="tools">
        <button type="button" data-search onClick={open} aria-label="Search">
          <Icon name="search" size={21} />
        </button>
        <ThemeSwitch />
      </div>
      <Search dialog={dialog} />
    </header>
  );
}
