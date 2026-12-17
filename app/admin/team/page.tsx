import type { Metadata } from "next";
import { Team } from "@/components/studio/People";
import Shell from "@/components/studio/Shell";

export const metadata: Metadata = { title: "Team" };

export default function Page() {
  return (
    <Shell>
      <Team />
    </Shell>
  );
}
