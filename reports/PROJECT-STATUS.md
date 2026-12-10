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

Static preview copy: with the server running on port 3200, run `bash scripts/static-export/build_static.sh <dir>`.

## Phase status (V2 correction prompt, section 48)

| Phase | Status | Notes |
|---|---|---|
| 1. Inspection | Done | `current-project-audit.md`, `remediation-tracker.csv` |
| 2. Critical corrections | Mostly done | Logos 11/12 (Gujarat file missing). Brand logo done. Points table root cause fixed. Static OG images, robots and search canonical fixed. |
| 3. Visual redesign | Partly done | Logos and imagery added to the existing premium design (navy and orange, Manrope and Inter, Lucide). No full template-by-template redesign yet. |
| 4. Backend | Partly done | Postgres, Prisma, admin (articles, announcements, facts, messages, audit log) and the contact form (saved to the database) already existed. **Pending:** admin screens for teams, players, matches, standings, auctions and media; email delivery (needs SMTP). |
| 5. Historical data | Open | Season 12 is complete (117 matches, standings, squads, staff, stats). Seasons 1–11 have champions and finals only. 316 player careers imported. **Pending:** Season 10 and 11 squads, Season 1–11 results and tables, auction history. |
| 6. Content | Open | 21 of 44 planned topics published (see `docs/content-plan.md`). **Pending:** 23 topics (team histories, player careers, Season 13 explainers) and original rules diagrams. |
| 7. SEO | Partly done | Crawl of 530 pages: 0 canonical mismatches, 0 duplicate titles, 0 invalid JSON-LD, 1 H1 per page, OG image on every page. Long titles fixed in code. **Pending:** competitor analysis, keyword research files and internal-linking audit (keyword volumes will not be invented). |
| 8. Testing | Done for this round | Build, `tsc`, link check (578 URLs, all 200), SEO crawl, `data:validate` (15/15), Playwright screenshots and broken-image check at 1440 and 390 px. ESLint is not configured in the project (`next lint` asks for set-up). |
| 9. Final remediation | Ongoing | |
| 10. Delivery | This round | Source, data, reports and static ZIPs. Deployment is blocked on the owner's Vercel and Supabase accounts. |

## External blockers (owner action needed)

1. **Correct Gujarat Giants logo file:** the supplied file is a copy of Delhi's logo.
2. **Vercel and Supabase accounts** for deployment (`docs/deployment-guide.md`).
3. **SMTP or email API credentials** so contact messages are emailed as well as stored.
4. **Licensed player and team photographs**, or written permission to use them.
5. **Authorised live-score data provider:** none is publicly available. The import layer is provider-independent.
6. **GA4, Search Console and Clarity IDs:** the code reads them from environment variables and never invents them.

## Next session: suggested order

1. Import Season 10 and 11 squads and the Season 1–11 results and tables from official pages (`scripts/data/`), then extend `data:validate` with per-season points rules.
2. Write the 12 team-history and 5 player-career articles, then run `npm run assets:build`.
3. Add admin CRUD for teams, players, matches and standings, plus a media library.
4. Write the SEO research reports, using real tool exports if the owner provides them.
5. Make the seed skip unchanged rows. Re-seeding currently bumps every `updatedAt`, so sitemap `lastmod` values move to the seed time even when nothing changed. Hub pages now take the latest record date instead of the request time.
