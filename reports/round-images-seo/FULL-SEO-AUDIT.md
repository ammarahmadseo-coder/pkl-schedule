# Full SEO Audit: pklschedule.org

Date: 12 December 2026. Branch: `claude/pklschedule-org-build`.

## Scope and method

**Crawl and data.** All 545 sitemap URLs, crawled from the production build and checked with:
- this project's crawler (`scripts/qa/crawl_audit.py`)
- claude-seo's `page_checks.py`, run in file mode on every page

The repository was cloned and inspected before running anything. The `/seo` and `/plugin` slash commands are interactive Claude Code commands; they cannot be run from inside this agent session, so the framework's scripts were run directly instead.

**Other checks:**
- schema validation (`schema_check.py`)
- internal links (`links.py`)
- Lighthouse 12 (mobile and desktop)
- Playwright viewport QA
- Apache functional tests

**Competitor review.** Live web search, plus reading of competitor pages (CONTENT-GAP-ANALYSIS.md).

**Not available.** Search volume, keyword difficulty, ranking positions and competitor traffic were not available, so none are reported.

**Live site.** pklschedule.org was **not** changed. It still serves the earlier build.

## Summary of findings and status

| Area | Finding | Status | Report |
|---|---|---|---|
| Images | 101 owner banners supplied; 47 had invented data, official or imitation branding, AI likenesses of real people, or factual errors | 54 used with responsive variants; 47 quarantined with reasons | IMAGE-INTEGRATION-REPORT.md |
| Social images | 142 pages used the generic default | 11 left (policy and contact pages) | IMAGE-SEO-REPORT.md |
| Titles | 6 outside length guidance | Fixed | TECHNICAL-SEO-REPORT.md |
| Language | Hindi pages lacked `hi-IN` html lang, `og:locale` and hreflang | Fixed; 5 genuine EN↔HI pairs | TECHNICAL-SEO-REPORT.md |
| Thin programmatic pages | 117 match pages and 15 stats pages flagged | Enriched from verified data; now not flagged | TECHNICAL-SEO-REPORT.md |
| Schema | 462 missing properties (12 team `url`, 450 nested team `sport`); match SportsEvent had no description, image or organizer | Fixed; 0 issues | SCHEMA-VALIDATION-REPORT.md |
| Internal links | Live-scores orphaned; compare tool and rules guides weakly linked | Fixed | INTERNAL-LINKING-REPORT.md |
| Mobile | Match page overflowed at 320 px; "IST IST" label | Fixed | MOBILE-DESKTOP-QA.md |
| Performance | Mobile LCP 2.4–2.9 s; CLS 0 | Small gains; CDN recommended | PERFORMANCE-REPORT.md |
| Content gaps | 1000-points club, MVP list, S12 do-or-die leaders | Recommended, not built | CONTENT-GAP-ANALYSIS.md |
| AEO / GEO | No llms.txt | Added; FAQPage on 83 pages | TECHNICAL-SEO-REPORT.md |

## Remaining risks and blockers

1. **Not live.** Deployment needs your approval (DEPLOYMENT-GUIDE.md).
2. **Season 13 data.** Season 13 has no official fixtures, auction or squads. The site correctly shows TBA and labels everything else as reports. This content must be updated by hand when the league announces it.
3. **Quarantined artwork.** Team pages, Seasons 1–6, schedule, results, points table and several stats and records pages use generated cards instead of owner artwork. Corrected artwork can be added later.
4. **Owner-only checks.** Search Console, Bing Webmaster Tools, real-device testing and field Core Web Vitals.
5. **Google Tag Manager** could not be tested here because this environment blocks it.
