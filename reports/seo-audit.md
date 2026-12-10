# SEO audit: pklschedule.org (pre-launch)

Date: 10 December 2026. Audited on the local production build (`next build` + `next start`) with `NEXT_PUBLIC_SITE_URL=https://pklschedule.org`. The live domain is not yet hosted, so nothing here reflects Google's view of the site.

## Result summary

| Check | Result |
|---|---|
| URLs in `sitemap.xml` | 527 |
| Crawlable internal pages (link crawl) | 551, all HTTP 200 |
| Broken internal links | 0 |
| Internal links that redirect | 0 (all use the trailing-slash form) |
| Pages with exactly one H1 | 527 of 527 |
| Self-referencing canonical | 527 of 527 |
| `noindex` pages listed in the sitemap | 0 |
| Meta descriptions present | 527 of 527 |
| Meta descriptions 70–160 characters | 527 of 527 |
| Title tags 60 characters or less | 498 of 527 (the rest are 61–68, long team or player names) |
| Duplicate titles | 0 |
| JSON-LD blocks that fail to parse | 0 |
| Pages with an Open Graph image | 527 of 527 |
| Lighthouse SEO score (12 runs, 6 page types, mobile and desktop) | 100 on every run |

## Changes made during the audit

| Found | Fixed |
|---|---|
| 372 titles over 60 characters, mostly because of the " \| PKL Schedule" suffix | The suffix is added only when the title stays within 60 characters; season, match and article titles were shortened |
| 65 meta descriptions over 160 characters | Descriptions are clamped to 160 characters, ending on a full sentence where possible |
| 9 category descriptions under 70 characters | Category descriptions now include the article count and the fact-checking note |
| 3 duplicate player titles (players who share a name) | Player titles include the team name |
| "Most raid points" lower-case in stat page titles | Stat labels are title-cased in titles |
| Article H1 nearly invisible on the dark header (contrast 1.1:1) | H1 set to white (17.7:1); every page type re-checked |
| `Delhi&#39;s` shown in an article's table of contents | HTML entities decoded in headings and anchors |
| Lighthouse accessibility 96–98 on several pages (orange contrast, heading order, accessible names) | All fixed; 100 on all 18 page types tested |

## Structured data on the sitemap URLs

| Type | Pages |
|---|---|
| BreadcrumbList | 526 (all except the home page) |
| WebPage | 491 |
| CollectionPage | 15 |
| AboutPage, ContactPage | 1 each |
| Person | 298 (297 player profiles and the author) |
| SportsEvent | 117 (completed Season 12 matches only) |
| FAQPage | 69 |
| SportsTeam | 12 |
| NewsArticle | 8 |
| Article | 10 |
| ProfilePage | 1 |
| Organization, WebSite with SearchAction | 1 (home page) |

No Season 13 match is marked up as an event, and no ratings, reviews or awards are marked up.

Not yet done: testing with Google's Rich Results Test, which needs a public URL. Run it after launch on the home page, a team page, a match page, an article and a page with an FAQ.

## Indexing controls

- `robots.txt` allows everything except `/admin/`, `/api/` and `/search/`, and points to the sitemap.
- 19 player profiles with no statistics and 3 empty categories are `noindex` and left out of the sitemap. They are still reachable for readers.
- The admin panel sends `noindex, nofollow` as both a header and a meta tag.
- Old-style paths redirect permanently: `/standings/` → `/points-table/`, `/fixtures/` → `/schedule/`, `/statistics/` → `/stats/`, `/rules/` → `/kabaddi-rules/`, `/season-13/` → `/seasons/season-13/`.

## Content quality checks

- The home page H1 is exactly "PKL Schedule 2027: Pro Kabaddi Season 13 Fixtures, Teams, Points Table and Latest Updates", and the main content is about 6,000 words (target: 4,000+).
- Season 13 claims carry CONFIRMED, REPORTED or EXPECTED labels in the text. The reported June–July 2027 window is never presented as confirmed.
- There are no fake countdowns, fixtures, live scores or results.
- Every article names its author, shows published and updated dates and lists its sources.
- During review, statistical claims in the articles were checked against the official stats table and corrected where they were wrong (the corrections are listed in the testing report).

## Risks and recommendations

1. **Thin pages at scale.** 297 player pages and 117 match pages are template-driven. Each has unique data. Since the career import, every indexed player page has a season-by-season table from the official profile and a written career summary. Keep stat-less profiles `noindex` (already done).
2. **Freshness.** The site's main query is about Season 13 timing. Update the tracker, the home page and the start-date article the same day the league announces anything.
3. **Competing with the old site.** pklschedule.com and pklschedule.org cover the same topics. Decide whether the .com domain will redirect to .org (see `reports/existing-website-audit.md`) or be kept with distinct content. Running both with overlapping content splits signals.
4. **Long titles.** 29 titles are 61–68 characters. Google may cut the last word; that is acceptable, but review the match titles if click-through is low.
5. **After launch:** verify the site in Search Console and Bing Webmaster Tools, submit the sitemap, run the Rich Results Test, and check Core Web Vitals field data after 28 days.
