import type { Metadata } from "next";
import { Invite } from "@/components/studio/SignIn";

export const metadata: Metadata = { title: "Join the studio" };

export default function Page() {
  return <Invite />;
}
