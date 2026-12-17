import type { Metadata } from "next";
import { Connect } from "@/components/studio/Account";

export const metadata: Metadata = { title: "Connect an app" };

export default function Page() {
  return <Connect />;
}
