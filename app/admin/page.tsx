import type { Metadata } from "next";
import Contents from "@/components/studio/Contents";
import Shell from "@/components/studio/Shell";

export const metadata: Metadata = { title: { absolute: "Studio · catch the error" } };

export default function Page() {
  return (
    <Shell>
      <Contents />
    </Shell>
  );
}
