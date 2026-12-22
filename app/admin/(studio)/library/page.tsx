import type { Metadata } from "next";
import LibrarySettings from "@/components/studio/LibrarySettings";

export const metadata: Metadata = { title: "Fields and goals" };

export default function Page() {
  return <LibrarySettings />;
}
