# The admin (Studio): plan

Where lessons, courses, posts and the glossary get written and published, without touching code. Phase 0 is live:
a read-only studio at [/admin](https://catchtheerror.com/admin) that shows what's live, what's planned and which
lessons fail a house rule. This document covers the rest.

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
| 2 | Course and glossary data move to JSON, with schemas | The site builds the same from JSON; tests cover every schema |
| 3 | Worker API with Access-token check and GitHub App; create a draft lesson | A draft from the studio opens a pull request that passes CI |
| 4 | Editor: MDX with live preview, components palette (Quiz, Sources, labs), image upload to R2 | A writer can take a planned lesson to a merged, live page without a terminal |
| 5 | Posts: `/posts`, RSS, search | A post goes from draft to live the same way a lesson does |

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
