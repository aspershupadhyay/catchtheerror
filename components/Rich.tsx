import { Fragment, type ReactNode } from "react";

// Renders text from the channel feed as React elements: paragraphs, lists and links. Nothing here touches raw HTML,
// so whatever a description contains is shown as text, never run. Links are only ever http(s) URLs we build.

const LINK =
  /(https?:\/\/[^\s<>"')]+[^\s<>"').,;:!?])|\barXiv[: ]\s?(\d{4}\.\d{4,5})|\b((?:[a-z0-9-]+\.)+(?:com|org|ai|io|dev|net|security|edu|gov|app|md)(?:\/[^\s<>"'),;]*[^\s<>"'),;.:!?])?)/gi;

function safeHref(raw: string) {
  try {
    const u = new URL(raw);
    return u.protocol === "https:" || u.protocol === "http:" ? u.toString() : null;
  } catch {
    return null;
  }
}

export function linkify(text: string): ReactNode[] {
  const out: ReactNode[] = [];
  let last = 0;
  for (const m of text.matchAll(LINK)) {
    const [whole, url, arxiv, bare] = m;
    const href = safeHref(url ?? (arxiv ? `https://arxiv.org/abs/${arxiv}` : `https://${bare}`));
    if (m.index > last) out.push(text.slice(last, m.index));
    if (href) {
      out.push(
        <a key={m.index} href={href} target="_blank" rel="noopener noreferrer nofollow" className="link break-words">
          {whole}
        </a>,
      );
    } else out.push(whole);
    last = m.index + whole.length;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
}

const ITEM = /^\s*(?:[-•✅]|\d+\.)\s+/;

// One block of text: a list if most lines are list items, otherwise a paragraph with line breaks.
export function Block({ text, className }: { text: string; className?: string }) {
  const lines = text.split("\n").map((l) => l.trim()).filter(Boolean);
  const items = lines.filter((l) => ITEM.test(l));
  if (items.length >= 2) {
    const lead = lines.filter((l) => !ITEM.test(l));
    const ordered = /^\s*\d+\./.test(items[0]);
    const List = ordered ? "ol" : "ul";
    return (
      <>
        {lead.length ? <p className={className}>{linkify(lead.join(" "))}</p> : null}
        <List className={`flex flex-col gap-1.5 pl-5 ${ordered ? "list-decimal marker:font-mono marker:text-[0.85em] marker:text-muted" : "list-['+__'] marker:font-mono marker:text-faint"}`}>
          {items.map((l, i) => (
            <li key={i}>{linkify(l.replace(ITEM, ""))}</li>
          ))}
        </List>
      </>
    );
  }
  return (
    <p className={className}>
      {lines.map((l, i) => (
        <Fragment key={i}>
          {i ? <br /> : null}
          {linkify(l)}
        </Fragment>
      ))}
    </p>
  );
}
