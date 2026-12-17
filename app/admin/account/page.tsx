import type { Metadata } from "next";
import Account from "@/components/studio/Account";
import Shell from "@/components/studio/Shell";

export const metadata: Metadata = { title: "Account" };

export default function Page() {
  return (
    <Shell>
      <Account />
    </Shell>
  );
}
