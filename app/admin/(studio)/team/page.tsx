import type { Metadata } from "next";
import { Team } from "@/components/studio/People";

export const metadata: Metadata = { title: "Team" };

export default function Page() {
  return <Team />;
}
