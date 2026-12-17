import type { Metadata } from "next";
import { Activity } from "@/components/studio/People";
import Shell from "@/components/studio/Shell";

export const metadata: Metadata = { title: "Activity" };

export default function Page() {
  return (
    <Shell>
      <Activity />
    </Shell>
  );
}
