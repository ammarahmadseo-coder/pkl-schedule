# Automated QA scripts

Run these against a production build on port 3200 (`npx next start -p 3200`) or, for links, against the static hosting folder.

| Script | What it checks | Usage |
|---|---|---|
| `crawl_audit.py` | Every sitemap URL: status, title and description (length and duplicates), canonical, H1 count, image alt and dimensions, JSON-LD validity, OG image, hreflang. If `CLAUDE_SEO_PAGE_CHECKS` points to claude-seo's `scripts/page_checks.py`, it also runs that check on each page. | `python3 scripts/qa/crawl_audit.py OUTDIR` |
| `schema_check.py` | Required properties for each schema type, FAQ questions visible on the page, `@id` references that resolve | `python3 scripts/qa/schema_check.py OUTDIR/html` |
| `links.py` | Inbound internal links per sitemap URL, orphans, and pages with weak in-body linking | `python3 scripts/qa/links.py HOSTING_DIR out.json` |
| `viewports.js` | 22 key pages at 320, 360, 390, 768, 1024 and 1440 px: horizontal overflow, broken images, stretched images, console errors | `OUT=dir node scripts/qa/viewports.js` |
| `../images/validate_images.py` | Image coverage, sizes, upscaling, alt text, duplicates, master SHA-256 | `npm run images:validate` |

`schema_check.py` and `crawl_audit.py` need `beautifulsoup4` and `lxml`.
