# The Studio (admin) and its MCP server

The Studio, at [/admin](https://catchtheerror.com/admin), is where courses and lessons get planned, written, reviewed
and published without touching code. Claude can do the same work through the MCP server at `/admin/mcp`, signed in as
a real person and limited to that person's role.

## Principles

- **Git stays the source of truth.** Every save becomes a commit on a draft branch (`studio/...`) with a pull request.
  History, review and rollback come free, and the public site stays a fast static build.
- **Nothing publishes without passing the tests.** Publishing squash-merges the draft's pull request, and only once
  its checks are green. The deploy then runs every test again.
- **No secrets in the browser.** The GitHub token and the email key live only in the Worker.
- **The public site never depends on the Studio.** Static pages are served straight from Cloudflare's cache; the
  Worker runs only for `/admin/api/*`, `/admin/oauth/*`, `/admin/mcp` and the OAuth discovery files.

## Architecture

```
 editor's browser ──> /admin (static pages) ──> Worker: /admin/api/*   ─┐
 Claude (any MCP client) ──> OAuth 2.1 ──────> Worker: /admin/mcp      ─┤  same content functions, same role checks
                                                                        ▼
                     Durable Object StudioStore (SQLite): people, sessions, sign-in links, rate limits, audit log
                                                                        │
                                                   GitHub (fine-grained token, this repository only)
                                                                        ▼
                                  branch studio/<slug> → pull request → checks → squash-merge → deploy
```

| Piece | Where | Notes |
| ----- | ----- | ----- |
| Worker | `worker/index.ts` | Routes the Studio API and OAuth, and serves the static site (`worker/site.ts`) |
| Accounts, sessions, audit | `worker/studio/store.ts` (Durable Object) | One SQLite database, strongly consistent |
| Sign-in | `worker/studio/crypto.ts`, `worker/studio/api.ts` | See below |
| Content | `worker/studio/content.ts` | Reads the live library from `content/snapshot.json`, writes through GitHub |
| MCP | `worker/studio/mcp.ts` | Filtered by role; the list is below |
| OAuth for Claude | `@cloudflare/workers-oauth-provider`, KV namespace `OAUTH_KV` | Dynamic client registration, PKCE, 1-hour access tokens, 30-day refresh |
| Screens | `app/admin/*`, `components/studio/*` | Static pages that talk to `/admin/api/*` |
| House rules | `lib/lesson-rules.ts` | The same checks in the editor, the API, the MCP server and the unit tests |

## Signing in

- **Password and two-factor.** Everyone signs in with a password (PBKDF2, 100,000 rounds) and a 6-digit code from an
  authenticator app (TOTP). Two-factor is required, not optional: a new account sets it up before it can do anything.
- **Recovery codes.** Ten one-time codes, shown once, stored hashed. A code replaces the authenticator code once.
- **Forgotten password.** An emailed link that works once, for 30 minutes. It answers the same way whether or not the
  email has an account. Resetting signs out every device.
- **Invites.** Owners invite by email; the link works once, for 7 days.
- **Links keep their secret out of logs.** The token travels after `#` in the link, which browsers never send to a
  server.
- **Sessions.** A `__Host-studio` cookie: HttpOnly, Secure, SameSite=Strict. It ends after 12 hours idle or 7 days at most, or on sign-out. Every
  write must come from the Studio's own origin, as JSON.
- **Limits.** Sign-in attempts are rate-limited per address and per account, and an account locks for 15 minutes after
  8 failed tries. A used authenticator code can't be used again.
- **Connecting Claude needs a fresh code.** Approving a new connection asks for the authenticator code again, so a
  borrowed session can't hand Claude access.
- **The first owner** is created with a one-time setup code whose hash is in `wrangler.jsonc` (`SETUP_CODE_HASH`).
  Once there is an owner, setup closes for good.

## Roles

| Role | Can |
| ---- | --- |
| Writer | Read everything, plan lessons, write and edit lessons and course wording, as drafts |
| Editor | Everything a writer can, plus create and move courses, set covers, change fields and goals, publish and discard drafts |
| Owner | Everything, plus site settings (menu, footer, channels), people and roles, deleting a course |

A person's role is read again on every request, so a change or removal takes effect at once, for Claude too. Removing
someone also cuts off every Claude connection they made.

## Content model

| Type | Stored as |
| ---- | --------- |
| Library | `content/library.json`: fields (subjects), goals (what people are here for, with courses in order) and the order of the courses |
| Course | `content/courses/<slug>.json`: field, title, short, tagline, description, outcomes, what you need first, its drawing, tone, cover art, parts and their lessons |
| Lesson | `content/lessons/<slug>.mdx`: meta (title, the line under it, the words under its picture, its glossary words, search title, description ≤ 160, question, short answer, what you can do afterwards, kind, minutes, level, dates) and the body |
| Drawings | `content/drawings/<slug>.json`: a lesson's drawings by name, each `alt` (what's in it, for somebody who can't see it), `say` (the sentence typed under it when it's opened), `wide` and `narrow`. `hero` and `card` are always there (docs/writing-lessons.md, "The drawings") |
| Glossary | `content/glossary.json`: one word on a line, with `area`, `def`, and maybe `also` and the `lesson` that teaches it |
| Site | `content/site.json`: menu, footer, channels, the starting lesson |

The menu, footer and every count on the site are built from these files. Nothing is typed into a component.

