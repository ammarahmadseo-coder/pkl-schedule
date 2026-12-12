"""Human visual-review decisions for the owner's archive PKL-Schedule-All-Unique-Lossless-WebP.zip.

Every banner was viewed at full size before this file was written (12 Dec 2026).
USE: placed on the page in the CSV, with alt text rewritten from what is visible.
QUARANTINE: not published; the reason is recorded in reports/IMAGE-QUALITY-VERIFICATION.csv.
Run: python3 scripts/images/review_decisions.py  ->  content/image-review.json
"""
import json
from pathlib import Path

USE = {
 # file: (destination path, kind, slug, alt text)
 "batch-01/01-homepage.webp": ("/", "pages", "home", "Illustrated kabaddi raider diving for the line under stadium lights, with the PKL Schedule logo and a Season 13 headline"),
 "batch-01/06-teams.webp": ("/teams/", "pages", "teams", "Twelve plain kabaddi jerseys in different team colours hung above an illustrated kabaddi court"),
 "batch-01/07-players.webp": ("/players/", "pages", "players", "Group of illustrated kabaddi players in purple and orange kits, one pointing forward, beside a player directory headline"),
 "batch-01/10-auction.webp": ("/auction/", "pages", "auction", "Illustrated auction scene with a gavel on a PKL Auction stand, a raised bid paddle and a retentions checklist"),
 "batch-02/01-seasons.webp": ("/seasons/", "pages", "seasons", "Golden champions trophy beside a timeline of season markers from S1 to S13, with an illustrated raider on the mat"),
 "batch-02/02-news.webp": ("/news/", "pages", "news", "Illustrated sports newsroom with a breaking news screen, a microphone and panels for team, player and Season 13 updates"),
 "batch-02/03-blog.webp": ("/blog/", "pages", "blog", "Laptop showing a kabaddi blog, stacked books labelled seasons, teams and players, and a trophy, in an illustrated arena"),
 "batch-02/04-how-to-play-kabaddi.webp": ("/how-to-play-kabaddi/", "pages", "how-to-play-kabaddi", "Beginner's diagram of a kabaddi raid in four steps, with a simple court showing the baulk, mid and bonus lines"),
 "batch-02/05-kabaddi-rules.webp": ("/kabaddi-rules/", "pages", "kabaddi-rules", "Referee's whistle and a kabaddi rulebook clipboard, with icons for raiding, tackling, scoring, fouls and match format"),
 "batch-02/06-kabaddi-positions.webp": ("/kabaddi-positions/", "pages", "kabaddi-positions", "Illustrated kabaddi court with labels marking the raider, two corners, two covers and an all-rounder"),
 "batch-02/07-kabaddi-scoring-system.webp": ("/kabaddi-scoring-system/", "pages", "kabaddi-scoring-system", "Kabaddi scoring guide: one point for a raid or tackle touch, two for an all out, one for a bonus, with a sample Team A v Team B scoreboard"),
 "batch-02/08-kabaddi-match-duration.webp": ("/kabaddi-match-duration/", "pages", "kabaddi-match-duration", "Stopwatch reading 40:00 beside panels for a 20-minute first half, a 5-minute interval and a 20-minute second half"),
 "batch-02/09-kabaddi-terms.webp": ("/kabaddi-terms/", "pages", "kabaddi-terms", "Glossary graphic defining raid, tackle, all out, bonus and do-or-die around an open dictionary icon"),
 "batch-02/10-about-us.webp": ("/about-us/", "pages", "about-us", "Illustrated desk with a laptop showing PKL Schedule, a microphone and fans, under an independent kabaddi coverage headline"),
 "batch-03/03-do-or-die-raid-explained.webp": ("/blog/do-or-die-raid-explained/", "blog", "do-or-die-raid-explained", "Raider in orange reaching past the raid line towards four defenders, with a do-or-die situation label"),
 "batch-03/05-most-successful-pkl-teams.webp": ("/blog/most-successful-pkl-teams/", "blog", "most-successful-pkl-teams", "Row of golden trophies in front of silhouetted players celebrating with raised arms"),
 "batch-03/07-pkl-season-12-best-defenders.webp": ("/blog/pkl-season-12-best-defenders/", "blog", "pkl-season-12-best-defenders", "Illustrated defenders in purple pinning a raider to the mat, beside a Season 12 best defenders shield"),
 "batch-03/09-pkl-season-12-tie-breakers-explained.webp": ("/blog/pkl-season-12-tie-breakers-explained/", "blog", "pkl-season-12-tie-breakers-explained", "Tie-breaker explainer showing a level 30–30 Team A v Team B scoreboard, five raids per side and a golden raid"),
 "batch-03/13-top-10-raiders-pkl-history.webp": ("/blog/top-10-raiders-pkl-history/", "blog", "top-10-raiders-pkl-history", "Unnamed illustrated raiders behind a podium numbered one to ten, with hall of fame banners"),
 "batch-04/04-pkl-13-auction-date-status.webp": ("/news/pkl-13-auction-date-status/", "news", "pkl-13-auction-date-status", "Gavel on a PKL Auction stand next to a desk calendar marked with a question mark"),
 "batch-04/05-pkl-media-rights-season-13-explained.webp": ("/news/pkl-media-rights-season-13-explained/", "news", "pkl-media-rights-season-13-explained", "Broadcast control room with a TV camera, mixing desk and screens showing a kabaddi match"),
 "batch-04/06-pkl-season-12-playoffs-recap.webp": ("/news/pkl-season-12-playoffs-recap/", "news", "pkl-season-12-playoffs-recap", "Illustrated raider diving on the mat beside an empty playoff bracket and a trophy"),
 "batch-04/07-pkl-season-13-start-date-latest.webp": ("/news/pkl-season-13-start-date-latest/", "news", "pkl-season-13-start-date-latest", "Large calendar icon with a check mark beside illustrated players in a tackle, under a Season 13 start date headline"),
 "batch-06/07-season-7.webp": ("/seasons/season-7/", "seasons", "season-7", "Season 7 (2019) title card with a champion's trophy, a film strip of history panels and illustrated raiders"),
 "batch-06/08-season-8.webp": ("/seasons/season-8/", "seasons", "season-8", "Season 8 (2021–22) title card with a trophy and illustrated players in a chain tackle"),
 "batch-06/09-season-9.webp": ("/seasons/season-9/", "seasons", "season-9", "Season 9 (2022) recap card with a raider in orange stretching through three defenders"),
 "batch-06/10-season-10.webp": ("/seasons/season-10/", "seasons", "season-10", "Season 10 (2023–24) title card with a champion's trophy and an illustrated raid"),
 "batch-06/11-season-11.webp": ("/seasons/season-11/", "seasons", "season-11", "Season 11 (2024) title card with a trophy, fireworks and defenders tackling a raider"),
 "batch-06/12-season-12.webp": ("/seasons/season-12/", "seasons", "season-12", "Season 12 (2025) title card with a trophy, an illustrated player portrait and a raid in progress"),
 "batch-06/13-season-13.webp": ("/seasons/season-13/", "seasons", "season-13", "Season 13 card with icons for start date, auction and transfer market updates, and a gavel"),
 "batch-07/01-compare.webp": ("/stats/compare/", "stats", "compare", "Comparison tool graphic with team v team and player v player radar charts"),
 "batch-07/02-high-5s.webp": ("/stats/high-5s/", "stats", "high-5s", "Illustrated defenders completing a tackle beneath a raised-hand shield, for Season 12 High 5 leaders"),
 "batch-07/03-player-avg-raid-points.webp": ("/stats/player-avg-raid-points/", "stats", "player-avg-raid-points", "Raider stretching for the line beside a rising bar chart, for raid points per match"),
 "batch-07/04-player-avg-tackle-points.webp": ("/stats/player-avg-tackle-points/", "stats", "player-avg-tackle-points", "Defenders holding a raider down on the mat, for tackle points per match"),
 "batch-07/05-player-dod-raid-points.webp": ("/stats/player-dod-raid-points/", "stats", "player-dod-raid-points", "Raider diving past defenders beside a glowing do-or-die raid timer"),
 "batch-07/06-player-raid-points.webp": ("/stats/player-raid-points/", "stats", "player-raid-points", "Raider in a purple kit sliding forward beside a rising bar chart topped with a crown"),
 "batch-07/07-player-successful-raid-percent.webp": ("/stats/player-successful-raid-percent/", "stats", "player-successful-raid-percent", "Raider touching a target on the mat beside a success-rate dial and bar chart"),
 "batch-07/08-player-successful-raids.webp": ("/stats/player-successful-raids/", "stats", "player-successful-raids", "Motion sequence of a raider reaching to touch a defender, for successful raids"),
 "batch-07/09-player-successful-tackle-percent.webp": ("/stats/player-successful-tackle-percent/", "stats", "player-successful-tackle-percent", "Defenders stopping a raider beside a shield and three check marks, for tackle success rate"),
 "batch-07/10-player-successful-tackles.webp": ("/stats/player-successful-tackles/", "stats", "player-successful-tackles", "Defenders piling on a raider beside an unfilled one-to-five tackle leaderboard"),
 "batch-07/11-player-super-raids.webp": ("/stats/player-super-raids/", "stats", "player-super-raids", "Raider breaking past several defenders beside an unfilled super raid leaderboard"),
 "batch-07/12-player-super-tackles.webp": ("/stats/player-super-tackles/", "stats", "player-super-tackles", "Three defenders tackling a raider together beside a shield, for super tackles"),
 "batch-07/15-super-10s.webp": ("/stats/super-10s/", "stats", "super-10s", "Raider celebrating on one knee beside a golden number 10 trophy, for Super 10s"),
 "batch-08/05-most-super-raids.webp": ("/records/most-super-raids/", "records", "most-super-raids", "Raider in purple diving low past defenders, for the all-time super raids record"),
 "batch-08/07-most-tackle-points.webp": ("/records/most-tackle-points/", "records", "most-tackle-points", "Close-up of a defender wrapping up a raider on the mat, for all-time tackle points"),
 "batch-10/01-auction-news.webp": ("/category/auction-news/", "categories", "auction-news", "Illustrated auction hall with a bid paddle, an auctioneer's podium, team strategy boards and a live news screen"),
 "batch-10/03-historical-kabaddi.webp": ("/category/historical-kabaddi/", "categories", "historical-kabaddi", "Sepia village kabaddi scene blending into a modern indoor league match, with a timeline from ancient roots to the league era"),
 "batch-10/04-kabaddi-explained.webp": ("/category/kabaddi-explained/", "categories", "kabaddi-explained", "Beginner's court diagram showing a raider, defenders, the mid line and baulk line, with notes on how a raid works"),
 "batch-10/05-kabaddi-rules.webp": ("/category/kabaddi-rules/", "categories", "kabaddi-rules", "Referee signalling beside a rulebook and whistle, with court markings and a list of rule topics"),
 "batch-10/06-match-analysis.webp": ("/category/match-analysis/", "categories", "match-analysis", "Analyst at a tactics board with raid-zone heatmaps and match clips on screens"),
 "batch-10/07-match-reports.webp": ("/category/match-reports/", "categories", "match-reports", "Reporter with a microphone at courtside while illustrated players celebrate, with a match report checklist"),
 "batch-10/08-pkl-news.webp": ("/category/pkl-news/", "categories", "pkl-news", "Illustrated player shouting in front of a news studio with a breaking news banner and update panels"),
 "batch-10/09-pkl-records.webp": ("/category/pkl-records/", "categories", "pkl-records", "Hall of fame scene with a trophy on a plinth, an open record book and leather-bound volumes"),
 "batch-10/10-player-news.webp": ("/category/player-news/", "categories", "player-news", "Illustrated raider reaching forward beside microphones, a newspaper and a transfer update card"),
}

