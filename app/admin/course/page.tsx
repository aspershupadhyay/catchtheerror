import type { Metadata } from "next";
import CourseEditor from "@/components/studio/CourseEditor";
import Shell from "@/components/studio/Shell";

export const metadata: Metadata = { title: "Course" };

export default function Page() {
  return (
    <Shell>
      <CourseEditor />
    </Shell>
  );
}
