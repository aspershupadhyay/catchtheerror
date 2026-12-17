import type { Metadata } from "next";
import { Forgot } from "@/components/studio/SignIn";

export const metadata: Metadata = { title: "Forgot your password" };

export default function Page() {
  return <Forgot />;
}
