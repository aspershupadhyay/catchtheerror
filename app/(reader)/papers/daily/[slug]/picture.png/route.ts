import { ROOM, sheet } from "@/lib/drawings";
import { explained, explainedBySlug } from "@/lib/explained";
import { ogCard } from "@/lib/og";

// What people see when they share an explained paper: its name, its line and its own small drawing. A file with a plain address, and not an
// opengraph-image, because the page's structured data names it too.
export const dynamic = "force-static";
export const dynamicParams = false;
export const generateStaticParams = () => explained().map((p) => ({ slug: p.slug }));

export async function GET(_: Request, { params }: { params: Promise<{ slug: string }> }) {
  const p = explainedBySlug((await params).slug)!;
  const { marks, top, height } = sheet(p.drawings.card.wide, `${p.slug}/card`);
  return ogCard(p.title, p.line, { marks, box: [0, top, ROOM.card, height] });
}
