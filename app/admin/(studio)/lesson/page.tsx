import type { Metadata } from "next";
import LessonEditor from "@/components/studio/LessonEditor";

export const metadata: Metadata = { title: "Lesson" };

export default function Page() {
  return <LessonEditor />;
}
