import { Icon } from "@/components/Icon";
import Once from "@/components/Once";
import { keep } from "@/lib/once";
import { readHref } from "@/lib/papers";

type Props = { id: string; title: string; by: string; when: string; org?: string; topic: string; sheet: string; votes?: number; date?: string; heading?: "h3" | "h4" };

/** One paper in the grid: when, where you've got to in it, its sheet, what it's called, who wrote it and where. The whole card opens it. */
export default function PaperCard({ id, title, by, when, org, topic, sheet, votes, date, heading: Title = "h3" }: Props) {
  return (
    <li className="pcard" data-paper={id} data-find={`${title} ${by} ${org ?? ""} ${topic} ${id}`.toLowerCase()} data-topic={topic} data-votes={votes} data-date={date}>
      <div className="pcard-top">
        <span>{when}</span>
        <span className="pcard-mine">
          <span data-progress />
          <button type="button" data-save={id} aria-pressed="false" aria-label={`Save ${title}`}>
            <Icon name="bookmark" size={17} />
          </button>
        </span>
      </div>
      <Once k={keep(sheet)} className="pcard-sheet" />
      <Title>
        {/* a whole page load: only the reader may ask arXiv for anything (scripts/csp.mjs) */}
        <a href={readHref(id)} data-load="">
          {title}
        </a>
      </Title>
      <p className="pcard-foot">
        <span className="pcard-by">
          <Icon name="person" size={15} />
          <span>{by}</span>
        </span>
        {org ? <span className="pcard-org">{org}</span> : null}
      </p>
    </li>
  );
}
