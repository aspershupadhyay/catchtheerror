import { PAGES } from "@/lib/courses";
import { ogCard, OG_SIZE } from "@/lib/og";
import { lessonCard } from "@/lib/pictures/lesson";

export const dynamic = "force-static";
export const size = OG_SIZE;
export const contentType = "image/png";
export const alt = "A free lesson from Catch the Error";
export const generateStaticParams = () => PAGES.map((l) => ({ course: l.course.slug, lesson: l.slug }));

export default async function Image({ params }: { params: Promise<{ course: string; lesson: string }> }) {
  const p = await params;
  const l = PAGES.find((x) => x.slug === p.lesson)!;
  return ogCard(l.title, l.line, lessonCard(l));
}
