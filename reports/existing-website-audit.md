# Audit: pklschedule.com (existing WordPress site)

Date: 10 December 2026. Read-only audit: nothing on pklschedule.com was changed.

## Method

- Crawled the 86 URLs in the site's XML sitemap (one request at a time) and recorded status, title, description, canonical, robots, headings, word count, links, images and JSON-LD.
- Checked the status of every internal link target that was not in the sitemap.
- Ran Lighthouse 12 on the home page (mobile and desktop).
- Reviewed the two WordPress export files supplied by the owner (posts, pages, categories, tags).

Content in the export: 60 posts, 27 pages, 5 categories, 397 tags.

## Summary

The site is technically sound at the basics: every sitemap URL returns 200, each page has exactly one H1 and a unique title and description, canonicals are self-referencing and there is no accidental `noindex`. Its main problems are broken internal links, duplicate team squad pages, invalid structured data on six pages, outdated "2026" framing for a season now reported for 2027, no named author, and heavy page weight.

| Severity | Count |
|---|---|
| Critical | 2 |
| High | 5 |
| Medium | 6 |
| Low | 4 |

## Critical

### C1. Broken internal links (at least 14 targets return 404)

Internal links point to pages that do not exist. Confirmed 404 targets, with the number of pages linking to each:

| Target | Linked from |
|---|---|
| `/pkl-season-13-start-date-schedule/` | 11 pages |
| `/pkl-head-coaches-2026/` | 15 pages |
| `/pkl-season-13-retained-players/` | 10 pages |
| `/bengaluru-bulls-vs-gujarat-giants/` | 4 pages |
| `/bengal-warriorz-vs-dabang-delhi/` | 3 pages |
| `/pkl-schedule-uae-time/` | 2 pages |
| `/patna-pirates-vs-u-mumba/` | 2 pages |
| `/patna-pirates-vs-jaipur-pink-panthers/` | 2 pages |
| `/pkl-13-start-date/` | 1 page |
| `/pkl-prize-money-2026/` | 1 page |
| `/pkl-schedule-nepal-time/` | 1 page |
| `/pro-kabaddi-league-pkl-kya-hai-guide/` | 1 page |
| `/cwkc-men-final/`, `/cwkc-women-final/` | 1 page each |

Six more targets linked from the Commonwealth Kabaddi Championship page (`/cwkc-day-3-results/` to `/cwkc-day-7-results/`, `/cwkc-semifinal-results/`) are not in the sitemap; their status was not recorded and should be checked.

Impact: wasted crawl paths, lost link equity, and dead ends for readers on the site's most-linked topics (Season 13 dates, coaches, retentions).

Fix: create the missing pages or change the links to existing pages. The Season 13 start date and retention links should point to the live Season 13 pages.

### C2. Duplicate team squad pages

Five teams have two squad pages each, with near-identical titles and 2,100 to 2,950 words each:

- `/bengal-warriorz-squad/` and `/bengal-warriorz-squad-2/`
- `/bengaluru-bulls-squad/` and `/bengaluru-bulls-squad-2/`
- `/patna-pirates-squad/` and `/patna-pirates-squad-2/`
- `/puneri-paltan-squad/` and `/puneri-paltan-squad-2/`
- `/tamil-thalaivas-squad/` and `/tamil-thalaivas-squad-2/`

Each team also has a separate team page (`/bengal-warriorz/` etc.), so three URLs compete for the same "{team} squad" query.

Fix: keep one URL per team. 301-redirect the `-squad-2` pages to the main squad page (or merge squad into the team page, as pklschedule.org does).

## High

### H1. Invalid JSON-LD on six pages

The structured data block is empty or malformed (fails to parse as JSON) on: `/bengal-warriorz-squad-2/`, `/bengaluru-bulls-squad-2/`, `/jaipur-pink-panthers-squad/`, `/patna-pirates-squad-2/`, `/puneri-paltan-squad-2/`, `/tamil-thalaivas-squad-2/`.

Impact: Google ignores the markup on those pages and Search Console reports errors.

Fix: remove the broken block (likely a custom HTML block pasted into the post) or regenerate it with the SEO plugin.

### H2. "2026" framing for a season reported for 2027

34 of 86 titles contain "2026" (for example "Puneri Paltan Squad 2026", and the home page title "PKL Schedule 2026: Pro Kabaddi Season 13 …"). Media reports now place Season 13 in a June–July 2027 window (REPORTED, not confirmed by the league).

Impact: the titles look outdated to readers and search engines as 2027 approaches.

Fix: update titles and H1s to "Season 13" wording, adding the year only where it is certain, and state the reported window with its source.

### H3. No named author

All posts are attributed to a generic "PKL Schedule" account (`/author/pkl-schedule/`). No page names a person, and there is no author bio.

Impact: weak E-E-A-T signals for news and statistics content.

Fix: publish under a real author with a short, accurate bio and an author page.

### H4. Internal links that go through redirects

Seven internal link targets 301-redirect to other URLs, for example `/pkl-season-13-auction-2026/` (linked from 24 pages), `/pkl-venues-2026/` (13 pages), `/pkl-raid-points-tackle-points-explained/` (12 pages), `/pkl-coaches/`, `/pkl-schedule-uk-time/`, `/pkl-schedule-usa-time/` and `/dabang-delhi-vs-patna-pirates/`.

