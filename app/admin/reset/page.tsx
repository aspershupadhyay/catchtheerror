import type { Metadata } from "next";
import { Reset } from "@/components/studio/SignIn";

export const metadata: Metadata = { title: "Reset your password" };

export default function Page() {
  return <Reset />;
}
