# Testing report

Date: 10 December 2026. All tests ran against a local production build (`next build` then `next start`) with a local PostgreSQL database seeded from the repository data, and `NEXT_PUBLIC_SITE_URL=https://pklschedule.org`. Browser tests used headless Chromium through Playwright. **The site has not been deployed, so nothing here was measured on the live domain.**

## Build and type checks

| Check | Result |
|---|---|
| `tsc --noEmit` | Pass, 0 errors |
| `next build` | Pass. About 550 pages pre-rendered |
| Shared first-load JavaScript | 103 kB |
| Heaviest routes | `/stats/compare/` 111 kB, team pages 110 kB, home 108 kB |
| Seed / import | 0 errors, 0 warnings (see `data-import-report.md`) |

## Links and routes

| Check | Result |
|---|---|
| Full internal link crawl from the home page | 551 pages, all HTTP 200, 0 broken links |
| Internal links without the trailing slash | 0 |
| Unknown URL | Custom 404 page, HTTP 404 |
| `/admin/` without a session | Redirects to `/admin/login/` |
| `/api/search` without a slash | 308 to `/api/search/` |
| `sitemap.xml`, `robots.txt`, `/og/?title=…` | 200 |

## Responsive layout

15 key pages × 6 widths (360, 390, 768, 1024, 1280, 1440 px). Pages: home, schedule, points table, a team, players, a player, stats, comparison tool, a record, Season 13 tracker, an article, rules, Season 12 auction, contact, a match.

Each run checked horizontal overflow, browser console errors and the number of H1 elements.

| Run | Result |
|---|---|
| First run | Overflow on `/schedule/` at 360 px and on team pages at 360 and 390 px (match card header and tab panel) |
| After fix | 0 overflow, 0 console errors, exactly one H1 on all 90 combinations |
| After the final font change | Same: 0 issues |
| After the career import and new articles | Same: 0 issues |

## Accessibility

- Lighthouse accessibility on 18 page types: **100 on all 18** after fixes. These were: home, schedule, points table, teams, a team, players, a player, stats, compare, a record, Season 13 tracker, news, an article, rules, an auction page, contact, a match, the author page.
- Fixed during testing:
  - The article H1 was almost invisible (contrast 1.1:1). It is now 17.7:1, and every page type was re-checked with a script that measures H1 contrast.
  - White text on orange buttons (2.8:1). Buttons now use navy text (6.7:1).
  - Orange label text on light backgrounds (3.5:1). Now uses the darker orange (4.9:1 or higher).
  - Small grey text in the footer and on light grey panels was raised to 4.5:1 or more.
  - Link accessible names now include the visible text.
  - Heading order on the players page and article lists was corrected.
  - The article table got a header label.
- Keyboard: skip-to-content link, visible focus outline, labelled form fields with error messages tied to them (`aria-describedby`).

## Performance (Lighthouse 12, final build)

Lighthouse simulates a mid-range phone on a slow 4G connection for "mobile". Scores vary by a few points between runs.

| Page | Device | Performance | Accessibility | Best practices | SEO | LCP | CLS | TBT |
|---|---|---|---|---|---|---|---|---|
| `/` | mobile | 96 | 100 | 100 | 100 | 2.6 s | 0 | 100 ms |
| `/` | desktop | 100 | 100 | 100 | 100 | 0.6 s | 0 | 0 ms |
| `/teams/puneri-paltan/` | mobile | 88 | 100 | 100 | 100 | 2.6 s | 0 | 380 ms |
| `/teams/puneri-paltan/` | desktop | 100 | 100 | 100 | 100 | 0.6 s | 0 | 20 ms |
| `/news/dabang-delhi-win-pkl-season-12-final-report/` | mobile | 96 | 100 | 100 | 100 | 2.6 s | 0 | 130 ms |
| `/news/dabang-delhi-win-pkl-season-12-final-report/` | desktop | 100 | 100 | 100 | 100 | 0.6 s | 0 | 0 ms |
| `/points-table/` | mobile | 94 | 100 | 100 | 100 | 2.6 s | 0 | 180 ms |
| `/points-table/` | desktop | 100 | 100 | 100 | 100 | 0.6 s | 0 | 0 ms |
| `/players/ayan-lohchab/` | mobile | 97 | 100 | 100 | 100 | 2.4 s | 0 | 120 ms |
| `/players/ayan-lohchab/` | desktop | 100 | 100 | 100 | 100 | 0.5 s | 0 | 0 ms |
| `/stats/compare/` | mobile | 87 | 100 | 100 | 100 | 2.6 s | 0 | 410 ms |
| `/stats/compare/` | desktop | 100 | 100 | 100 | 100 | 0.6 s | 0 | 10 ms |