Q_FAKE_DATA = "Shows invented figures presented as real PKL data"
QUARANTINE = {
 "batch-01/02-schedule.webp": "Shows invented fixture times (7:30 PM to 9:00 PM) for a season with no published fixtures",
 "batch-01/03-live-scores.webp": "Shows a fake live score (Team A 28 – Team B 24, 2nd half 08:37) on the live scores page",
 "batch-01/04-points-table.webp": "Labelled 'Season 12 Final Standings' but the table rows are invented (Team A–F, 34/30/28 points)",
 "batch-01/05-results.webp": "Shows an invented 38–33 match result",
 "batch-01/08-stats.webp": Q_FAKE_DATA + " (A. Kumar 226, 6,842 raid points, 72% win rate)",
 "batch-01/09-records.webp": "Claims 2,300+ matches played; the site's verified all-time data gives about 1,318 matches",
 "batch-03/01-ayan-lohchab-season-12-record-season.webp": "AI likeness presented as a real named player (Ayan Lohchab), in a kit that is not Patna Pirates'",
 "batch-03/02-dabang-delhi-season-12-analysis.webp": "Invented team crest and an AI depiction of a real trophy presentation",
 "batch-03/04-how-pkl-season-12-playoff-format-works.webp": "Bracket shows semi-finals; Season 12 used Play-ins, a Mini-Qualifier, Eliminators and Qualifiers (no semi-finals)",
 "batch-03/06-pardeep-narwal-pkl-records.webp": "AI likeness presented as a real named player (Pardeep Narwal)",
 "batch-03/08-pkl-season-12-best-raiders.webp": "Invented raider ranking (284/261/238 RP); the real Season 12 top three were 316, 271 and 230",
 "batch-03/10-pkl-winners-list-all-seasons.webp": "Year timeline implies a 2020 season and one champion per year; there was no 2020 season and 2016 had two",
 "batch-03/11-puneri-paltan-season-12-analysis.webp": "Invented imitation of the Puneri Paltan crest",
 "batch-03/12-top-10-defenders-pkl-history.webp": "AI faces in real team kits beside a 'Top 10 defenders' headline imply they are real, identified players",
 "batch-04/01-dabang-delhi-win-pkl-season-12-final-report.webp": "Invented team crest and an AI depiction of the real Season 12 final celebration",
 "batch-04/02-gujarat-giants-randhir-singh-sehrawat-head-coach.webp": "AI likeness presented as a real named coach, with an imitation Gujarat Giants crest",
 "batch-04/03-pawan-sehrawat-tamil-thalaivas-dispute-resolved.webp": "AI likeness presented as a real named player (Pawan Sehrawat), imitation Tamil Thalaivas crest",
 "batch-04/08-telugu-titans-tamil-thalaivas-new-young-players-season-13.webp": "Imitation team crests and an AI depiction of a real signing event with unidentified people",
}
for f in ["01-bengal-warriorz","02-bengaluru-bulls","03-dabang-delhi","04-gujarat-giants","05-haryana-steelers","06-jaipur-pink-panthers","07-patna-pirates","08-puneri-paltan","09-tamil-thalaivas","10-telugu-titans","11-u-mumba","12-up-yoddhas"]:
    QUARANTINE[f"batch-05/{f}.webp"] = "AI imitation of the franchise crest (not the verified logo) and the league logo on kits; team pages use the supplied verified logos instead"
