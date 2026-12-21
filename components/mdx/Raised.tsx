import type { ReactNode } from "react";
import { splitRaised } from "@/lib/mdx/raised.mjs";

/** Text from a lesson's settings (a question, an answer, a big number), with raised digits set as superscripts. */
export default function Raised({ children }: { children: ReactNode }) {
  if (typeof children !== "string") return children;
  return splitRaised(children).map((p, i) => (p.up ? <sup key={i}>{p.text}</sup> : p.text));
}
