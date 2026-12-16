import type { Metadata } from "next";
import { ACCOUNTS, LegalPage } from "@/components/Legal";

export const metadata: Metadata = {
  title: "Terms of Service",
  description: "The terms for catchtheerror.com and the messages you get from our Instagram accounts.",
  alternates: { canonical: "/terms" },
};

export default function Page() {
  return (
    <LegalPage title="Terms of Service" updated="November 12, 2026">
      <p>These terms cover catchtheerror.com and the messages you get from {ACCOUNTS.join(" and ")} on Instagram.</p>

      <h2>Automatic replies</h2>
      <p>Comment a keyword on one of our videos, message us or open one of our links, and you may get an automatic direct message with what you asked for. We keep it to a few messages a day for any one person, follow Instagram&rsquo;s rules on when we can write, and a real person can step into the conversation at any point. Reply &ldquo;stop&rdquo;, or block the account, and you won&rsquo;t hear from us again.</p>

      <h2>Links we send</h2>
      <p>The links in our messages point to the tools, papers and videos we talk about. They pass through a short link of ours so we can count how many people open them. We don&rsquo;t control the sites they lead to.</p>

      <h2>What we say</h2>
      <p>Our videos are commentary and explanation, made carefully and with sources, but they aren&rsquo;t professional, financial or legal advice. If we get something wrong, tell us: catching errors is the whole point.</p>

      <h2>Your data</h2>
      <p>How we handle it is in the <a href="/privacy">Privacy Policy</a>, and you can have it deleted at any time: <a href="/data-deletion">Delete your data</a>.</p>

      <h2>Changes</h2>
      <p>If these terms change, the date at the top changes with them.</p>
    </LegalPage>
  );
}
