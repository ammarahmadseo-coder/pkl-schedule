# Data import report

Import run: 10 December 2026 (`prisma/seed.ts`). Source data verified on: 10 December 2026.
Machine-readable log: `reports/data-import-log.json`.

Result: **0 errors, 0 warnings, 0 duplicates.**

## Records imported

| Table | Rows | Source |
|---|---|---|
| Sources | 27 | 16 official league pages, 9 Khel Now articles, 1 reference (Wikipedia), 1 editorial (our editorial policy) |
| Teams | 12 | Official team profiles |
| Seasons | 13 | Seasons 1–12 from official team profiles and the Wikipedia finals table; Season 13 as UPCOMING |
| Players | 239 | 236 from squads and stats, 3 more found only in match data |
| Squad entries (Season 12) | 235 | Official team profiles |
| Staff | 24 | Official team profiles |
| Venues | 4 | Season 12 fixtures |
| Matches (Season 12) | 117 | Official fixtures page: 108 league, 8 playoff, 1 final |
| Match performances | 1,286 | Top performers on the official fixtures data |
| Standings (Season 12) | 12 | Official standings page |
| Team season records | 128 | Official team profiles, Seasons 1–12 |
| Team all-time records | 12 | Official team profiles |
| Season 12 stat leaders | 608 | Official stats page |
| All-time leaders | 400 | Official All Seasons stats pages: top 50 in 8 categories, as of 31 October 2025 |
| Awards | 24 | Season awards |
| Season 13 facts | 12 | 10 CONFIRMED, 1 REPORTED, 1 EXPECTED |
| Season 13 tracker updates | 10 | 4 CONFIRMED, 6 REPORTED; all with a source link |
| Categories | 15 | Editorial |
| Articles | 15 | Written for this site (8 news, 7 blog) |
| CMS pages | 22 | Rules (6), about and policies (8), auction (7), plus the home page copy |
| Admin users | 1 | From environment variables |

Of the 400 all-time leader rows, 217 link to a player profile on this site. The other 183 are retired players or players not in a Season 12 squad; their names and figures are shown in the records tables without a profile link.

Of the 239 players, 45 have no statistics on record (squad members who did not feature in any leaderboard or top-performer list). Their profiles exist but are `noindex` and left out of the sitemap, so the site does not publish near-empty pages for search.

## Source priority

1. Official league pages (prokabaddi.com): everything about Seasons 1–12 that the league publishes.
2. Reference: Wikipedia's finals table for past final scores and venues, cross-checked against the official list of seasons each team won. All 12 champions match.
3. Journalism: Khel Now, for Season 13 news. Shown as REPORTED with the article date.
4. Editorial: our own explanations, shown as EXPECTED where they concern the future.

## Discrepancy between two official sources

The league shows Season 12 player totals in two places: each team's profile page (season leaders) and the league-wide stats table. They usually match, but not always:

| Player | Stat | Team profile | Stats table | Difference |
|---|---|---|---|---|
| Ayan Lohchab | Raid points | 317 | 316 | 1 |
| Devank Dalal | Raid points | 273 | 271 | 2 |
| Alireza Mirzaian | Raid points | 201 | 197 | 4 |
| Aditya Shinde | Raid points | 164 | 159 | 5 |
| Ashu Malik | Raid points | 157 | 152 | 5 |
| Gaurav Khatri | Tackle points | 64 | 62 | 2 |
| Saurabh Nandal | Tackle points | 53 | 52 | 1 |

The cause is not published. One plausible explanation is that the two pages count playoff or tie-breaker contributions differently, but this has not been confirmed.

Decision:

- Leaderboards, records, player pages and articles use the **stats table**, because it is the league's dedicated statistics source and is consistent across all players.
- Team pages show the team-profile figures (they come from the same profile as the rest of that page), with a visible note explaining that the stats table can differ by a few points.

If the league corrects either source, re-running the import updates both.

## What was not imported, and why

| Data | Reason |
|---|---|
| Season 13 fixtures, venues, squads and results | Not published by the league. The site says so and shows no placeholders. |
| Live scores | No licensed live feed. `/live-scores/` explains this; no scores are simulated. |
| Player photos and team logos | Not licensed for reuse. Original monogram marks are used instead. |
| Player dates of birth | Not consistently published; left empty rather than guessed. |
| Season 13 auction prices, retentions, released players | Not yet announced. The auction pages say so and show Season 12 figures, labelled as such. |
| pklschedule.com posts | Not imported as-is. Useful topics were rewritten from verified sources (owner's choice: "rewrite and improve"). |

## Checks run after import

- Every Season 12 match has two teams, a venue, a start time and a result; the winner matches the higher score, or the tie-breaker note explains a tie.
- The standings add up: 108 wins and 108 losses, 18 league matches per team, no ties.
- The Season 12 final record (Dabang Delhi K.C. 31, Puneri Paltan 28) matches the official fixture data and the finals table.
- Every published Season 13 tracker update has a source link (enforced by the admin panel as well).
- Article statistics were checked against the stats table; corrections made during review are listed in the testing report.

## Repeating the import

See `docs/api-integration.md`. In short: save the official pages, run `npm run data:extract`, `npm run data:normalize` and `npm run data:alltime`, review the git diff of `data/`, then run `npm run db:seed`.
