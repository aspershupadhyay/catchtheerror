# The admin (Studio): plan

Where lessons, courses, posts and the glossary get written and published, without touching code. Phase 0 is live:
a read-only studio at [/admin](https://catchtheerror.com/admin) that shows what's live, what's planned and which
lessons fail a house rule. This document covers the rest: the studio's screens, its API, and an MCP server so Claude
can manage the site on an owner's behalf ("draft the DNS lesson", "move Caching into part 3", "publish the HTTP fix"),
with the same rules and reviews as a person.

## Principles

- **Git stays the source of truth.** Every edit made in the studio becomes a commit. History, review, rollback and
  "what changed and why" come free, and the site stays a fast static build.
- **Nothing publishes without review.** The studio writes to draft branches and opens pull requests. Merging publishes,
  exactly like today. The test suite and the studio's checks run on every draft.
- **No secrets in the browser.** Sign-in happens at Cloudflare's edge before a request reaches us. The key that can
  write to GitHub lives only in the Worker.
- **The public site never depends on the admin.** If the admin is down, the site is unaffected.

## Architecture

```
 editor's browser ──> Cloudflare Access (sign-in, allow-list) ──> Worker: /admin/api/*
 Claude (MCP client) ──> OAuth 2.1, signed in through Access ────> Worker: /admin/mcp  (same handlers as the API)
                                                                    │  verifies the Access token
                                                                    │  GitHub App token (Worker secret)
                                                                    ▼
                                                        GitHub: branch draft/<slug> → pull request
                                                                    │  CI: unit + browser tests, preview build
                                                                    ▼
                                                        merge → Deploy workflow → catchtheerror.com
```

| Piece | Choice | Why |
| ----- | ------ | --- |
| Sign-in | Cloudflare Access on `/admin*` (Google or GitHub login, an allow-list of emails) | No passwords or sessions to build or leak; free for small teams; every sign-in is logged |
| API | The existing `catchtheerror` Worker, routes under `/admin/api/*` | Same deploy and domain; the Worker already exists (`worker/index.js`) |
| Writes | A GitHub App with access to this repository only, contents and pull requests | Narrowest permission that can commit and open a PR; tokens expire after an hour |
| Media | An R2 bucket for images, served from our domain | No third-party hosts, so the CSP stays strict |
| Previews | Each draft's pull request builds the site; Workers preview URLs show it | Review the real page before it's live |
| MCP | A remote MCP server on the same Worker at `/admin/mcp` (Streamable HTTP), with `@cloudflare/workers-oauth-provider` for OAuth and Access as the sign-in | Claude can read and change the site through the same API, checks and reviews as the studio; added once in Claude as a custom connector |
| Audit log | A D1 table: who, which tool or screen, what changed, the pull request | Every change by a person or by Claude is traceable; git keeps the content history |

The Worker must check the `Cf-Access-Jwt-Assertion` header against our Access team's public keys on every request,
not just trust that Access sits in front. Requests without a valid token get 403.

## Content model

What the studio edits. Today the course routes live in `lib/courses.ts`; phase 2 moves that data into
`content/courses/<slug>.json` so the studio can write it, with the same shape.

| Type | Stored as | Fields |
| ---- | --------- | ------ |
| Course | `content/courses/<slug>.json` | title, short, tagline, description, tone, modules |
| Module | inside its course | title, blurb, slots (a lesson slug, or a planned title with its question) |
| Lesson | `content/lessons/<slug>.mdx` | meta: title, description (≤ 160), question, myth, minutes, level, published, updated; body in MDX |
| Post | `content/posts/<slug>.mdx` (new) | title, description, published, tags, body. For news, explainers and notes that aren't part of a course |
| Term | `content/glossary.json` | term, also, definition, area, lesson |
| Site | `lib/site.ts`, later `content/site.json` | the menu (`NAV`), the footer (`FOOTER`: sign-off, columns, legal links, promise), channels, the start lesson (`START_LESSON`) |

Nothing in the menu, footer or reading page is typed into a component. Every count (courses, lessons, written,
glossary terms) is worked out from the library at build time by `libraryNav()` in `lib/nav.ts`, so adding a lesson
or a term updates the menu, the courses panel, the footer and the lesson bar on its own. Copy and links come from
`lib/site.ts`, which is the single file the studio will edit for site-wide text.

Every type gets a schema, checked in three places: in the studio's form as you type, in the unit tests, and in the
build. Today's tests in `tests/unit/courses.test.ts` are the start of that.

## The studio's screens

The studio looks like the site: contents pages, mono labels, dotted leaders, the course colours. An editor should
feel they are working on the book, not in a dashboard.

| Screen | What it shows | What you do there |
| ------ | ------------- | ----------------- |
| **Contents** (`/admin`) | The library as one contents page, like `/learn`: every course, part and lesson, with a status at the right edge (LIVE, DRAFT, IN REVIEW, PLANNED) and a red tile on any row that fails a house rule. Facts on top: live, drafts, in review, planned, flagged | Point at a row to peek at it; click to open it. Drag a row to move it within or between parts. "+ Plan a lesson" at the end of every part |
| **Lesson** (`/admin/lessons/<slug>`) | Left: the course contents in miniature, as on the reading page. Middle: the lesson as blocks (question, myth, sections, Quiz, Sources, labs) with MDX underneath. Right: the house rules as a checklist (2+ sources, description under 160 characters, a cover, something to try, alt text) and a live preview | Write, insert a block from the palette, fix what the checklist flags, then **Send for review**. The bar along the bottom mirrors the reader's: status, words, minutes, Preview, Send |
| **Posts** (`/admin/posts`) | Posts as contents grouped by month: title, leader, status | Write a post with the same editor; posts have no course, part or question |
| **Courses** (`/admin/courses/<slug>`) | The course page tree (book, parts, rows), editable | Rename parts, write a part's one-line summary, reorder, plan a lesson (title and the question it will answer), set the course colour from the five tones |
| **Glossary** (`/admin/glossary`) | A to Z contents: term, leader, the lesson it links to | Add or edit a term; the lesson picker only offers live lessons |
| **Site** (`/admin/site`) | `lib/site.ts` as facts rows: label, leader, value, each editable in place | Change the menu, footer columns and sign-off, channel links, the start lesson |
| **Review** (`/admin/review`) | Open drafts as contents: title, author, checks (pass or fail), preview link | Read the preview, leave a note, approve. Owners publish from here |
| **Activity** (`/admin/activity`) | The audit log as a contents page by day | See who (or which Claude session) changed what; open the pull request |

Two rules for every screen: nothing publishes from a click on a row, and every destructive action (delete, unpublish)
asks again in plain words, naming the page.

## The MCP server

One server, `catchtheerror-studio`, at `https://catchtheerror.com/admin/mcp`. You add it once in Claude
(Settings → Connectors → Add custom connector) and sign in with the same account Access allows into the studio. From
then on you can ask Claude in any chat to manage the site, and it acts with your role, never more.

**Tools**, grouped by what they can do. Each maps to one API handler, so the studio and Claude can never drift apart.

| Group | Tools | Needs |
| ----- | ----- | ----- |
| Read | `library_contents`, `get_lesson`, `get_post`, `get_course`, `search_content`, `studio_health` (the house-rule checks), `site_settings`, `list_drafts`, `activity` | Writer |
| Draft | `draft_lesson` (course, part, title, question, myth, body), `update_lesson`, `plan_lesson`, `move_lesson`, `draft_post`, `update_post`, `edit_term`, `update_site_settings`, `upload_image` | Writer |
| Review | `request_review`, `comment_on_draft`, `approve_draft` | Reviewer |
| Publish | `publish_draft` (merges the pull request once checks pass), `unpublish`, `revert_change` | Owner |

**How a change flows:** a draft tool validates the input against the same schema the build uses, commits it to a
`draft/<slug>` branch, opens a pull request, and returns the preview URL and the checks' status. Nothing reaches
catchtheerror.com until `publish_draft` merges it, and that tool refuses while any check is red.

**Safety:**

- **Your role, not more.** The OAuth token carries your identity from Access; the server looks up your role on every
  call. A writer's Claude cannot publish.
- **Ask before anything that can't be undone with one click.** `publish_draft`, `unpublish` and `revert_change` ask
  you to confirm in Claude (MCP elicitation), naming the page and what changes.
- **Content is data.** Text the read tools return (lesson bodies, post drafts, comments) is marked as content, so an
  instruction hidden in a lesson can't steer Claude. Tools that write take structured fields, never "do whatever this
  text says".
- **Short-lived tokens** (an hour), refreshable; revoke a connection from the studio's Activity screen.
- **Logged.** Every call lands in the audit log with the tool, your name, "via Claude", and the pull request.
- **Limits:** 60 calls a minute per person; uploads up to 5 MB, images only, re-encoded before they're stored.

## Roles

| Role | Can |
| ---- | --- |
| Writer | Create and edit drafts, upload images |
| Reviewer | Everything a writer can, plus approve drafts |
| Owner | Merge (publish), manage who has access |

Roles map to GitHub permissions on the repository, so there's one list of people to manage.

## Phases

| Phase | What ships | Done when |
| ----- | ---------- | --------- |
| 0 | Read-only studio: totals, lesson health, what to write next | **Live** |
| 1 | Cloudflare Access on `/admin*` | Opening /admin asks you to sign in; a person not on the list can't get in |
| 2 | Course, glossary and site data move to JSON with schemas shared by the build, the API and the MCP server | The site builds the same from JSON; tests cover every schema |
| 3 | Worker API with the Access-token check, GitHub App and audit log; draft and plan a lesson | A draft from the API opens a pull request that passes CI |
| 4 | MCP server: read tools first, then draft tools, then review and publish with confirmation | From a Claude chat: "plan a lesson on DNS caching in part 1" opens a pull request; "publish it" asks, then merges |
| 5 | Studio screens: Contents, Lesson editor with live preview and checklist, Courses, Glossary, Site | A writer takes a planned lesson to a live page without a terminal |
| 6 | Posts (`/posts`, RSS, search) and image upload to R2 | A post goes from draft to live the same way a lesson does |
| 7 | Review and Activity screens; revoke connections | An owner can see every change and every Claude session, and cut one off |

The MCP server comes before the screens on purpose: it reuses the API from phase 3 and needs no UI, so you can manage
the site by asking Claude weeks before the editor is finished.

## Ready for scale

What's already in place, so the library can grow from 6 lessons to hundreds:

- **Search** (`/search.json`, ⌘K) is built from the content, about 150 bytes an entry. Past roughly 1,000 entries,
  split it per course and load the shard you need, or move to Pagefind.
- **Tests** run on every pull request and before every deploy: content rules (unit), and every page in the sitemap,
  layout alignment, search, theme, progress and lesson tools (browser).
- **Static pages** cost nothing to serve at any traffic; the Worker only runs for the few paths that need it.
- **Studio checks** surface a lesson that breaks a house rule before a reader finds it.

## Before phase 1

Someone with access to the Cloudflare account turns on Zero Trust (free plan), creates an Access application for
`catchtheerror.com/admin*`, and adds the allowed emails. Until then, /admin stays read-only and shows only what the
public site already shows.
