import { slipParts } from "@/lib/dig/words";

// What the AI said, always on a slip of paper, with the red caret from our logo under whatever's wrong. The course,
// the home page and every lesson use this one component, so the site corrects itself the same way everywhere.
export function SlipLine({ says, className = "" }: { says: string; className?: string }) {
  const parts = slipParts(says);
  return (
    <p className={`slip ${parts.some((p) => p.wrong) ? "" : "fine"} ${className}`}>
      {parts.map((p, i) => (p.wrong ? <u key={i}>{p.text}</u> : p.text))}
    </p>
  );
}
