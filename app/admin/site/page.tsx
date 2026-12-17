import type { Metadata } from "next";
import SiteSettings from "@/components/studio/SiteSettings";
import Shell from "@/components/studio/Shell";

export const metadata: Metadata = { title: "Site" };

export default function Page() {
  return (
    <Shell>
      <SiteSettings />
    </Shell>
  );
}
