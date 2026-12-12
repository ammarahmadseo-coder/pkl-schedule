# Internal Linking Report

`scripts/qa/links.py` was run on the static build: 569 HTML files and 545 sitemap URLs. It counts the links pointing at each URL in two ways:
- from anywhere on other pages, navigation and footer included
- from inside `<main>` on other pages ("in-body")

## Findings and fixes

| Issue | Before fix | Fix | After |
|---|---|---|---|
| `/live-scores/`: no inbound links at all, not even in navigation | Orphan | Added to the footer's "PKL coverage" list | Linked site-wide |
| `/stats/compare/` (the comparison tool): linked only from the stats hub | 1 in-body link | Footer link, and a "Compare players side by side" button on all 297 player pages | Linked site-wide, plus 297 in-body links |
| `/how-to-play-kabaddi/` and `/kabaddi-match-duration/`: weak in-body linking | 1–2 | Added a "Related kabaddi guides" list to `/kabaddi-rules/`, linking all five rules guides | 2+ each, and the rules cluster is now joined up |
| English ↔ Hindi counterparts were not linked to each other | 0 | Visible language link on all 10 paired articles, plus hreflang | 10 |
| Match pages had no links to other meetings of the same two teams | none | "Other X v Y matches" section | Every match links to its head-to-head matches |
| Stats leaderboards did not link to the matching all-time record | none | Each stats page links to its records page, and the stat definition links to the rules guides | 13 stats pages |

## Current state

- **Orphans:** 0. Every sitemap URL is linked from at least one other page.
- **Median in-body links per URL:** 11.
- **URLs with no in-body links:** 2, both reached through navigation and footer. This is acceptable for a utility page:
  - `/about-us/` (footer and author page)
  - `/live-scores/` (footer)
- **Weak in-body linking (1–2 links):** 66 URLs.
  - 62 are player pages for squad players who barely played. They are linked from their team squad and from match line-ups, and no more is natural.
  - The other 4 are `/disclaimer/`, `/terms-and-conditions/` and the two rules guides above.

## Linking model (how pages connect)

- **Hubs → items:**
  - schedule and results → matches
  - teams → players
  - stats → players
  - seasons → matches and champions
  - news and blog → articles
- **Items → hubs:** breadcrumbs on every page, BreadcrumbList schema, and "back to" links in sidebars.
- **Item ↔ item:**
  - match ↔ teams, players, other meetings
  - player ↔ team, stats and records leaderboards, compare tool
  - article ↔ teams in the story, related articles, language counterpart
- **Rules cluster:** rules, how-to-play, positions, scoring, terms, duration, and the Hindi rules articles.

Anchors are descriptive throughout (team and player names, "Season 12 points table"). No "click here" links were added.
