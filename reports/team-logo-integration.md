# Team logo integration

Date: 10 December 2026

## Source of the supplied logos

The logos were found in the owner's media library on pklschedule.com: the WordPress export uploaded earlier lists them as attachments under `wp-content/uploads/2026/07/`. They were downloaded read-only; pklschedule.com was not changed. The original files are kept unmodified in `assets-source/teams/`.

## Build

`scripts/assets/build_assets.py` (run with `npm run assets:build`):

- trims empty transparent margins;
- centres each logo on a square transparent canvas, keeping its aspect ratio (no stretching, recolouring or redrawing);
- writes WebP files at 256 px (team pages), 160 px (cards and grids) and 96 px (tables and lists).

## Registry

`lib/team-assets.ts` (`TEAM_LOGOS`, `teamLogo(slug, size)`). This is the only place that maps teams to files.

| Team | Supplied file | Output | Status |
|---|---|---|---|
| Bengal Warriorz | `Bengal_Warriors_Logo.png` (310×322, transparent; current "Warriorz" mark) | `/images/teams/bengal-warriorz.webp` (+ `-160`, `-96`) | Integrated |
| Bengaluru Bulls | `Bengaluru_Bulls.svg_.webp` | `/images/teams/bengaluru-bulls.webp` (+ `-160`, `-96`) | Integrated |
| Dabang Delhi K.C. | `Dabang-Delhi-K.C.png` | `/images/teams/dabang-delhi.webp` (+ `-160`, `-96`) | Integrated |
| Gujarat Giants | `Gujarat-Giants-supplied-red-bg.png` (1200×675, supplied by the owner on 10 Dec 2026); red background removed into `Gujarat-Giants.png` | 96 / 160 / 256 WebP | Done |
| Haryana Steelers | `Haryana-Steelers.png` | `/images/teams/haryana-steelers.webp` (+ `-160`, `-96`) | Integrated |
| Jaipur Pink Panthers | `Jaipur-Pink-Panthers.png` | `/images/teams/jaipur-pink-panthers.webp` (+ `-160`, `-96`) | Integrated |
| Patna Pirates | `Patna-Pirates.png` | `/images/teams/patna-pirates.webp` (+ `-160`, `-96`) | Integrated |
| Puneri Paltan | `Puneri-Paltan.png` | `/images/teams/puneri-paltan.webp` (+ `-160`, `-96`) | Integrated |
| Tamil Thalaivas | `Tamil-Thalaivas.jpg` (white background, no transparency) | `/images/teams/tamil-thalaivas.webp` (+ `-160`, `-96`) | Integrated |
| Telugu Titans | `Telugu-Titans.png` (white background) | `/images/teams/telugu-titans.webp` (+ `-160`, `-96`) | Integrated |
| U Mumba | `U-Mumba.png` | `/images/teams/u-mumba.webp` (+ `-160`, `-96`) | Integrated |
| UP Yoddhas | `UP-Yoddhas.png` | `/images/teams/up-yoddhas.webp` (+ `-160`, `-96`) | Integrated |

**Result: 12 of 12 logos integrated.**

`Bengal-Warriorz.png` (119×100, older "Warriors" mark) was also supplied. It is kept in `assets-source/` but not used.

### Gujarat Giants

The first file named `Gujarat-Giants.png` was a copy of the Dabang Delhi K.C. logo (MD5 `08a7871293dde0cd2be22db56759f48a`). The owner then supplied the correct logo on a red background. `scripts/assets/build_assets.py` uses a version with the background removed: red pixels connected to the image edge, plus the enclosed red gap between the head and the raised arm, were made transparent. The red "GIANTS" lettering and the badge colours are untouched. Playwright check: the logo loads on the home page, the Gujarat Giants team page, the points table and search results, and no "GG" initials badge remains.

## Presentation

Each logo sits on a white tile (`components/TeamMark.tsx`). Two supplied logos have white backgrounds and U Mumba has black lettering, so a white tile keeps all 12 consistent and legible on both navy and light sections.

- Images have explicit `width` and `height`.
- Images are lazy-loaded, except large (96 px and above) placements.
- When a logo sits next to the team name, `alt` is empty to avoid duplicate announcements. The homepage logo grid gives each logo the alt text "Team name logo", because it has no visible names.

## Where logos appear

Because every component uses `TeamMark` or `teamLogo()`, the change applies sitewide:

| Component or page | Component |
|---|---|
| Homepage hero (logo grid of all 12 teams, linked) | `app/page.tsx` → `TeamMark` (fluid) |
| Homepage team cards, standings, leaders, title history | `TeamMark`, `StandingsTable`, `Leaderboard` |
| Team directory `/teams/` | `TeamMark` |
| All 12 team pages (hero, fixtures, results, head-to-head) | `app/teams/[slug]/page.tsx` |
| Schedule, results and match cards | `components/MatchCard.tsx` |
| Match scorecards `/matches/[id]/` | `app/matches/[id]/page.tsx` |
| Points table and season tables | `components/StandingsTable.tsx` |
| Season archive pages | `app/seasons/[slug]/page.tsx` |
| Player profiles (team history) | `app/players/[slug]/page.tsx` |
| Player directory rows | `components/PlayerDirectory.tsx` → `teamLogo()` |
| Stats hub, category leaderboards, records | `app/stats/*`, `app/records/[slug]`, `Leaderboard` |
| Team comparison (Team A vs Team B) | `components/Compare.tsx` → `teamLogo()` |
| Article pages (related teams) | `components/ArticleView.tsx` |
| Featured and social images for team articles and team pages | `scripts/assets/build_featured.py` |

Not yet showing logos:

- Auction tables are Markdown content pages and show team names only.
- Search results show text only.

## Rights note

Team logos are trademarks of their franchises. They are used only to identify the teams. The site's footer and disclaimer state that it is independent and not affiliated with or endorsed by the league, Mashal Sports or any franchise.
