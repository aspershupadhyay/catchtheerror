"use client";

import { usePathname, useRouter } from "next/navigation";
import { startTransition, useEffect } from "react";
import { inside, ready, serveFromHere } from "@/lib/nav";

/** somebody asked for a page from code and not with a link: dispatchEvent(new CustomEvent("cte:go", { detail: "/learn" })) */
export const goTo = (href: string) => void dispatchEvent(new CustomEvent("cte:go", { detail: href }));

const SOON = 60; // ms on a link that count as pointing at it, and not as passing over it
const PATIENCE = 4000; // ms to wait for a page's file before the browser loads the page itself

// The menu bar is another one on another kind of page, so what's going on is kept here and not in it.
let serving = false;
let here = "";
let arrived: (() => void) | null = null;

/**
 * Turns every ordinary link on the site into a page change in place (lib/nav.ts). It's one listener on the document, so a link in a lesson is
 * as light as a link can be, and works without any of this. The menu bar uses it (components/Header.tsx), because every page has one.
 */
export function useNavigator() {
  const router = useRouter();
  const path = usePathname();

  useEffect(() => {
    here = path;
    arrived?.();
    arrived = null;
    // where most people go next is fetched while there's nothing else to do. Not for somebody who has asked their browser to save data
    if ((navigator as { connection?: { saveData?: boolean } }).connection?.saveData) return;
    const later = window.requestIdleCallback ?? ((f: () => void) => window.setTimeout(f, 1500));
    const id = later(() => {
      for (const a of document.querySelectorAll<HTMLAnchorElement>("a[data-soon]")) {
        const to = inside(a);
        if (to) void ready(to.pathname);
      }
    });
    return () => (window.cancelIdleCallback ?? clearTimeout)(id);
  }, [path]);

  useEffect(() => {
    if (!serving) serveFromHere();
    serving = true;
    let turn = 0;
    let timer = 0;

    const leave = () => {
      dispatchEvent(new Event("cte:leave")); // an open picture goes back to its place, and a running program ends
      for (const d of document.querySelectorAll<HTMLDialogElement>("dialog[open]")) d.close();
    };
    // Back and Forward are the router's own. It draws at once, so this has to be heard before it does ("true", below)
    const back = () => {
      turn++;
      if (location.pathname !== here) leave();
    };

    const go = async (to: URL) => {
      const mine = ++turn;
      const href = to.pathname + to.search + to.hash;
      const page = await Promise.race([ready(to.pathname), new Promise<null>((r) => setTimeout(r, PATIENCE, null))]);
      if (mine !== turn) return; // another link was pressed since
      if (!page) return location.assign(href);
      leave();
      const change = () =>
        new Promise<void>((done) => {
          arrived = done;
          startTransition(() => router.push(href));
          setTimeout(done, 1000); // the picture of the old page is never held longer than this
        });
      if (document.startViewTransition && !matchMedia("(prefers-reduced-motion: reduce)").matches) document.startViewTransition(change).finished.catch(() => null);
      else void change();
    };

    const linkOf = (e: Event) => inside((e.target as Element | null)?.closest?.("a"));
    const press = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const to = linkOf(e);
      if (!to) return;
      e.preventDefault();
      void go(to);
    };
    const point = (e: PointerEvent) => {
      clearTimeout(timer);
      const to = linkOf(e);
      if (to) timer = window.setTimeout(() => void ready(to.pathname), e.pointerType === "mouse" ? SOON : 0);
    };
    const near = (e: Event) => {
      const to = linkOf(e);
      if (to) void ready(to.pathname);
    };
    const asked = (e: Event) => void go(new URL((e as CustomEvent<string>).detail, location.href));

    document.addEventListener("click", press);
    document.addEventListener("pointerover", point, { passive: true });
    document.addEventListener("pointerdown", near, { passive: true });
    document.addEventListener("focusin", near);
    addEventListener("cte:go", asked);
    addEventListener("popstate", back, true);
    return () => {
      clearTimeout(timer);
      document.removeEventListener("click", press);
      document.removeEventListener("pointerover", point);
      document.removeEventListener("pointerdown", near);
      document.removeEventListener("focusin", near);
      removeEventListener("cte:go", asked);
      removeEventListener("popstate", back, true);
    };
  }, [router]);
}
