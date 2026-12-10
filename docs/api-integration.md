# Data sources and integration

## Principles

1. Official league pages first. Named, dated media reports second, always labelled REPORTED. Our own reasoning last, labelled EXPECTED.
2. Only public pages. No login-protected, paid or rate-limited endpoints are used, and no restrictions are bypassed. Requests are made one at a time.
3. Nothing imported is published automatically. Imports write data files; the seed loads them; Season 13 updates go through the editorial workflow.
4. Every row keeps its source URL and verification date.

## Official data (prokabaddi.com)

The league's public pages render their data into the HTML as JSON (`window.<name> = {...}`). We save the pages and read that JSON, which gives exactly the figures the league displays.

| Data | Page | Embedded object |
|---|---|---|
| Season 12 standings | https://www.prokabaddi.com/standings | `standingsData` |
| Season 12 fixtures and results (117 matches, top performers) | https://www.prokabaddi.com/schedule-fixtures-results | `fixtureWidgetData` |
| Season 12 player and team stat tables | https://www.prokabaddi.com/stats | `statsListingData` |
| Team details, squads, staff and season-by-season record | https://www.prokabaddi.com/teams/{team-profile} (12 pages) | `teamDetailsWidgetData`, `squadDetailsWidgetData` |
| All-time leaders, Seasons 1–12 (8 categories) | https://www.prokabaddi.com/stats/0-{statId}-{category}-statistics | `statsWidgetData` |
| Player career records, season by season (316 players) | https://www.prokabaddi.com/players/{name}-profile-{id} | `playerStatsWidgetData` |
| Season 12 auction figures | Official auction articles on prokabaddi.com (linked from the auction pages) | Article text |

The 12 team profile URLs are listed in `data/sources.json`.

## Reference and media sources

| Source | Used for | Label |
|---|---|---|
| Wikipedia, Pro Kabaddi League (finals table) | Past finals, scores and venues, cross-checked with the official `seasons_won` field on team profiles | Reference |
| Khel Now (9 dated articles) | Season 13 timing (June–July 2027 window), auction timing, media rights, coaching changes, New Young Player signings, the Pawan Sehrawat and Tamil Thalaivas dispute | REPORTED |

Full source rows, with URLs and dates, are in the `Source` table and on each page's source note.

## Refreshing the data

The pipeline in `scripts/data/` is plain Python 3 (needs `beautifulsoup4` and `lxml`).

1. Save the official pages listed above as HTML into a working folder, for example `raw/` (team profiles in `raw/teams/`, all-time stat pages in `raw/alltime/`, named by category). Use a normal browser or a single polite `curl` per page.
2. Extract the embedded JSON:

```bash
npm run data:extract -- raw/*.html raw/teams/*.html raw/alltime/*.html
```

3. Normalise into `data/*.json`:

```bash
npm run data:normalize -- raw data
```

4. Rebuild the all-time leaderboards:

```bash
npm run data:alltime -- raw/alltime data/records-alltime.json
```

   Player careers: save each player profile page as `raw/players/{officialId}.html` (the `id` at the end of the profile address; the name part of the address can be any text), extract the JSON, then normalise:

```bash
npm run data:extract -- raw/players/*.html
```

```bash
python3 scripts/data/normalize_players.py raw/players data/player-careers.json
```

   The script keeps only PKL records, removes season rows the source repeats word for word, and prints every player whose season rows do not add up to the career totals. Read that list before loading.

5. Review the diff of `data/*.json` in git, then load it:

```bash
npm run db:seed
```

6. Check `reports/data-import-log.json` for warnings and errors.

## Known data differences

The league publishes some Season 12 player totals in two places that do not always agree: the team profile pages (season leaders) and the stats table. The differences are small, for example:

| Player | Team profile | Stats table |
|---|---|---|
| Ayan Lohchab (raid points) | 317 | 316 |
| Devank Dalal (raid points) | 273 | 271 |
| Alireza Mirzaian (raid points) | 201 | 197 |
| Aditya Shinde (raid points) | 164 | 159 |
| Ashu Malik (raid points) | 157 | 152 |
| Gaurav Khatri (tackle points) | 64 | 62 |
| Saurabh Nandal (tackle points) | 53 | 52 |

Leaderboards, records and articles use the stats table. Team pages show the team-profile figures with a note explaining the difference.

## Season 13 updates

Season 13 changes (dates, auction, squads, venues) are entered in the admin panel:

- `/admin/announcements/` for tracker updates. Each needs a source link to be published.
- `/admin/facts/` for the facts table (admin only), where each fact carries a CONFIRMED, REPORTED or EXPECTED label.

When the league publishes the Season 13 fixtures, save the fixtures page and run steps 2, 3 and 5. The normaliser reads each match's season from the league's series name and writes one file per season (`data/matches-s13.json`). Matches not yet played load as SCHEDULED with no scores or winner, and abandoned matches as ABANDONED. The seed loads every `data/matches-s{N}.json` file. Once Season 13 matches exist, `/schedule/` shows a Season 13 fixtures section automatically. Only fixtures the league has published are shown; nothing is added by hand or guessed.

## Live scores

There is no live data feed. `/live-scores/` says so plainly, directs readers to the league's official website and broadcast partners, and links to our results and schedule pages. It never links to unofficial streams. A licensed feed can be added later by writing `Match` and `MatchEvent` rows from a server-side job; any API key must stay in server environment variables.
