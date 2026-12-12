# Technical SEO Report

Crawl: all 545 sitemap URLs, fetched from the production build. Every check below was run before and after this round, with `scripts/qa/crawl_audit.py`; the framework checks come from claude-seo `page_checks.py` in file mode.

| Check | Before | After |
|---|---|---|
| Sitemap URLs returning 200 | 545/545 | 545/545 |
| Duplicate titles / descriptions | 0 / 0 | 0 / 0 |
| Canonical not self-referencing | 0 | 0 |
| Pages without exactly one H1 | 0 | 0 |
| Invalid JSON-LD blocks | 0 | 0 |
| Pages on the default social image | 142 | 11 (policy and contact pages) |
| Titles too short (framework) | 3 | 0 |
| Titles too long (framework) | 3 | 0 |
| "First image lazy-loaded" (framework) | 474 | 103 |
| "Thin content" (framework) | 165 | 32 |
| Wide DOM nodes (framework) | 19 | 19 (data tables; expected) |
| Hindi pages with `lang="hi-IN"` (static build) | 0 | 10 of 10 |
| URLs with hreflang | 0 | 10 (5 EN↔HI pairs) |
| Image entries in sitemap | 0 | 76 |

## What changed

**Titles.** Six titles were rewritten to sit within 30–60 characters with the main term first:
- privacy policy, cookie policy, contact
- why-PKL-13-delayed
- Hindi glossary
- Season 12 best raiders

The rewrites are stored in the content files. Note that the database seed keeps admin edits unless it runs with `FORCE_CONTENT=1`; this matters for deployment (see DEPLOYMENT-GUIDE.md).

**Hindi language signals.**
- Hindi articles now set `og:locale` to `hi_IN` (new this round). JSON-LD `inLanguage` was already `hi-IN`.
- The static build rewrites `<html lang>` to `hi-IN` on Hindi pages.

**hreflang.** Hreflang is used only where a real counterpart exists, with `en`, `hi` and `x-default` (x-default points to the English page). The pairs are in `content/translations.json`:
- top-10-raiders ↔ pkl-top-10-raiders-hindi
- top-10-defenders ↔ pkl-top-10-defenders-hindi
- pkl-winners-list-all-seasons ↔ pro-kabaddi-vijeta-list
- Season 12 final report ↔ pkl-12-final-dabang-delhi-champion-hindi
- PKL 13 start date ↔ pkl-13-kab-shuru-hoga

Each article in a pair also shows a visible link to the other language.

The other five Hindi articles have no English equivalent, so they get no hreflang. Forcing one would point to a different article.

**First-image lazy loading.** Above-the-fold banners and hero logos on team, player and match pages are now eager with high fetch priority. The 103 pages still flagged:
- 81 player pages for players without a current team: the first image is a 20-px team logo in a table, not the LCP element
- the home page and a few hubs, whose first `<img>` in source order is a small logo in a later section

None of these affect LCP (see PERFORMANCE-REPORT.md).

**Thin content.** Match pages (117) and stats pages (15) are no longer flagged. Match pages gained:
- both teams' final standings
- each team's form going into the match
- other meetings between the two teams

Stats pages gained a "What the Season 12 numbers show" section. Both are generated from verified data, not filler.

Still flagged (32):
- 22 player pages for players with very few matches
- 9 category archives with few posts
- `/live-scores/`

These will grow naturally as Season 13 content arrives. They were not padded with text.

**Other files.**
- `robots.txt`: allows everything except `/admin/` and `/api/`, and points to the sitemap.
- `llms.txt`: a short, factual site summary with key links, for AI answer engines. It states the site is independent and not affiliated with the league.
- Empty category pages (fantasy-kabaddi, match-analysis, schedule-updates) still return 200 for old links, but are left out of the sitemap until they have posts.

## Remaining items

- The live site (pklschedule.org) still serves the older build. None of these changes are live until you approve a deployment.
- Search Console and Bing Webmaster verification can only be done by the site owner.
