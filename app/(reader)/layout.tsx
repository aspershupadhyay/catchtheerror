import "@/styles/reader.css";
import "@/styles/kit.css";

// Lesson pages bring their own frame (see [lesson]/page.tsx): a lesson you play has the menu and the footer, a lesson
// you read has the chapter reader.
export default function LessonLayout({ children }: { children: React.ReactNode }) {
  return children;
}
