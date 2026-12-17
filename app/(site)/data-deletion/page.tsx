import type { Metadata } from "next";
import { ACCOUNTS, EMAIL, LegalPage } from "@/components/Legal";

export const metadata: Metadata = {
  title: "Delete your data",
  description: "How to have everything we hold about you deleted, with one message.",
  alternates: { canonical: "/data-deletion" },
};

export default function Page() {
  return (
    <LegalPage title="Delete your data" updated="November 12, 2026">
      <p>You can have everything we hold about you deleted, any time, with one message.</p>
      <ol>
        <li>Open Instagram and send a direct message to {ACCOUNTS.join(" or ")}.</li>
        <li>
          Write: <strong>delete my data</strong>
        </li>
        <li>You&rsquo;ll get a reply confirming it&rsquo;s done, usually within a minute.</li>
      </ol>
      <p>That removes your messages, the comments of yours we answered, any tags or notes, any email address you sent us, and your name and picture from our records. It can&rsquo;t be undone. Comments you posted publicly stay on Instagram itself, so delete those there.</p>
      <p>
        Prefer email? Write to <a href={`mailto:${EMAIL}`}>{EMAIL}</a> with your Instagram username and we&rsquo;ll do it by hand within 7 days.
      </p>
      <p>If you remove our app from your Instagram settings (Settings → Website permissions → Apps and websites), we also stop receiving anything about you.</p>
    </LegalPage>
  );
}
