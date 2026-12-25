import Link from "@/components/SmartLink";
import copy from "@/content/words.json";

/** Research papers or the daily one: two pages, side by side under the title. */
export default function Tabs({ on }: { on: "research" | "daily" }) {
  return (
    <nav aria-label="Papers" className="ptabs">
      <Link href="/papers" aria-current={on === "research" ? "page" : undefined}>
        {copy.papers.tabs[0]}
      </Link>
      <Link href="/papers/daily" aria-current={on === "daily" ? "page" : undefined}>
        {copy.papers.tabs[1]}
      </Link>
    </nav>
  );
}
