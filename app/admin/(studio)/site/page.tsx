import type { Metadata } from "next";
import SiteSettings from "@/components/studio/SiteSettings";

export const metadata: Metadata = { title: "Site" };

export default function Page() {
  return <SiteSettings />;
}
