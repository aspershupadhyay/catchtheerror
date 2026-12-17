import { departure, newsreader } from "@/app/fonts";
import "@/styles/reader.css";

// Lesson pages: the chapter reader alone, without the site's menu bar and footer (components/reader). Its two fonts
// load only here.
export default function ReaderLayout({ children }: { children: React.ReactNode }) {
  return <div className={`${newsreader.variable} ${departure.variable}`}>{children}</div>;
}
