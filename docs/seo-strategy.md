# SEO strategy

No keyword volumes or traffic figures are quoted here: none were measured. Priorities come from the site's purpose, the questions fans ask during a long off-season, and what the existing pklschedule.com already covers.

## Audience and intent

The audience is Indian kabaddi fans on mobile, plus fans abroad who want timings in their own zone. During the off-season (now), they want to know when Season 13 starts, what happened at the auction, who is in each squad and how past seasons went. During a season they want fixtures, results, the points table and player stats.

| Intent | Example query shape | Page that answers it |
|---|---|---|
| When does Season 13 start | "pkl 13 start date", "pkl schedule 2027" | `/` (H1), `/seasons/season-13/`, `/schedule/`, news article on the start date |
| Fixtures and results | "pkl schedule", "pkl results", "puneri paltan vs ..." | `/schedule/`, `/results/`, `/matches/{id}/` |
| Standings | "pkl points table" | `/points-table/` |
| Team information | "{team} squad", "{team} pkl" | `/teams/{team}/` (one page per team, squad included) |
| Player information | "{player} pkl stats" | `/players/{player}/` |
| Leaders and records | "most raid points pkl", "pkl records" | `/stats/{category}/`, `/records/{record}/` |
| History | "pkl winners list", "pkl season 8 winner" | `/seasons/`, `/seasons/season-{n}/`, winners list article |
| Auction | "pkl 13 auction date", "pkl auction most expensive" | `/auction/`, `/auction/season-13/`, `/auction/season-12/` |
| Rules | "kabaddi rules", "super tackle meaning" | `/kabaddi-rules/` and five rules sub-pages |
| News | "pkl news", team and player news | `/news/`, category pages, articles |

## One page, one job

Each URL has one purpose, so pages do not compete with each other:

- The home page targets the broad "PKL Schedule 2027 / Season 13" query and links out to every section.
- `/schedule/` covers fixtures; `/results/` covers completed matches; `/live-scores/` covers live coverage only.
- Team pages include the squad. The old site's separate `{team}-squad` and duplicate `{team}-squad-2` pages are folded into one team page (see the audit report for redirects).
- `/stats/` covers Season 12 leaderboards; `/records/` covers all-time records. They link to each other but do not repeat each other.
- News covers time-bound updates; the blog covers evergreen explainers and analysis.

## On-page rules

- One H1 per page, matching the page's main question. Verified on all 421 sitemap URLs.
- Title tags: the main phrase first, ideally under 60 characters. " | PKL Schedule" is added only when it fits. 394 of 421 titles are 60 characters or less; the rest are long team or player names (maximum 68).
- Meta descriptions: written per page, 70 to 160 characters. All 421 are within that range.
- Headings follow the reader's questions. Each important page ends with an FAQ built from real questions, marked up as `FAQPage`.
- Season 13 statements carry a CONFIRMED, REPORTED or EXPECTED label in the copy, not only in a badge.
- Every data page has a source note with a link and a verification date.

## Internal linking

- The header and footer reach every section in one click.
- Team pages link to their players, their matches, related articles and head-to-head results.
- Player pages link to their team, their stat categories and the matches where they top-scored.
- Match pages link to both teams, the previous and next match, and the season.
- Articles have a "Teams in this story" panel, related articles and in-text links to data pages.
- Breadcrumbs on every page except the home page, with `BreadcrumbList` markup.
- All internal links use the trailing-slash form, so no link goes through a redirect (checked on 471 pages).

## Structured data

All JSON-LD is generated from the database by `lib/seo.ts` and validated as JSON on every sitemap URL.

| Type | Where |
|---|---|
| `Organization`, `WebSite` (with `SearchAction`) | Home page |
| `WebPage` / `CollectionPage` / `AboutPage` / `ContactPage` | Most pages |
| `BreadcrumbList` | Every page except the home page |
| `SportsTeam` | 12 team pages |
| `SportsEvent` | Completed Season 12 matches only. No event markup for unconfirmed Season 13 matches. |
| `Person` | Player profiles and the author |
| `NewsArticle` / `Article` | News and blog articles, with author, dates and publisher |
| `ProfilePage` | `/author/vikas-sharma/` |
| `FAQPage` | Pages that show an FAQ |

No ratings, reviews or awards are marked up.

## Indexing controls

- `robots.txt` disallows `/admin/`, `/api/` and `/search/`, and lists the sitemap.
- `sitemap.xml` lists only indexable URLs (421). Player profiles with no statistics, and empty categories, are `noindex` and left out.
- Every page has a self-referencing canonical with the trailing slash.
- The admin panel sends `X-Robots-Tag: noindex` and a `noindex` meta tag.

## E-E-A-T

- Named author (Vikas Sharma) with an author page. It lists only what is true: no invented qualifications or awards.
- Editorial, fact-checking and corrections policies are linked from the footer and from articles.
- Each article lists its sources. Published and updated dates are shown.
- An independence notice appears in the footer and on the about page. No official league logos are used.

## Performance as SEO

Lighthouse on the local production build scored 100 for SEO, best practices and accessibility on 18 tested page types. Mobile performance was 88 to 97. See `reports/testing-report.md`.

## Ongoing work

1. When Season 13 dates are official, update the home page H1 support copy, `/schedule/` and the tracker the same day, and move facts from REPORTED to CONFIRMED.
2. Publish the remaining topics in `docs/content-plan.md`, one or two a week, each linked from the relevant team or season page.
3. After launch, add the site to Google Search Console and Bing Webmaster Tools, submit the sitemap, and review the queries report after 4 to 6 weeks before setting new priorities.
4. Set up the 301 redirects from pklschedule.com listed in `reports/existing-website-audit.md` if the old domain is retired.
