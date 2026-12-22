"use client";

import { can, useApi } from "./client";
import JsonForm, { type Json } from "./JsonForm";
import { PageHead, useStudio } from "./Shell";
import { Leader, Spinner } from "./ui";

// The site's own text (content/site.json): its name and tagline, the menu, the footer, the channels and the lesson
// readers start with. Owners edit; everyone else reads. Beside it, the studio's own setup: GitHub and email.

export default function SiteSettings() {
  const { overview: ov, user } = useStudio();
  const state = useApi<{ mail: boolean; github: boolean }>("state");
  if (!ov) return <Spinner />;
  return (
    <>
      <PageHead title="Site" lede="The site’s own words: its name, the menu, the footer, the channels and where readers start. Counts are worked out from the library, never typed." />
      <div className="mx-auto mt-12 grid max-w-[1000px] gap-12 border-t border-line pt-9 lg:grid-cols-[minmax(0,1fr)_280px]">
        <JsonForm
          live={ov.site as Record<string, Json>}
          save={(patch, draft) => ({ path: "site", body: { patch, draft } })}
          canEdit={can(user, "owner")}
          locked="Only an owner changes the site’s own text. You can read it here."
          choices={(path) => (path === "site.url" ? "locked" : path === "startLesson" ? Object.values(ov.lessons).map((l) => ({ value: l.slug, label: l.title })) : undefined)}
        />

        <aside id="setup" className="scroll-mt-24 lg:sticky lg:top-[calc(var(--studio-top)+32px)] lg:self-start">
          <h2 className="label text-ink">Setting up</h2>
          <dl className="mt-3 grid gap-1.5 font-mono text-2xs uppercase tracking-label">
            <Leader k="GitHub" v={ov.connected ? "Connected" : "Not connected"} tone={ov.connected ? "text-green" : "text-pen"} />
            <Leader k="Email" v={state.data?.mail ? "On" : "Not set up"} tone={state.data?.mail ? "text-green" : "text-pen"} />
            <Leader k="Two-factor" v="Required" tone="text-green" />
          </dl>
          <div className="mt-5 space-y-3 text-sm text-ink-2">
            <p>
              <b className="font-medium text-ink">GitHub</b> lets the studio save drafts. Make a fine-grained token for this repository only, with Contents and Pull requests set to read and write, then run:
            </p>
            <pre className="overflow-x-auto rounded-sm bg-sheet-2 p-3 font-mono text-2xs">npx wrangler secret put GITHUB_TOKEN</pre>
            <p>
              <b className="font-medium text-ink">Email</b> sends password resets and invites, through Resend. Verify the domain there, then:
            </p>
            <pre className="overflow-x-auto rounded-sm bg-sheet-2 p-3 font-mono text-2xs">npx wrangler secret put RESEND_API_KEY</pre>
            <p className="text-muted">Without email, invites give you a link to pass on yourself. Step by step: docs/admin.md.</p>
          </div>
        </aside>
      </div>
    </>
  );
}
