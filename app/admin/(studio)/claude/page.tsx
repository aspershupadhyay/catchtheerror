import type { Metadata } from "next";
import { ConnectClaude } from "@/components/studio/Account";

export const metadata: Metadata = { title: "Connect Claude" };

export default function Page() {
  return <ConnectClaude />;
}
