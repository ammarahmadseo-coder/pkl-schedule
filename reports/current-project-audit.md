# Current project audit (V2 correction prompt)

Date: 10 December 2026. Git checkpoint before changes: commit `99c2a00` on branch `claude/pklschedule-org-build`.

## Stack and what the source project contains

The static ZIP was a preview copy. The editable source project already existed in the repository, and contains:

- **Frontend:** Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS v4, Lucide icons, Recharts (lazy-loaded).
- **Database:** PostgreSQL through Prisma, with migrations and a seed.
- **Pages:** 527 sitemap URLs. 12 team pages, 316 player pages, 117 Season 12 match pages, 13 season pages, 21 articles, 15 categories, rules and trust pages.
- **Admin panel (`/admin/`):** login, articles, announcements, site facts, contact messages, audit log.
- **Contact form:** a server action that saves to the database.
- **Search:** a server API plus a search page.
- **Data pipeline:** `scripts/data/` (official SSR data extraction and normalisation).

## Static export findings reproduced against the source

| Finding (previous static ZIP) | In the source project | Action |
|---|---|---|
| No team logos | True: initials badges | Fixed (R01) |
| No images in 553 HTML files | True: CSS gradients only | Fixed for logos and articles (R01, R02, R08); photos blocked (R09) |
| No sitemap.xml | Exists in the app (`app/sitemap.ts`); missing only in the mirror | Fixed (R04) |
| No backend or database in the ZIP | Exists in the source; the ZIP was a preview | Source package now delivered |
| `/search/` canonical was `/about-us/` | App was correct; the mirror's search page was wrong | Fixed in both (R05) |
| `og:image` used `/og/` route | True | Fixed with static images (R07) |
| Score difference ≠ For − Against | True (11 of 12 rows) | Root cause found and fixed (R03) |
| Internal links used `index.html` | Mirror only; the app uses trailing-slash URLs | Static package unchanged; for launch use the Next.js app |

The full issue list, with priority, cause, fix, test result and dependency, is in `reports/remediation-tracker.csv`.
