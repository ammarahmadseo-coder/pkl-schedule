# PROJECT STATUS: pklschedule.org

Updated: 10 December 2026. Branch: `claude/pklschedule-org-build` (not merged to `main`; the merge needs the owner's approval).

This file is the hand-over point: a new session can resume from it without repeating finished work.

## How to run

```bash
npm install
cp .env.example .env              # set DATABASE_URL, ADMIN_PASSWORD, SESSION_SECRET
npx prisma migrate deploy && npm run db:seed
npm run assets:build              # team logos, brand icons, featured and social images
npm run data:validate             # 15 automated data checks; exit code 1 on failure
npm run build && npm start
```

Static copy: with the server running on port 3200, run `bash scripts/static-export/build_static.sh <dir>`.
Hosting package (Apache/LiteSpeed + PHP): then run `python3 scripts/static-export/make_hosting.py <dir>`. See `hosting-package-verification.md`.

## Phase status (V2 correction prompt, section 48)

| Phase | Status | Notes |
|---|---|---|
| 1. Inspection | Done | `current-project-audit.md`, `remediation-tracker.csv` |
| 2. Critical corrections | Done | Logos 12/12. Brand logo done. Points table root cause fixed. Static OG images, robots and search canonical fixed. |
| 3. Visual redesign | Partly done | Logos and imagery added to the existing premium design (navy and orange, Manrope and Inter, Lucide). No full template-by-template redesign yet. |
| 4. Backend | Partly done | Postgres, Prisma, admin (articles, announcements, facts, messages, audit log) and the contact form (saved to the database) already existed. **Pending:** admin screens for teams, players, matches, standings, auctions and media; email delivery (needs SMTP). |
| 5. Historical data | Open | Season 12 is complete (117 matches, standings, squads, staff, stats). Seasons 1–11 have champions and finals only. 316 player careers imported. **Pending:** Season 10 and 11 squads, Season 1–11 results and tables, auction history. |
| 6. Content | Open | 21 of 44 planned topics published (see `docs/content-plan.md`). **Pending:** 23 topics (team histories, player careers, Season 13 explainers) and original rules diagrams. |
| 7. SEO | Partly done | Crawl of 530 pages: 0 canonical mismatches, 0 duplicate titles, 0 invalid JSON-LD, 1 H1 per page, OG image on every page. Long titles fixed in code. **Pending:** competitor analysis, keyword research files and internal-linking audit (keyword volumes will not be invented). |
| 8. Testing | Done for this round | Build, `tsc`, link check (578 URLs, all 200), SEO crawl, `data:validate` (15/15), Playwright screenshots and broken-image check at 1440 and 390 px. ESLint is not configured in the project (`next lint` asks for set-up). |
| 9. Final remediation | Ongoing | |
| 10. Delivery | This round | Source, data, reports and static ZIPs. Deployment is blocked on the owner's Vercel and Supabase accounts. |

## Round of 10 December 2026 (owner audit V3)

Fixed: Gujarat Giants logo; standalone 404 page; working contact form in the hosting package (`contact.php`); preview fetch workaround replaced; duplicate search script removed and search improved; image cache policy; author role; per-player social images. Verified on a real Apache 2.4 + PHP server: `hosting-package-verification.md`.

Still open from the audit (needs research time or owner input): Season 1–11 match archive, Season 10–11 squads, auction history, 23 editorial topics, longer team pages, 19 thin player profiles, admin CRUD for sports data, competitor and keyword reports, analytics IDs, licensed photographs, production deployment.

## External blockers (owner action needed)

1. **Vercel and Supabase accounts** for deployment (`docs/deployment-guide.md`).
2. **SMTP or email API credentials** so contact messages are emailed as well as stored.
3. **Licensed player and team photographs**, or written permission to use them.
4. **Authorised live-score data provider:** none is publicly available. The import layer is provider-independent.
5. **GA4, Search Console and Clarity IDs:** the code reads them from environment variables and never invents them.

## Next session: suggested order

1. Import Season 10 and 11 squads and the Season 1–11 results and tables from official pages (`scripts/data/`), then extend `data:validate` with per-season points rules.
2. Write the 12 team-history and 5 player-career articles, then run `npm run assets:build`.
3. Add admin CRUD for teams, players, matches and standings, plus a media library.
4. Write the SEO research reports, using real tool exports if the owner provides them.
5. Make the seed skip unchanged rows. Re-seeding currently bumps every `updatedAt`, so sitemap `lastmod` values move to the seed time even when nothing changed. Hub pages now take the latest record date instead of the request time.

## Update: analytics, home desktop layout, team logos (10 Dec 2026)

- Google Tag Manager container `GTM-KH974T9P` (supplied by the owner) is in the `<head>` of every page, with the `<noscript>` iframe after `<body>` on Next.js pages. All 554 HTML files in the hosting package contain it. GA4 must be added as a tag inside the GTM container; the direct `NEXT_PUBLIC_GA_ID` tag now runs only when GTM is turned off, so visits are never counted twice. No form data is pushed to the dataLayer.
- Verified in Chromium: the page requests `googletagmanager.com/gtm.js?id=GTM-KH974T9P` and `dataLayer` contains `gtm.js`. The test sandbox blocks that host, so the container itself was not downloaded here; check it in GTM Preview / GA4 DebugView after deployment.
- Home page at 1280 and 1920 px: hero buttons in a 2x2 grid, long text in two columns, champion card and history table no longer stretched, team introductions as a 2-column grid with logos, season history in three columns, points system column sticky.
- Team logos now appear before team names on the home page, records, seasons, season pages, team pages (other teams, key facts), player pages (team, PKL teams, career table, top matches) and the compare table headers.
- Lighthouse mobile, home: performance 85, accessibility 100, best practices 96 (only the sandbox-blocked GTM request), SEO 100.

## Update: light theme, AdSense pages, Hindi blogs (10 Dec 2026)

Changes
- White background with near-black text sitewide (header, page headers, hero, footer). Footer column headings carry icons.
- Tables: 15px text, bold header row, zebra rows. On phones the points table shows short team names and hides For/Against and Qualification so Pts stays visible.
- Visible "Source" boxes and source lists removed (`SourceNote` renders nothing). Media reports are still attributed in the article text. Sources are recorded internally (see fact-checking policy, section 5).
- Trust pages rewritten in depth: About, Contact, Privacy (AdSense/cookie disclosures), Terms, Disclaimer. New: Cookie Policy, DMCA, Advertise, Affiliate Disclosure. All linked in the footer "Legal" column and included in the sitemap.
- Editorial policy: added research method, Hindi content, images/logos and advertising sections.
- New article: "Why Is PKL Season 13 Delayed?" (news).
- 10 new Hindi articles (`lang="hi"`, `inLanguage: hi-IN`), each with FAQ and internal links. Facts come from the database or existing verified pages.
- Placeholder Season 13 schedule table (all TBA, labelled "Layout only", no SportsEvent schema) on the home page and on /schedule/ while no Season 13 fixtures exist.
- Featured and OG images for the 11 new articles. The image script now renders mixed Hindi/English titles using the bundled Noto fonts (OFL).

Checks run
- `npx tsc --noEmit` passed. `npm run data:validate` 15/15. `npm run build` 574/574 pages.
- Seed: 32 articles, 26 pages.
- Static package: 568 pages, link check 0 broken targets.
- Apache test copy (port 8088): E2E and banner scripts ran. Page status checks 200, 404 page OK, no mobile overflow. The contact form returns 422 on the static copy, which is expected because it has no server.
- Mobile and desktop screenshots checked for the Hindi article, the placeholder schedule and the delay article.
- Lighthouse was not re-run this round.

Owner actions
- After AdSense approval: add `ads.txt` with your publisher ID, and turn on Google's consent message for EEA/UK users in AdSense (Privacy & messaging).
