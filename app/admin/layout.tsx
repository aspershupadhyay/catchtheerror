import type { Metadata } from "next";

// The studio: where the people who write the library sign in and edit it, and where Claude is connected. Its pages
// are static shells; everything they show comes from the Worker's API after sign-in (worker/studio). Never indexed.
export const metadata: Metadata = {
  title: { default: "Studio", template: "%s · Studio" },
  robots: { index: false, follow: false, nocache: true },
};

export default function StudioLayout({ children }: { children: React.ReactNode }) {
  return <div className="min-h-svh bg-desk text-ink">{children}</div>;
}
