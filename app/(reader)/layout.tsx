import { departure, newsreader } from "@/app/fonts";
import Header from "@/components/Header";
import { libraryNav } from "@/lib/nav";
import "@/styles/reader.css";

// Lesson pages: the site's menu bar over the chapter reader (components/reader), without the footer. The reader's
// two fonts load only here.
export default function ReaderLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className={`${newsreader.variable} ${departure.variable}`}>
      <a
        href="#rd-article"
        className="fixed left-4 top-3 z-[100] -translate-y-[200%] rounded-sm bg-ink px-4 py-2 font-medium text-desk transition-transform focus-visible:translate-y-0"
      >
        Skip to the lesson
      </a>
      <Header nav={libraryNav()} />
      {children}
    </div>
  );
}
