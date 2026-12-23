import Link from "@/components/SmartLink";
import copy from "@/content/words.json";
import type { Term } from "@/lib/glossary";

export type LessonTerm = Term & { /** the lesson that teaches it, if that isn't this one */ href?: string };

/** The lesson's own glossary, at its end: every word you needed, in the order they came up. */
export default function Words({ terms }: { terms: LessonTerm[] }) {
  if (!terms.length) return null;
  return (
    <section className="rd-words" aria-labelledby="words">
      <h2 id="words">{copy.lesson.words}</h2>
      <dl>
        {terms.map((t) => (
          <div key={t.id}>
            <dt>{t.href ? <Link href={t.href}>{t.term}</Link> : t.term}</dt>
            <dd>{t.def}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
