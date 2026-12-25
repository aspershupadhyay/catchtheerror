import { Wordmark } from "@/components/Logo";
import Link from "@/components/SmartLink";
import { SITE } from "@/lib/site";

// The list down the left of a paper, where a lesson has its course: the other papers, under the field each is in.

export type Group = { title: string; items: { href: string; title: string; current?: boolean }[] };

/** what a paper is called in a list: its name, without what comes after the colon */
export function shortTitle(t: string) {
  const [head] = t.split(/:\s/);
  if (head !== t && head.length >= 3 && head.length <= 40) return head;
  return t.length <= 48 ? t : `${t.slice(0, t.lastIndexOf(" ", 46))} …`;
}

/** `load`: a paper is opened as a whole page, so that it may ask arXiv for itself (scripts/csp.mjs) */
export default function PaperRail({ groups, label, load }: { groups: Group[]; label: string; load?: boolean }) {
  return (
    <div className="rail">
      <Link href="/" className="rail-logo" aria-label={`${SITE.name}, home`}>
        <Wordmark />
      </Link>
      <nav aria-label={label}>
        {groups.map((g, n) => (
          <div key={g.title}>
            <p id={`field-${n}`}>{g.title}</p>
            <ul aria-labelledby={`field-${n}`}>
              {g.items.map((p) => (
                <li key={p.href}>
                  <Link href={p.href} data-load={load ? "" : undefined} aria-current={p.current ? "page" : undefined}>
                    {p.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </nav>
    </div>
  );
}