Fix: update the links to the final URLs.

### H5. Tag archives

The export contains 397 tags. The sampled tag archive (`/tag/2026/`) returns 200 and is linked internally. Hundreds of thin tag archives dilute crawl budget.

Fix: set tag archives to `noindex, follow` in the SEO plugin, and stop linking to them from posts.

## Medium

### M1. Long titles

60 of 86 titles are over 60 characters including the " - PKL Schedule" suffix (the longest is 91). Google will cut them off in results.

Fix: put the main phrase first and drop the suffix on long titles.

### M2. Six meta descriptions over 160 characters

They will be truncated. Trim each to one or two sentences.

### M3. Page weight and script count

Pages load about 58 script files and 11 stylesheets on average, and pages are around 210 KB of HTML each. Lighthouse home page totals: 1,203 KiB on mobile and 1,846 KiB on desktop.

Fix: remove unused plugins, combine or defer scripts, and lazy-load below-the-fold embeds.

### M4. Slow server response

Lighthouse measured the HTML response at 630 to 660 ms. Several pages took over 2 seconds to download during the crawl (the slowest was `/pkl-schedule-in-bangladesh-time/` at 2.27 s).

Fix: enable full-page caching and a CDN.

### M5. Mixed-language pages on an English site

Three pages are in Roman Hindi/Urdu (`/pkl-13-kab-shuru-hoga/`, `/kabaddi-world-cup-aur-pkl-mein-farak/`, `/kabaddi-auction-mein-retained-aur-released-players-ka-matlab/`) while the site declares English.

Fix: either move them under a language section with the correct `lang` and `hreflang`, or rewrite them in English.

### M6. Console errors and contrast

Lighthouse logged browser console errors on the home page and, on desktop, a colour-contrast failure.

Fix: find the failing script in the console and raise the contrast of the flagged text.

## Low

### L1. Thin utility pages

`/about-us/` (548 words) and `/contact-us/` (477 words) are the shortest pages. That is acceptable for their purpose, but the about page should state who runs the site and how facts are checked.

### L2. Few external sources

Pages link out almost only to prokabaddi.com and one `bit.ly` link. News and statistics pages should cite their sources directly, without link shorteners.

### L3. Render-blocking resources

Lighthouse estimates 470 ms of savings on render-blocking CSS and JS.

### L4. Time-zone pages split across URLs

Several "PKL schedule in {country} time" pages exist, some linked under URLs that 404 (UAE, Nepal). One guide with a time-zone table would serve readers better and avoid thin near-duplicates.

## Lighthouse (home page)

| | Performance | Accessibility | Best practices | SEO | LCP | CLS | TBT |
|---|---|---|---|---|---|---|---|
| Mobile | 92 | 100 | 96 | 100 | 2.9 s | 0 | 70 ms |
| Desktop | 93 | 96 | 96 | 100 | 1.2 s | 0.018 | 0 ms |

## What is working

- All 86 sitemap URLs return 200.
- Exactly one H1 per page; no duplicate titles or descriptions.
- Self-referencing canonicals; no unintended `noindex`.
- All images in the crawl have alt text.
- Long-form coverage of off-season topics, which pklschedule.org builds on (rewritten and fact-checked, not copied).

## How pklschedule.org addresses these

| Issue | pklschedule.org |
|---|---|
| C1 broken links | Link check: 471 of 471 internal pages return 200 |
| C2 duplicate squads | One page per team, with the squad on it |
| H1 invalid JSON-LD | All JSON-LD generated from the database; 0 parse errors on 421 sitemap URLs |
| H2 year framing | "Season 13" wording, with the 2027 window labelled REPORTED |
| H3 author | Vikas Sharma, with an author page and policies |
| H4 redirecting links | All links use final trailing-slash URLs |
| H5 tags | No tag archives; 15 categories, empty ones `noindex` |
| M1, M2 | 394 of 421 titles at 60 characters or less; all descriptions 70–160 |

## Suggested redirects if pklschedule.com is retired

Only after the owner decides to retire or merge the old domain:

| From (pklschedule.com) | To (pklschedule.org) |
|---|---|
| `/` | `/` |
| `/{team}/`, `/{team}-squad/`, `/{team}-squad-2/` | `/teams/{team}/` |
| `/pkl-13-auction-date/`, `/pkl-season-13-auction/` | `/auction/season-13/` |
| `/pkl-13-sold-players/`, `/pkl-13-unsold-players/`, `/highest-paid-pkl-players/` | `/auction/season-12/` |
| `/pkl-13-kab-shuru-hoga/` | `/news/pkl-season-13-start-date-latest/` |
| `/pkl-season-history/` | `/seasons/` |
| `/pkl-venues/` | `/seasons/season-13/` |
| `/{team-a}-vs-{team-b}/` | `/teams/{team-a}/` (head-to-head section) |
| `/pkl-schedule-in-{country}-time/` | `/schedule/` |
| `/about-us/`, `/contact-us/` | `/about-us/`, `/contact-us/` |
