"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef } from "react";
import { Icon } from "@/components/Icon";
import { Wordmark } from "@/components/Logo";
import Search, { useSearchShortcut } from "@/components/Search";
import ThemeSwitch from "@/components/ThemeSwitch";
import game from "@/content/game.json";
import type { PlayedLessons } from "@/lib/nav";
import { NAV, SITE } from "@/lib/site";

// The top of every page, drawn straight onto whatever's there: no bar, no background, and it scrolls away. On a lesson
// you play, the menu gives way to where you are and the way to the notes. Phones find search and the theme in the
// footer, or in the list of lessons beside one you read. Search opens from anywhere with ⌘K, "/" or the cte:search event.

export default function Header({ played }: { played: PlayedLessons }) {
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

  const playing = played[path];
  return (
    <header className={path === "/about" ? "site-bar sunset" : "site-bar"}>
      <Link href="/" className="logo" aria-label={`${SITE.name}, home`}>
        <Wordmark />
      </Link>
      {playing ? (
        <>
          <p className="fix">{game[playing].where}</p>
          <a className="skip" href="#notes">
            <span className="before">{game.notes.skip}</span>
            <span className="after">{game.notes.read}</span>
          </a>
        </>
      ) : (
        <>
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
            <button type="button" onClick={open} aria-label="Search">
              <Icon name="search" size={21} />
            </button>
            <ThemeSwitch />
          </div>
        </>
      )}
      <Search dialog={dialog} />
    </header>
  );
}