**A new subject is only content.** Add a field in "Fields and goals", make a course in it, and the home page, the courses
page, the sitemap, `/llms.txt`, the search and the structured data all pick it up. No code changes.

**A new lesson starts from its kind.** The editor's "Kind of lesson" fills the page with what that kind
can't do without, and the house rules beside it say what's missing or still has example text in it. The kinds and blocks are
`TEMPLATES` and `BLOCKS` in `lib/lesson-rules.ts`.

**Archiving a course.** `archived: true` in its file puts it away: off the home page, the course list, goals, menus, search, the sitemap
and the files for AI assistants. Its pages stay at their addresses, so no link breaks. They ask search engines not to list them, and
the course's own page says that it's in the archive. An editor ticks it at the end of the course's page in the Studio, or sends `archived` with `update_course`. `false` brings
it all back.

## The MCP server

Add it in Claude as a custom connector with the address `https://catchtheerror.com/admin/mcp`. Claude opens the
Studio's sign-in; you approve the connection with your authenticator code. Connections are listed, and can be cut off,
under Account → Claude.

| Group | Tools | Role |
| ----- | ----- | ---- |
| Read | `library_overview`, `get_course`, `get_lesson`, `writing_guide`, `preview_drawing`, `check_lesson`, `list_drafts`, `activity` | Writer |
| Write | `plan_lesson`, `write_lesson`, `update_lesson`, `update_glossary`, `update_course` | Writer |
| Shape | `create_course`, `set_course_cover`, `move_course`, `update_library` | Editor |
| Publish | `publish_draft`, `discard_draft` | Editor |
| Run the site | `update_site_settings`, `list_people`, `invite_person`, `set_role`, `delete_course` | Owner |

**A whole lesson in one go.** `write_lesson` takes the settings, the text, the drawings and any words the glossary is missing, and saves
them as one draft. The order that works:

1. `writing_guide`: how a lesson is told, the drawing language with one of everything to copy, the glossary. `get_lesson tokens` is the
   standard.
2. `preview_drawing` for each drawing. It answers with a picture, page and phone side by side, and with what's wrong with it: words off
   the sheet, words on top of each other, too small, too many colours.
3. `check_lesson` with everything. It runs what the build runs, and saves nothing. `voice` is what a careful reader would hear in the text
   (`lib/voice.ts`): long dashes, filler, too many paragraphs that end on a quip.
4. `write_lesson`, or `update_lesson` with only what changes: a sentence goes in `edits`, a drawing by its name. A label in the wrong
   place doesn't stop it being saved, only being published. Then a person looks at the draft and publishes it.

The Studio's lesson page does the same by hand: the Drawings panel draws as you type, and a word the glossary doesn't have can be
explained right under the list.

What still needs code: a new *kind* of drawing instruction, a new tool that readers play with, and the design itself.

Anything that can't be taken back (publish, discard, delete, change a role) needs `confirm: true`, which Claude only
sends after asking you. Every call by Claude is logged as "via Claude" in Activity.

## Setting it up

These are one-time steps on the Cloudflare account, run from the repository:

1. **Create your owner account.** Open `/admin`, enter the setup code you were given, your name, email and a
   password, then scan the QR code with an authenticator app and save the recovery codes.
2. **Let the Studio save.** Create a fine-grained GitHub token for this repository only, with *Contents* and *Pull
   requests* set to read and write. GitHub adds *Metadata* (read-only) by itself. Then run
   `npx wrangler secret put GITHUB_TOKEN` and paste it. Publishing waits for a draft's tests to pass; on a public
   repository those results need no extra permission. If the repository is ever made private, also give the token
   *Actions* (read-only).
3. **Let it send email.** Create an API key at [Resend](https://resend.com), verify the `catchtheerror.com` domain
   there, and run `npx wrangler secret put RESEND_API_KEY`. The sender is `MAIL_FROM` in `wrangler.jsonc`.

Until step 2, the Studio is read-only and shows "GitHub not connected". Until step 3, forgotten-password and invite
emails can't be sent.

## Fast by design

- **One shell.** Every signed-in screen sits in `app/admin/(studio)/layout.tsx`, so the rail and the session stay put
  as you move around; nothing is fetched or drawn twice.
- **A shared cache** (`components/studio/client.ts`). Each screen opens at once from what the Studio last saw, kept on
  the device, and refreshes quietly behind it. Two screens asking for the same thing share one request. The cache is
  dropped on sign-out, when the session ends, and after a week.
- **Prefetch.** Pointing at a lesson in Contents loads it before you click.
- **Skeletons, not spinners,** on the rare first visit.

## Not built yet

- **Posts** (`/posts`, with RSS and search), edited the same way as lessons.
- **A page for the whole glossary** in the Studio. Today a word is explained where a lesson needs it, or with `update_glossary`.
- **Image upload** to an R2 bucket for lesson figures.

## Ready for scale

- **Search** (`/search.json`, ⌘K) is built from the content, about 150 bytes an entry. Past roughly 1,000 entries,
  split it per course or move to Pagefind.
- **Static pages** cost nothing to serve at any traffic; the Worker only runs for the Studio.
- **Tests** cover the sign-in maths (TOTP against RFC 6238), passwords, redirects, house rules, every content
  operation against a fake GitHub, MCP role limits, and every Studio screen in the browser with accessibility checks.
