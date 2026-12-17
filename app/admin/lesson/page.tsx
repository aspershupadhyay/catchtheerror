import type { Metadata } from "next";
import LessonEditor from "@/components/studio/LessonEditor";
import Shell from "@/components/studio/Shell";

export const metadata: Metadata = { title: "Lesson" };

export default function Page() {
  return (
    <Shell wide>
      <LessonEditor />
    </Shell>
  );
}
