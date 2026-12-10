# Database schema

PostgreSQL, managed with Prisma (`prisma/schema.prisma`). Migrations live in `prisma/migrations/`:

- `20261210134447_init`: all core tables
- `20261210140308_all_time_leaders`: the `AllTimeLeader` table

## Enums

| Enum | Values | Used for |
|---|---|---|
| `SourceType` | OFFICIAL_LEAGUE, OFFICIAL_FRANCHISE, OFFICIAL_PLAYER, JOURNALISM, REFERENCE, EDITORIAL | How authoritative a source is |
| `DataStatus` | PENDING, VERIFIED, PUBLISHED, REJECTED | Editorial state of articles, tracker updates and imported rows |
| `InfoLabel` | CONFIRMED, REPORTED, EXPECTED | Season 13 certainty label shown on the page |
| `MatchStatus` | SCHEDULED, LIVE, COMPLETED, ABANDONED | Match state |
| `PlayerGroup` | RAIDER, DEFENDER, ALL_ROUNDER | Squad role |
| `StatKind` | PLAYER, TEAM | Stat leaderboard type |
| `ArticleSection` | NEWS, BLOG | URL section of an article |
| `Role` | ADMIN, EDITOR | Admin permissions |

## Provenance

`Source` is the centre of the schema. Every sports-data table (`Team`, `Season`, `Match`, `Standing`, `TeamSeason`, `StatLeader`, `AllTimeLeader`, `SquadEntry`, `StaffAssignment`, `Award`, `Announcement`) has a `sourceId` pointing to the page the data came from, with its `url`, `type` and `verifiedOn` date. Pages render this as a "Source" note.

## Sports data

| Table | Key fields | Notes |
|---|---|---|
| `Team` | slug, officialId, name, shortName, city, homeVenue, titles, colours, summary, history | 12 franchises. `officialId` is the league's team ID. |
| `Season` | id (1–13), name, year, status, champion, runner-up, final score, venue and date, top performers | Season 13 has status UPCOMING and no fixtures. |
| `Venue` | name, city | From Season 12 fixtures. |
| `Player` | slug, officialId, name, nationality, dateOfBirth | Players from Season 12 squads, stats and match data. |
| `SquadEntry` | season, team, player, position, group, jersey, isCaptain | Unique per season, team and player. Season 12 only; Season 13 squads are not published. |
| `StaffAssignment` | season, team, name, role | Coaches and staff. |
| `Match` | officialId, season, order, stage, startsAt, venue, home/away team, scores, winner, tieBreaker, status | 117 Season 12 matches: 108 league, 8 playoff and 1 final. |
| `MatchPerformance` | match, player, points, role | Top performers per match from the official scorecards. |
| `MatchEvent` | match, minute, type, detail | Reserved for live data; empty. The site shows no live scores without a verified feed. |
| `Standing` | season, team, position, played, won, lost, tied, score difference, points, qualification | Season 12 final table. |
| `TeamSeason` | season, team, record, all-outs, tackle points, season leaders | Per-team season summaries from official team profiles (Seasons 1–12). |
| `TeamAllTime` | teamSlug, record, all-time leaders | Franchise totals from the official team profiles. |
| `StatLeader` | season, category, kind, rank, value, team or player | Season 12 leaderboards from the official stats table. |
| `AllTimeLeader` | category, rank, officialPlayerId, playerName, player (optional link), teamName, matches, value, asOf | Top 50 in 8 all-time categories. Retired players have no `Player` row, so the link is optional. |
| `Award` | season, name, winner | Season awards. |

## Season 13 tracker

| Table | Key fields | Notes |
|---|---|---|
| `SeasonFact` | key, label, value, infoLabel, note, sourceUrl, sortOrder | The facts table on `/seasons/season-13/` (start window, auction, venues and so on). Admin-only edits. |
| `Announcement` | date, title, body, category, label, status, source | The tracker timeline. Only `PUBLISHED` rows show publicly, and publishing requires a source link. |

## Editorial content

| Table | Key fields | Notes |
|---|---|---|
| `Author` | slug, name, bio, interests | Vikas Sharma. |
| `Category` | slug, name, description | 15 categories. Empty categories are `noindex` and left out of the sitemap. |
| `Article` | slug, section, title, seoTitle, metaDescription, excerpt, body (Markdown), category, author, status, publishedAt, scheduledFor, faq (JSON), sources (JSON) | Public only when `PUBLISHED` and `publishedAt <= now()`. |
| `ArticleTeam` | article, team | Links articles to team pages ("Teams in this story" and related articles). |
| `Page` | slug, title, seoTitle, metaDescription, body, faq | Rules, policies, about, auction pages. Slashes in slugs map to nested URLs (`auction/season-13`). |

## Operations and security

| Table | Key fields | Notes |
|---|---|---|
| `ContactMessage` | name, email, subject, message, ipHash, handled | Visible only in the admin panel. |
| `AdminUser` | email, passwordHash (bcrypt), role | |
| `AuditLog` | actor, action, entity, entityId, detail, createdAt | Every admin change and login. |
| `RateLimit` | key, count, windowEnd | Fixed-window counters for login, contact and search. |

## Import behaviour

`prisma/seed.ts` is idempotent:

- Sports data is upserted on natural keys (`officialId`, `[seasonId, teamId]` and so on), so re-running it refreshes figures without duplicates.
- `AllTimeLeader` is replaced in full on each run.
- Articles, pages, Season 13 facts and announcements are created if missing and left alone if they exist, so edits made in the admin panel survive deploys. `FORCE_CONTENT=1` overwrites them from the files.
- The admin user is created once and never overwritten.
- Each run writes `reports/data-import-log.json` with counts, warnings and errors.
