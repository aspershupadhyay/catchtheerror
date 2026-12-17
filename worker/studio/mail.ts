import type { Env } from "./env";

// The studio's emails: invites and password resets. Sent through Resend's HTTP API when RESEND_API_KEY is set. In
// local development (DEV_MAIL=1) nothing is sent and the link comes back to the caller instead. Plain, short and
// text-first, like the site: a sentence, the link, and why you got it.

export type Mail = { to: string; subject: string; text: string; html: string };

const wrap = (title: string, body: string, link: string, label: string, why: string) => `<!doctype html>
<html><body style="margin:0;background:#f4f3ef;font-family:-apple-system,Segoe UI,Helvetica,Arial,sans-serif;color:#1c1b19">
<div style="max-width:480px;margin:0 auto;padding:40px 24px">
<p style="margin:0;font:500 15px/1 ui-monospace,Menlo,monospace;letter-spacing:.04em">catch the err<span style="color:#e5372a">o</span>r <span style="color:#6b6862">/ studio</span></p>
<h1 style="margin:28px 0 0;font-size:24px;font-weight:500;letter-spacing:-.02em">${title}</h1>
<p style="margin:12px 0 0;font-size:16px;line-height:1.55;color:#4a4741">${body}</p>
<p style="margin:28px 0 0"><a href="${link}" style="display:inline-block;padding:12px 18px;border-radius:10px;background:#1c1b19;color:#f4f3ef;text-decoration:none;font-weight:500">${label}</a></p>
<p style="margin:28px 0 0;font-size:13px;line-height:1.5;color:#6b6862">${why}</p>
</div></body></html>`;

export function resetMail(to: string, link: string): Mail {
  const why = "You get this because someone asked to reset the password for this email. If it wasn't you, ignore it: nothing changes until the link is used, and it stops working in 30 minutes.";
  return {
    to,
    subject: "Reset your studio password",
    text: `Reset your Catch the Error studio password:\n\n${link}\n\n${why}`,
    html: wrap("Reset your password", "Use the button to choose a new password. Two-factor stays on, so you'll still need your authenticator app to sign in.", link, "Choose a new password", why),
  };
}

export function inviteMail(to: string, link: string, by: string, role: string): Mail {
  const why = "The link works once and stops working in 7 days. If you weren't expecting this, ignore it.";
  return {
    to,
    subject: "You're invited to the Catch the Error studio",
    text: `${by} invited you to the Catch the Error studio as ${role}.\n\nSet up your account:\n${link}\n\n${why}`,
    html: wrap("You're invited to the studio", `${by} invited you as <b style="font-weight:500;color:#1c1b19">${role}</b>. Choose a password and set up two-factor to join.`, link, "Set up my account", why),
  };
}

/** Sends, or in development returns the mail so the caller can show the link. Never throws to the caller. */
export async function send(env: Env, m: Mail): Promise<{ sent: boolean; dev?: Mail; error?: string }> {
  if (env.DEV_MAIL === "1") return { sent: false, dev: m };
  if (!env.RESEND_API_KEY) return { sent: false, error: "email isn't set up (RESEND_API_KEY)" };
  try {
    const r = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { authorization: `Bearer ${env.RESEND_API_KEY}`, "content-type": "application/json" },
      body: JSON.stringify({ from: env.MAIL_FROM ?? "Catch the Error Studio <studio@catchtheerror.com>", to: [m.to], subject: m.subject, text: m.text, html: m.html }),
    });
    return r.ok ? { sent: true } : { sent: false, error: `email service said ${r.status}` };
  } catch {
    return { sent: false, error: "email service unreachable" };
  }
}
