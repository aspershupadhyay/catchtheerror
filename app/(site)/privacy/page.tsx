import type { Metadata } from "next";
import { ACCOUNTS, EMAIL, LegalPage } from "@/components/Legal";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "What Instagram data our studio touches and why, and what this website does and doesn't do: no cookies, no ads, and visits counted without knowing who you are.",
  alternates: { canonical: "/privacy" },
};

export default function Page() {
  return (
    <LegalPage title="Privacy Policy" updated="December 25, 2026">
      <p>Catch the Error makes short videos and lessons on AI and tech. We also run the Instagram account {ACCOUNTS[1]}. Behind both is a small private studio we built ourselves: it publishes our videos and helps us answer the people who write to us. It isn&rsquo;t a product, and nobody else can sign up to it. This page explains what Instagram data it touches, and why. The last section covers this website.</p>

      <h2>What we receive</h2>
      <p>When you comment on one of our posts, send us a direct message, reply to our story, mention us in your story or open one of our ig.me links, Instagram passes that event to us through its official API. That includes your Instagram username or ID, what you wrote, which post it was on and when. If you message us, Instagram may also share your public name and profile picture.</p>

      <h2>What we do with it</h2>
      <ul>
        <li>Send you what you asked for, like the link from a video after you comment a keyword.</li>
        <li>Answer your messages ourselves, with the whole conversation in one place.</li>
        <li>Count, in total, how many people asked for and opened each link, so we know what&rsquo;s useful.</li>
        <li>If you send us your email address, send you what you signed up for, and nothing else.</li>
      </ul>
      <p>We don&rsquo;t sell your data, don&rsquo;t use it for ads, and don&rsquo;t share it with anyone except the services our studio runs on.</p>

      <h2>Where it lives</h2>
      <p>On Cloudflare (the studio and its storage) and Neon (its database), under our own accounts. Only the two of us who run these channels can see it.</p>

      <h2>How long we keep it</h2>
      <p>Conversations and comment history: as long as they help us answer you, and never more than 12 months. Email addresses: until you ask us to remove them.</p>

      <h2>Your choices</h2>
      <p>You can have everything we hold about you deleted at any time: <a href="/data-deletion">here&rsquo;s how</a>. Reply &ldquo;stop&rdquo; to any automatic message and you won&rsquo;t get another. You can also block or restrict the account on Instagram.</p>

      <h2>This website</h2>
      <p>catchtheerror.com is a set of static pages served by Cloudflare. It doesn&rsquo;t set cookies and doesn&rsquo;t use ad pixels. Everything on a page comes from us, except for one small script from Cloudflare that counts visits, and a paper you open in our reader, which comes from arXiv. Like any web host, Cloudflare processes your IP address and basic request details to deliver pages and protect the site from attacks; we don&rsquo;t receive or keep logs that identify you.</p>
      <p>We count visits with Cloudflare Web Analytics, so that we know which lessons people read. When you open a page, its script tells Cloudflare which page it is, which site you came from, which country you&rsquo;re in, what kind of device, browser and operating system you use, and how fast the page was. It sets no cookies, keeps nothing in your browser, and doesn&rsquo;t follow you to other sites. What we see is totals, never a person. If your browser blocks the script, everything here still works.</p>
      <p>Lesson progress (which lessons you&rsquo;ve marked done) and your light or dark theme choice are saved in your own browser&rsquo;s storage and never sent to us. Search runs in your browser too: what you type isn&rsquo;t sent anywhere. So does the Python behind the Run buttons: your programs never leave your device. Clearing your browser&rsquo;s site data removes it. Links to YouTube, Instagram and the sources we cite take you to other sites with their own policies.</p>

      <p>When you open a paper in the reader on our Papers pages, your browser asks arXiv (arxiv.org) for it directly, so arXiv sees your IP address and basic request details, as it would if you visited it. The papers you save, what you highlight, your notes and how far you&rsquo;ve read stay in your browser&rsquo;s storage and are never sent to us or to arXiv. So does a copy of the last few papers you opened, so that they open at once the next time.</p>

      <h2>Contact</h2>
      <p>
        Write to <a href={`mailto:${EMAIL}`}>{EMAIL}</a>, or send a direct message to {ACCOUNTS.join(" or ")} on Instagram.
      </p>
    </LegalPage>
  );
}
