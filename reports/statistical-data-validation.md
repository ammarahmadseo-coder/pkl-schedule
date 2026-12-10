# Statistical data validation

Last run: 10 December 2026. Re-run at any time with `npm run data:validate`; it exits with code 1 if any check fails, so it can run in CI or before a deploy.

## P0: points table score difference did not equal For minus Against

### What the previous build showed

On 11 of the 12 Season 12 rows, the *For* and *Against* columns did not subtract to the *SD* column. Example: Puneri Paltan showed 819 for, 728 against and SD +88. 819 − 728 is 91.

### Root cause

The figures came from two different definitions in the same official standings feed:

| Field in the official feed | What it actually covers |
|---|---|
| `score_diff` | 18 league matches, regulation time |
| `points_scored`, `points_conceded` | All matches the team played, **including playoffs**. They also differ from the scorecard totals wherever a tie-breaker was played. |

Evidence, recomputed from the site's own 117 Season 12 scorecards:

| Team | League For − Against (scorecards) | Official `score_diff` | Official scored − all-match scorecard total | Tie-breaker matches |
|---|---:|---:|---:|---:|
| Puneri Paltan | 680 − 592 = +88 | +88 | 27 | 5 |
| Dabang Delhi K.C. | 640 − 602 = +38 | +38 | 27 | 4 |
| Bengaluru Bulls | 652 − 555 = +97 | +97 | 18 | 4 |
| Telugu Titans | 661 − 616 = +45 | +45 | 5 | 1 |
| Haryana Steelers | 697 − 657 = +40 | +40 | 15 | 3 |
| U Mumba | 632 − 624 = +8 | +8 | 23 | 4 |
| Patna Pirates | 671 − 661 = +10 | +10 | 6 | 1 |
| Jaipur Pink Panthers | 603 − 651 = −48 | −48 | 12 | 2 |
| UP Yoddhas | 596 − 661 = −65 | −65 | 6 | 1 |
| Tamil Thalaivas | 621 − 657 = −36 | −36 | 0 | 0 |
| Gujarat Giants | 577 − 650 = −73 | −73 | 10 | 2 |
| Bengal Warriorz | 698 − 802 = −104 | −104 | 7 | 1 |

- The official score difference matches the league scorecards for **12 of 12** teams. The displayed SD was correct.
- The *For* and *Against* columns were wrong for this table, because they mixed in playoff matches.
- Tamil Thalaivas played no playoff match and no tie-breaker, and its official figures match the scorecards exactly. Every team with a remaining gap played at least one tie-breaker. The most likely explanation is that tie-breaker points are included in the feed's totals. The league does not document this, so this report does not state it as fact.

### Fix

- `prisma/seed.ts` now computes *For* and *Against* from the 108 completed league scorecards.
- It refuses to seed if, for any team, played, won, score difference or league points disagree with the official standings.
- The table legend now explains that *For* and *Against* count league matches in regulation time. The summary text under the table was rewritten.
- The official all-match figures are still kept in `data/standings-s12.json` for reference. They are no longer displayed in the league table.

Result: For − Against = SD on 12 of 12 rows.

Side effect on the page text: the league's top-scoring side over the 18 league matches was **Bengal Warriorz (698)**, not Patna Pirates (850). The old figure was Patna's total across all 22 matches, playoffs included. Bengaluru Bulls conceded the fewest (555).

## Automated checks (`scripts/validate/data-checks.ts`)

| Check | Result |
|---|---|
| Standings: played = won + lost + tied | PASS (12) |
| Standings: Season 12 points = 2 × wins + ties (Season 12 rule; earlier seasons used different points systems and are not checked with this formula) | PASS (12) |
| Standings: For − Against = score difference | PASS (12) |
| Standings match league scorecards (played, won, score difference) | PASS (12) |
| Standings: unique positions per season | PASS |
| Matches: winner is one of the two teams | PASS (117) |
| Matches: higher score wins (level scores are decided by a tie-breaker) | PASS (117) |
| Matches: level scores have a recorded tie-breaker | PASS (117) |
| Matches: no team plays itself | PASS (117) |
| Matches: no duplicate fixtures | PASS (117) |
| Match performances: the player's team took part in the match | PASS |
| Players: no duplicate official IDs | PASS (316) |
| Seasons: every completed season has a champion and runner-up | PASS (12) |
| Season 12: champion equals final winner | PASS |
| Season 13: no verified fixtures before an official announcement | PASS |

**15 of 15 passed.**

## Known, documented differences (not errors)

- **13 player season rows:** the official per-season match count differs from the player's career match total. Each affected player page shows a note, and the full list is in `reports/data-import-report.md`.
- **Surender Nada:** the source repeats his Season 6 row word for word. The duplicate is dropped on import and logged.

## Not yet validated: no source data held

The site holds full league tables only for Season 12. For Seasons 1–11 it holds champions, runners-up and final scores, which come from the official champions list. Match-by-match records for those seasons have not been imported, so no standings checks run on them. See `reports/PROJECT-STATUS.md`.