Re-run after charts were changed to load only when scrolled near (two mobile runs each, 10 December 2026):

| Page | Device | Performance | Accessibility | Best practices | SEO | LCP | TBT |
|---|---|---|---|---|---|---|---|
| `/teams/dabang-delhi/` | mobile | 90, 95 | 100 | 100 | 100 | 2.5–2.6 s | 150–320 ms |
| `/stats/compare/` | mobile | 87, 89 | 100 | 100 | 100 | 2.6 s | 340–400 ms |
| `/players/pardeep-narwal/` (with career table) | mobile | 97, 97 | 100 | 100 | 100 | 2.3–2.4 s | 100–130 ms |
| `/blog/top-10-raiders-pkl-history/` | mobile | 96, 96 | 100 | 100 | 100 | 2.5–2.6 s | 130 ms |

Changes that produced these numbers:
- Charts load only on the client and only where used. Team pages went from 247 kB to 110 kB of first-load JavaScript.
- Fonts switched to `next/font/local` with preloading. The home page's mobile LCP went from 3.1 s to 2.6 s and its score from 88 to 96.

Charts now load only when they scroll near the screen. Team pages improved (blocking time down from 380 ms to 150–320 ms). The comparison page did not change much, because its chart sits near the top of the page and has to load straight away; its remaining blocking time comes from the chart library itself.

For comparison, the existing pklschedule.com home page scored 92 (mobile) and 93 (desktop) on performance in the same Lighthouse version, with a 2.9 s mobile LCP.

## Functional tests (browser)

| Flow | Expected | Result |
|---|---|---|
| Contact form submitted within 3 seconds | Rejected with a "please wait" message | Pass |
| Contact form with the hidden honeypot field filled | Shows success but stores nothing | Pass: success shown, message absent from the admin inbox |
| Genuine contact message after 3 seconds | Success message, stored | Pass: shown in `/admin/messages/` |
| `/admin/` without login | Redirect to login | Pass |
| Login with a wrong password | Error message, no session | Pass: "Email or password is incorrect." |
| Login with correct details | Dashboard | Pass |
| Facts, tracker updates, articles, messages, audit log pages | Load behind login | Pass (all 200) |
| Article preview `?preview=1` without login | Redirect to login | Pass |
| Article preview and edit with login | Render | Pass |
| Admin pages `robots` meta | `noindex, nofollow` | Pass |
| Login recorded in the audit log | Row written | Pass |
| Results filter by team, then by stage | List narrows without reload | Pass: 126 links → 27 for one team → 9 with a stage added |
| Player directory search and role filter | List narrows without reload | Pass: search "ayan" leaves Ayan Lohchab plus the fixed leaderboard links; the Defender filter narrows the list |
| Comparison tool: change team, switch tab | Table updates, tab switches | Pass |

Not tested end to end: the editor (non-admin) role, because only an admin account exists. The permission rule (editors cannot publish, reject, schedule or change facts) is enforced in the server actions and was checked by code review.

## Data integrity checks

- Season 12 standings: 108 wins and 108 losses, 18 matches per team, no ties.
- All 117 Season 12 matches have a venue, a start time, scores and a winner. The winner matches the higher score in every non-tied match, and tied matches carry a tie-breaker note.
- Champions for Seasons 1–12 match the official list of seasons won on each team profile.
- Every published Season 13 tracker update has a source link.

## Fact-check corrections made during review

Article and page claims were checked against the imported official data. These errors were found and corrected before publishing:

1. Navdeep's position described as "corner" (corrected).
2. Number of Delhi vs Puneri meetings in Season 12 (corrected to 4, with Delhi winning 3).
3. Dabang Delhi's league tie-breaker record (corrected to 2 wins out of 3).
4. A Puneri Paltan claim about score difference (corrected).
5. U Mumba's tie-breaker results (corrected to 2 of 4).
6. A raid-point gap comparison in the Ayan Lohchab article (corrected).
7. The finals margins in the winners list (four finals were won by 3 points or fewer) and the count of finalists (corrected).
8. Pawan Sehrawat's all-time ranking (corrected to 4th for raid points with 1,340, and 3rd for total points with 1,410).
9. Season 12 figures in the Puneri Paltan analysis aligned to the stats table (159 raid points, 62 tackle points for the named players).
10. Placeholder text in a finals section removed.

## Known limitations

- Not deployed: no live URL, no field data and no Search Console data yet.
- Season 13 fixtures, squads and results do not exist yet. The match import needs a small change for Season 13 when fixtures are published (see `docs/api-integration.md`).
- No live-score feed.
- The contact form stores messages but does not send email notifications. Add an email provider if notifications are needed.
- The Rich Results Test and PageSpeed Insights need a public URL; run them after launch.
