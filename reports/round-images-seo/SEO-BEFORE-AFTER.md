# SEO Before / After

- **Before:** crawl and Lighthouse of the build at commit `cd25047`, taken before any change this round (`reports/seo-baseline/`).
- **After:** the final build of this round.

Both were measured the same way, on the same machine, against a local production server.

| Metric | Before | After |
|---|---|---|
| Indexable URLs (sitemap) | 545 | 545 |
| Non-200 sitemap URLs | 0 | 0 |
| Duplicate titles / descriptions | 0 / 0 | 0 / 0 |
| Canonical issues | 0 | 0 |
| Images without alt / without dimensions | 0 / 0 | 0 / 0 |
| Invalid JSON-LD | 0 | 0 |
| Schema property issues (schema_check.py) | 462 (first run this round) | 0 |
| Pages on the default social image | 142 | 11 |
| Pages with owner-supplied banner artwork | 9 (old, low-res set) | 54 (new masters, responsive) |
| Responsive image variants | 0 | 378 |
| Sitemap image entries | 0 | 76 |
| hreflang EN↔HI pairs | 0 | 5 (10 URLs) |
| Hindi pages with `<html lang="hi-IN">` (static build) | 0 | 10 |
| `og:locale` hi_IN on Hindi pages | 0 | 10 |
| Framework: titles too short / too long | 3 / 3 | 0 / 0 |
| Framework: thin content | 165 | 32 |
| Framework: first image lazy-loaded | 474 | 103 |
| Orphan URLs (no inbound link) | 1 (`/live-scores/`) | 0 |
| Pages linking to the compare tool | 1 | all (footer, plus 297 player pages) |
| Viewport QA issues (22 pages × 6 widths) | not measured | 0 (1 found mid-round and fixed) |
| `llms.txt` | none | present |

## Lighthouse (local lab, same 5 pages; match page added after)

| Page | Mobile perf | Mobile LCP | Desktop perf |
|---|---|---|---|
| Home | 91 → 94 | 3.0 → 2.9 s | 100 → 100 |
| Hindi top-10 raiders | 93 → 94 | 2.9 → 2.9 s | 100 → 100 |
| Winners list | 95 → 94 | 2.9 → 2.9 s | 100 → 100 |
| Stats: raid points | 96 → 96 | 2.7 → 2.7 s | 100 → 100 |
| Team: Patna Pirates | 95 → 97 | 2.8 → 2.4 s | 100 → 100 |
| Match 18 (new) | 96 | 2.7 s | 100 |

On every run:
- Accessibility 100, SEO 100, CLS 0.
- Best practices 96, because this environment blocks Google Tag Manager.

## What this does and does not mean

These are on-site quality measures. They do not show rankings or traffic, and nothing here guarantees rankings. Measure the real effect in Google Search Console after deployment:
- impressions and clicks for Season 13 queries
- image search impressions
- Hindi queries
