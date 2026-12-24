"use client";

import type { ComponentProps } from "react";
import { kept } from "@/lib/once";

/** An element whose inside is markup from lib/once.ts. In the browser it's already there, and React is told to leave it as it is. */
export default function Once({ k, as: Tag = "div", ...rest }: { k: string; as?: "div" | "svg" | "ul" | "span" } & Omit<ComponentProps<"div">, "children" | "dangerouslySetInnerHTML"> & { viewBox?: string }) {
  const html = typeof window === "undefined" ? kept(k) : "";
  const T = Tag as "div";
  return <T {...rest} suppressHydrationWarning dangerouslySetInnerHTML={{ __html: html }} />;
}
