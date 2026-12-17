import type { Metadata } from "next";
import Contents from "@/components/studio/Contents";

export const metadata: Metadata = { title: { absolute: "Studio · catch the error" } };

export default function Page() {
  return <Contents />;
}
