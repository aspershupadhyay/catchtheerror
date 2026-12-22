import Link from "@/components/SmartLink";
import type { GOALS } from "@/lib/plan";

// The reasons somebody might be here, each with its courses in the order to take them (content/library.json).

export default function Goals({ goals }: { goals: typeof GOALS }) {
  return (
    <ul className="goals">
      {goals.map((g) => (
        <li key={g.slug}>
          <div>
            <h3>{g.title}</h3>
            <p>{g.text}</p>
          </div>
          <ol>
            {g.courses.map((c) => (
              <li key={c.slug}>
                <Link href={c.href} data-open={c.open || undefined}>
                  {c.title}
                </Link>
              </li>
            ))}
          </ol>
        </li>
      ))}
    </ul>
  );
}
