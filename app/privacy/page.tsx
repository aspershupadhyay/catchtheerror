import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Privacy",
  description: "No cookies, no analytics, no trackers. What this site does and doesn't do with your data.",
  alternates: { canonical: "/privacy" },
};

export default function Privacy() {
  return (
    <section className="page-head surface-paper legal" data-hud="privacy">
      <div className="container">
        <p className="eyebrow mono">privacy / the short version</p>
        <h1 className="page-title">
          No cookies.
          <br />
          <em>No trackers.</em>
        </h1>
        <div className="prose legal-body">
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
