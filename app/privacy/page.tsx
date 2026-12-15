import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Privacy",
  description: "No cookies, no analytics, no trackers. What this site does and doesn't do with your data.",
  alternates: { canonical: "/privacy" },
};

export default function Privacy() {
  return (
    <section className="wrap pb-8 pt-12 md:pt-20">
      <div className="mx-auto max-w-[760px]">
        <p className="label">privacy · the short version</p>
        <h1 className="head mt-8 text-display">
          No cookies.
          <br />
          <span className="pen-note tracking-normal">No trackers.</span>
        </h1>
        <div className="prose mt-10 rounded-xl bg-sheet p-6 shadow-paper ring-1 ring-line sm:p-10 [&>h2:first-of-type]:mt-10">
          <p>
            This site is a set of static pages. It doesn't set cookies, doesn't run analytics, doesn't use ad pixels,
            and doesn't load fonts, scripts or images from anyone else.
          </p>
          <h2>Videos</h2>
          <p>
            Video pages show a still image we host ourselves. Nothing is loaded from YouTube until you press play. When
            you do, the video plays from <code>youtube-nocookie.com</code>, Google's privacy-enhanced player, and
            Google's privacy policy applies to that player.
          </p>
          <h2>Hosting</h2>
          <p>
            The site is served by Cloudflare. Like any web host, Cloudflare processes your IP address and basic request
            details to deliver pages and protect the site from attacks. We don't receive or keep logs that identify
            you.
          </p>
          <h2>Links out</h2>
          <p>
            Links to YouTube, Instagram, and the sources we cite take you to other sites with their own policies. We open them
            without passing on your browsing context.
          </p>
          <h2>If this changes</h2>
          <p>
            If we ever add anything that touches your data (a newsletter, say), this page will say exactly what, before it
            goes live. Questions? Ask us on any of our <Link href="/about">channels</Link>.
          </p>
        </div>
      </div>
    </section>
  );
}
