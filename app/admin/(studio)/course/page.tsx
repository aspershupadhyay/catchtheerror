import type { Metadata } from "next";
import CourseEditor from "@/components/studio/CourseEditor";

export const metadata: Metadata = { title: "Course" };

export default function Page() {
  return <CourseEditor />;
}
