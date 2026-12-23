import { LESSONS } from "@/lib/courses";
import { lessonPicture } from "@/lib/pictures/lesson";

export const dynamic = "force-static";
export const dynamicParams = false;

// Every lesson's picture as a file, for the cards in the contents lists (components/site/Peek.tsx). They're put into the page,
// not shown as images: the page's own pens and font colour them, by day and by night.
export const generateStaticParams = () => LESSONS.map((l) => ({ file: `${l.slug}.svg` }));

export async function GET(_: Request, { params }: { params: Promise<{ file: string }> }) {
  const slug = (await params).file.replace(/\.svg$/, "");
  const { box, inner } = lessonPicture(LESSONS.find((l) => l.slug === slug)!);
  return new Response(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${box}">${inner}</svg>`, { headers: { "Content-Type": "image/svg+xml" } });
}
