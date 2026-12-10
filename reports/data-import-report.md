# Data import report

Import run: 10 December 2026 (`prisma/seed.ts`). Source data verified on: 10 December 2026.
Machine-readable log: `reports/data-import-log.json`.

Result: **0 errors, 0 warnings, 0 duplicates.**

## Records imported

| Table | Rows | Source |
|---|---|---|
| Sources | 28 | 17 official league sources (16 pages plus the official player profiles), 9 Khel Now articles, 1 reference (Wikipedia), 1 editorial (our editorial policy) |
| Teams | 12 | Official team profiles |
| Seasons | 13 | Seasons 1–12 from official team profiles and the Wikipedia finals table; Season 13 as UPCOMING |
| Players | 316 | 236 from squads and stats, 3 found only in match data, 77 former players created from official player profiles |
| Squad entries (Season 12) | 235 | Official team profiles |
| Staff | 24 | Official team profiles |
| Venues | 4 | Season 12 fixtures |
| Matches (Season 12) | 117 | Official fixtures page: 108 league, 8 playoff, 1 final |
| Match performances | 1,286 | Top performers on the official fixtures data |
| Standings (Season 12) | 12 | Official standings page |
| Team season records | 128 | Official team profiles, Seasons 1–12 |
| Team all-time records | 12 | Official team profiles |
| Season 12 stat leaders | 608 | Official stats page |
| Player season records | 1,193 | Official player profiles: one row per player per PKL season, Seasons 1–12, for 297 players |
| All-time leaders | 400 | Official All Seasons stats pages: top 50 in 8 categories, as of 31 October 2025 |
| Awards | 24 | Season awards |
| Season 13 facts | 12 | 10 CONFIRMED, 1 REPORTED, 1 EXPECTED |
| Season 13 tracker updates | 10 | 4 CONFIRMED, 6 REPORTED; all with a source link |
| Categories | 15 | Editorial |
| Articles | 21 | Written for this site (8 news, 13 blog) |
| CMS pages | 22 | Rules (6), about and policies (8), auction (7), plus the home page copy |
| Admin users | 1 | From environment variables |

All 400 all-time leader rows now link to a player profile on this site (217 before the profile import). Former players who are not in a Season 12 squad have their own profile pages, built from their official career records.

Of the 316 players, 19 have no statistics on record (Season 12 squad members who have not played a PKL match). Their profiles exist but are `noindex` and left out of the sitemap, so the site does not publish near-empty pages for search.

## Player career import (official player profiles)

Imported on 10 December 2026 from the league's player profile pages (`https://www.prokabaddi.com/players/{name}-profile-{id}`), which embed each player's statistics as page data. 316 profiles were saved: every player already on the site, plus every player on the all-time leaderboards. The league's own "last updated" stamps on these profiles run from 17 October 2025 to 3 July 2026, all after Season 12 ended.

| Item | Count |
|---|---|
| Profiles saved and parsed | 316 of 316 |
| Profiles with PKL season records | 297 |
| Player season rows imported | 1,193 |
| Former players added as new profiles | 77 |
| Players with a date of birth | 272 of 316 (193 of 239 before) |
| Players with a nationality | 316 of 316 |

Only Pro Kabaddi League records (the profile's `PKL-M` competition) are used. The profiles also list domestic competitions; those are ignored, and domestic sides are left out of each player's team list.

Checks and findings:

- **Totals match the leaderboards.** For the top 10 raiders and defenders, the career totals on each profile equal the figures on the official all-time leaderboards. Devank Dalal's Season 12 row (16 matches, 272 points, 271 raid points, 15 Super 10s) matches the Season 12 stats table.
- **One duplicated season row in the source.** Surender Nada's profile lists his Season 6 row twice (1 match, 16 points). The normaliser keeps one copy; his season points then add up to his career total of 314.
- **Match counts that do not add up (13 players).** For 13 players the official career match total is higher than the sum of their season rows. Examples: Mahipal Narwal 43 vs 34, Ranjith Chandran 120 vs 112, Jeeva Kumar 143 vs 136, Himanshu 80 vs 78. Points add up for all 13. The cause is not published. The site shows both figures as published, with a note on the player page, and does not change either.
- **Season rows with no team (3).** Naveen Kumar (Season 12), Gangaram Tanu Ram (Season 11) and V. Ajit Kumar (Season 12) have season rows with an empty team list. The site shows "Not listed" rather than guessing a team.
- **Players who share a name.** Two players are named Naveen Kumar. The second one imported gets the official id in his address (`/players/naveen-kumar-2296/`).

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
| Player dates of birth (44 players) | Not published on their official profiles; left empty rather than guessed. |
| Season 13 auction prices, retentions, released players | Not yet announced. The auction pages say so and show Season 12 figures, labelled as such. |
| pklschedule.com posts | Not imported as-is. Useful topics were rewritten from verified sources (owner's choice: "rewrite and improve"). |

## Checks run after import

- Every Season 12 match has two teams, a venue, a start time and a result; the winner matches the higher score, or the tie-breaker note explains a tie.
- The standings add up: 108 wins and 108 losses, 18 league matches per team, no ties.
- The Season 12 final record (Dabang Delhi K.C. 31, Puneri Paltan 28) matches the official fixture data and the finals table.
- Every published Season 13 tracker update has a source link (enforced by the admin panel as well).
- Article statistics were checked against the stats table; corrections made during review are listed in the testing report.

## Repeating the import

See `docs/api-integration.md`. In short: save the official pages, run `npm run data:extract`, `npm run data:normalize` and `npm run data:alltime`, run `scripts/data/normalize_players.py` on the saved player profiles, review the git diff of `data/`, then run `npm run db:seed`.