for n in range(1, 7):
    QUARANTINE[f"batch-06/0{n}-season-{n}.webp"] = "Uses the official Pro Kabaddi League logo (and a sponsor logo) as the main branding, which suggests an official league graphic"
QUARANTINE |= {
 "batch-07/13-player-tackle-points.webp": Q_FAKE_DATA + " (Player A 48 pts, 128 tackles, 59.4%)",
 "batch-07/14-player-total-points.webp": Q_FAKE_DATA + " (275 total points, 188 raid and 87 tackle points)",
 "batch-07/16-top-allrounder.webp": Q_FAKE_DATA + " (ratings 8.7, 6.5, 9.1, 90%)",
 "batch-08/04-most-super-10s.webp": "Official Pro Kabaddi League logo is the main branding",
 "batch-08/06-most-super-tackles.webp": "Imitation 'PKL Pro Kabaddi League' logo is the main branding",
 "batch-10/02-fantasy-kabaddi.webp": "Invented fantasy points (431, 398, projected 1,946); the category has no articles and is not indexed",
 "batch-10/11-player-statistics.webp": "Imitation league logo as main branding and " + Q_FAKE_DATA.lower() + " (312 raid points, 58%)",
 "batch-10/12-schedule-updates.webp": "Imitation 'PKL Pro Kabaddi League' logo is the main branding",
 "batch-10/13-season-13-updates.webp": "Imitation 'PKL Pro Kabaddi League' logo is the main branding",
 "batch-10/14-team-analysis.webp": "Imitation league logo as main branding and an invented team table (75%, 56 points)",
 "batch-10/15-team-news.webp": "Imitation 'PKL Pro Kabaddi League' logo is the main branding",
}

if __name__ == "__main__":
    assert not set(USE) & set(QUARANTINE)
    out = {"reviewed": "2026-12-12", "use": {k: dict(path=v[0], kind=v[1], slug=v[2], alt=v[3]) for k, v in USE.items()}, "quarantine": QUARANTINE}
    Path(__file__).resolve().parents[2].joinpath("content", "image-review.json").write_text(json.dumps(out, ensure_ascii=False, indent=1))
    print("use", len(USE), "quarantine", len(QUARANTINE), "total", len(USE) + len(QUARANTINE))
