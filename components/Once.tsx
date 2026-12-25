"use client";

import { useLayoutEffect, useRef, useState, type ComponentProps } from "react";
import { markup } from "@/lib/nav";
import { kept } from "@/lib/once";

type Props = { k: string; as?: "div" | "svg" | "ul" | "span" } & Omit<ComponentProps<"div">, "children" | "dangerouslySetInnerHTML" | "ref"> & { viewBox?: string };

/**
 * An element whose inside is markup from lib/once.ts. On the first page it's in the HTML already, and React is told to leave it as it is. On a
 * page that was changed to in place, it came with the page's file (lib/nav.ts).
 */
export default function Once(props: Props) {
  return <Piece key={props.k} {...props} />;
}

function Piece({ k, as: Tag = "div", ...rest }: Props) {
  const [html] = useState(() => (typeof window === "undefined" ? kept(k) : (markup.get(k) ?? "")));
  const el = useRef<HTMLDivElement>(null);
  // when the page goes, what was only in its HTML is kept, for somebody who comes back to it
  useLayoutEffect(() => {
    const me = el.current;
    return () => {
      if (me && !markup.has(k)) markup.set(k, me.innerHTML);
    };
  }, [k]);
  const T = Tag as "div";
  return <T {...rest} ref={el} data-once={k} suppressHydrationWarning dangerouslySetInnerHTML={{ __html: html }} />;
}
