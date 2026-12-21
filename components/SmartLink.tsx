"use client";

import NextLink from "next/link";
import { useRouter } from "next/navigation";
import type { ComponentProps } from "react";

// The site's link. next/link downloads every page whose link scrolls into view: one scroll of the home page was about 30
// Worker requests for pages nobody opened. This one loads a page when someone shows they mean to open it: hover, focus
// or touch. The menu bar (components/Header.tsx) keeps next/link, so its few pages are always ready.

const warmed = new Set<string>();

export default function Link({ href, onPointerEnter, onFocus, onTouchStart, ...rest }: ComponentProps<typeof NextLink>) {
  const router = useRouter();
  const warm = () => {
    const page = String(href).split("#")[0];
    if (!page.startsWith("/") || warmed.has(page)) return;
    warmed.add(page);
    router.prefetch(page);
  };
  return (
    <NextLink
      href={href}
      prefetch={false}
      {...rest}
      onPointerEnter={(e) => {
        warm();
        onPointerEnter?.(e);
      }}
      onFocus={(e) => {
        warm();
        onFocus?.(e);
      }}
      onTouchStart={(e) => {
        warm();
        onTouchStart?.(e);
      }}
    />
  );
}
