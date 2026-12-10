# Architecture

## Overview

pklschedule.org is a Next.js 15 App Router application backed by PostgreSQL. Public pages are rendered on the server and cached with Incremental Static Regeneration (ISR). Editors change content through a password-protected panel at `/admin/`; their changes are written to the database and the affected pages are revalidated immediately.

```
Official public pages (prokabaddi.com) ─┐
Named media reports (Khel Now, etc.)  ──┼─► scripts/data/*.py ─► data/*.json ─┐
Markdown in content/** ─────────────────┘                                     ├─► prisma/seed.ts ─► PostgreSQL
Editor panel (/admin/) ───────────────────────────────────────────────────────┘                        │
                                                                                                       ▼
                                                     lib/queries.ts (React cache) ─► Server Components ─► HTML (ISR)
```

## Rendering and caching

| Page type | Strategy | Revalidate |
|---|---|---|
| Home, schedule, results, points table, live scores, Season 13 tracker, news lists | ISR | 600 s |
| Teams, players, stats, records, seasons, matches, articles, CMS pages | ISR, pre-rendered at build with `generateStaticParams` | 3600 s |
| Search (`/search/`), `/api/search/` | Dynamic | none |
| Admin (`/admin/*`) | Dynamic (`force-dynamic`), never cached | none |
| `/og/` | Edge route, generates Open Graph images | none |

Every admin mutation calls `revalidatePath` for the pages it affects, so published changes show without waiting for the timer.

Scheduled articles are stored as `PUBLISHED` with a future `publishedAt`. Public queries filter `publishedAt <= now()`, so a scheduled piece appears at the next revalidation after its time (at most 10 minutes for lists, one hour for the article page if it was requested before its time).

## Code organisation

| Folder | Role |
|---|---|
| `app/` | Routes. Each `page.tsx` fetches through `lib/queries.ts` and renders server components. |
| `app/admin/` | Editor panel: login page, `(panel)` route group (dashboard, facts, tracker updates, articles, messages, audit log) and `actions.ts` server actions. |
| `components/` | Presentational components. Client components are limited to tabs, filters, the comparison tool, the contact form and charts. |
| `lib/queries.ts` | All public database reads, wrapped in React `cache()` so a page never runs the same query twice. |
| `lib/seo.ts` | Metadata builder (title, description, canonical, Open Graph, Twitter) and JSON-LD graph helpers. |
| `lib/site.ts` | Site constants, navigation, auction sub-pages. |
| `lib/stats.ts` | Stat labels, units and record definitions shared by stats and records pages. |
| `lib/markdown.ts` | Markdown to HTML with heading IDs, table of contents and safe HTML handling. |
| `lib/auth.ts` | Session cookie, role checks and audit logging. |
| `lib/security.ts` | IP hashing and the database-backed rate limiter. |
| `middleware.ts` | Redirects any `/admin/*` request without a valid session to `/admin/login/` and adds `X-Robots-Tag: noindex`. |

## Admin and editorial workflow

- Roles: `ADMIN` and `EDITOR`. The seed creates one `ADMIN` from `ADMIN_EMAIL` and `ADMIN_PASSWORD`; further users are added in the database.
- Editors can create and edit content and set the status to `PENDING` or `VERIFIED`. Only an admin can set `PUBLISHED` (including scheduling) or `REJECTED`, and only an admin can change Season 13 facts.
- When an editor saves a published article, it must be saved as `VERIFIED`, which takes it off the site until an admin republishes it. This is deliberate: published text changes always pass an admin.
- A Season 13 tracker update cannot be published without a source link.
- Every create, update, status change and login is written to `AuditLog` with the user, entity and a short summary.
- Draft and preview: `/admin/articles/{id}/?preview=1` renders the article with the public template, behind the login.

## Security

- Session: HS256-signed JWT in an `httpOnly`, `secure`, `sameSite=lax` cookie, valid for 8 hours. The signing key is `ADMIN_SESSION_SECRET`.
- Passwords: bcrypt hashes. Login is rate-limited to 5 attempts per 15 minutes per IP hash.
- Contact form: honeypot field, a 3-second minimum fill time, zod validation and 5 messages per hour per IP hash. Bots that fill the honeypot see a normal success message, but nothing is stored.
- IP addresses are never stored; only a salted SHA-256 hash (`IP_HASH_SALT`).
- Headers: `X-Content-Type-Options`, `X-Frame-Options: SAMEORIGIN`, `Referrer-Policy`, `Permissions-Policy`, HSTS; `poweredByHeader` is off.
- Markdown: raw HTML in content is escaped, not rendered.
- Secrets live only in environment variables. Nothing secret is exposed to the browser; the only `NEXT_PUBLIC_` values are the site URL and optional analytics IDs.

## Performance

- Fonts are self-hosted variable fonts (Inter and Manrope, Latin subset) in `app/fonts/`, loaded with `next/font/local`. They are preloaded and get size-matched fallbacks, with no third-party font request. This brought the home page's mobile LCP from 3.1 s to 2.6 s.
- Recharts is loaded only on pages with charts and only on the client (`components/LazyCharts.tsx`). This cut team pages from 247 kB to 110 kB first-load JavaScript. Charts below the fold also wait until they scroll near the screen (an `IntersectionObserver` with a 200 px margin), so the chart library is not downloaded on page load.
- Team marks are original inline SVG monograms, so there are no image downloads for logos.
- Shared first-load JavaScript is 103 kB.

## Season 13 handling

Season 13 facts (`SeasonFact`) and tracker updates (`Announcement`) each carry a label: `CONFIRMED`, `REPORTED` or `EXPECTED`. Pages show the label next to the fact. The schedule, results and live-score pages show Season 12 data and explain that Season 13 fixtures are not yet published. When the league publishes fixtures, they are imported as `Match` rows for season 13 and the pages switch automatically.
