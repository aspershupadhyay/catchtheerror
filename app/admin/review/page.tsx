import type { Metadata } from "next";
import Review from "@/components/studio/Review";
import Shell from "@/components/studio/Shell";

export const metadata: Metadata = { title: "Review" };

export default function Page() {
  return (
    <Shell>
      <Review />
    </Shell>
  );
}
