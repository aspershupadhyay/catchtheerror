import type { ReactNode } from "react";
import { splitRaised } from "@/lib/mdx/raised.mjs";

/** Text from a lesson's settings (a question, an answer, a big number), with raised digits set as superscripts. */
export default function Raised({ children }: { children: ReactNode }) {
  if (typeof children !== "string") return children;
  // `code` in a question or an answer is set as code
  return children.split(/`([^`]+)`/).map((part, k) =>
    k % 2 ? <code key={k}>{part}</code> : splitRaised(part).map((p, i) => (p.up ? <sup key={`${k}-${i}`}>{p.text}</sup> : p.text)),
  );
}
