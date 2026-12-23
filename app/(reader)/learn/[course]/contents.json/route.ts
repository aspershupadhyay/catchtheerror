import { railOf } from "@/lib/rail";
import { PLANS } from "@/lib/plan";

// Every part of a course with its lessons, for the list beside a lesson: a lesson's page only carries the part it's in, and the first
// other part somebody opens fetches this.
export const dynamic = "force-static";
export const dynamicParams = false;
export const generateStaticParams = () => PLANS.filter((p) => p.open).map((p) => ({ course: p.slug }));

export async function GET(_: Request, { params }: { params: Promise<{ course: string }> }) {
  const { course } = await params;
  return Response.json(railOf(PLANS.find((p) => p.slug === course)!).parts.map((p) => p.lessons));
}
