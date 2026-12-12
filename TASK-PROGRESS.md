# TASK-PROGRESS: image integration and SEO round (started 12 Dec 2026)

Branch: `claude/pklschedule-org-build`. Brief: owner's "Complete Image Integration, Advanced SEO Audit" prompt.
Nothing is deployed to the live site from this work; deployment needs the owner's approval.

## Done
- [x] Baseline before changes: crawl of all 545 sitemap URLs with the claude-seo `page_checks.py` (file mode) + site checks; Lighthouse on 5 templates (mobile + desktop). Saved in `reports/seo-baseline/`.
- [x] Archive extracted to its own folder; all 101 banners and the logo viewed at full size. Decisions in `scripts/images/review_decisions.py` -> `content/image-review.json`: 54 USE, 47 QUARANTINE (reasons recorded).
- [x] Masters kept out of git (`assets-source/masters/`, git-ignored); SHA-256 manifest `content/image-masters.json`; build verifies masters before and after.
- [x] `scripts/images/build_images.py`: 378 responsive WebP variants + 54 social images; SSIM recorded; `content/image-mapping.json`.
- [x] Site integration: page headers (desktop-only on stats/records data pages), article heroes and cards with srcset/sizes, OG/Twitter images and alt, image sitemap entries, JSON-LD image.
- [x] 17 older single-size copies superseded by the new masters removed (no byte-identical files left in public/images).
- [x] Original social cards for pages without a usable illustration (records, auction guides, Seasons 1–6, categories, 117 match pages) from database facts.
- [x] Higher-resolution supplied logo adopted as brand master; logo/favicon sizes rebuilt.
- [x] hreflang for 5 English–Hindi article pairs (content/translations.json) + visible language links; `<html lang="hi-IN">` on Hindi pages in the hosting build.
- [x] Match pages: final standings of both teams, form before the match, other meetings (from DB); SportsEvent description/image/organizer; score grid overflow at 320px fixed.
- [x] Stats leaderboards: data summary section + link to the matching all-time record.
- [x] Title length fixes (contact, privacy, cookie, 3 articles); hero team logos load eagerly.
- [x] `public/llms.txt`; `npm run images:validate` passes.

## Pending
- [ ] Competitor/content-gap research (live search) -> CONTENT-GAP-ANALYSIS.md
- [ ] Rebuild, after-crawl, schema validation, Lighthouse after, viewport QA rerun
- [ ] 17 reports in `reports/round-images-seo/`
- [ ] Commit, push, 3 zips

## Blockers / limits
- Claude SEO `/plugin` and `/seo` slash commands are typed by the user in Claude Code; this session cannot run them. The repo was cloned and its scripts/skills used directly (page_checks.py etc.). URL-fetching scripts refuse localhost by design, so pages were checked from saved HTML.
- No keyword-volume or ranking tools available: no search volumes, difficulty or traffic figures are given anywhere.
