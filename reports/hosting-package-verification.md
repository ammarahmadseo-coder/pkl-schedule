# Hosting package verification

Date: 10 December 2026. Package: `pklschedule-org-hosting-seo.zip`, built by `scripts/static-export/build_static.sh` and `make_hosting.py`.

## Test set-up

- Apache 2.4 with mod_rewrite, mod_headers, mod_deflate, mod_ssl and PHP 8 (mod_php), installed in the build container.
- The package was copied unchanged into a `public_html` folder.
- Two virtual hosts served it:
  - port 8443 (HTTPS, self-signed certificate, host name `pklschedule.org`) for the redirect and header checks;
  - port 8088 for the browser tests, with only the https/non-www redirect rule commented out, because a local browser cannot reach the real domain.
- This is a local server, not the live host. Repeat the checks in "After upload" in `README-UPLOAD.txt` once the files are on the real hosting.

## HTTP checks (curl)

| Request | Expected | Result |
|---|---|---|
| `http://pklschedule.org/teams/` | 301 to `https://pklschedule.org/teams/` | 301, correct |
| `https://www.pklschedule.org/teams/` | 301 to `https://pklschedule.org/teams/` | 301, correct |
| `/teams/index.html` | 301 to `/teams/` | 301, correct |
| `/teams` | 301 to `/teams/` | 301, correct |
| `/teams/`, `/teams/gujarat-giants/`, `/sitemap.xml`, `/robots.txt` | 200 | 200 |
| `/does-not-exist/` | 404 status, custom page | 404, custom page |
| `/contact-config.php`, `/README-UPLOAD.txt` | blocked | 403 |
| `GET /contact.php` | refused | 405 |
| `/images/teams/gujarat-giants.webp` | `max-age=604800` | correct |
| `/nx/static/css/*.css` | `max-age=31536000, immutable` | correct |
| `/teams/` HTML | `max-age=0, must-revalidate`, gzip, `nosniff` | correct |

## Browser checks (Playwright, Chromium)

Desktop is 1440 px wide; mobile is iPhone 13.

| Check | Result |
|---|---|
| Gujarat Giants logo on the home page (5 places), points table, team page and search | Loads; 0 "GG" initials badges left |
| Broken images on the home page | 0 |
| Click from home to points table | Normal page load, correct URL |
| Search `pawan` | 8 results |
| Search `raider` | 102 results, top 40 shown |
| Search `gujrat giants` (typo) | Gujarat Giants team first, with logo; results grouped by type |
| Contact form, message too short | Field error and summary shown; nothing saved |
| Contact form, valid message | Saved to `pklschedule-contact-messages/messages.jsonl` outside the web root; success shown only after the save |
| Unknown URL `/no/such/page/` | 404 status; header, heading, search and links shown; link click works |
| 404 page on mobile | Menu button opens a working menu; search button opens the search page |
| Search page, desktop dropdown button | Opens the section page |
| 12 main pages (schedule, results, player, seasons, stats, compare, news, blog, live scores and others) | All 200 |
| Mobile horizontal overflow on the home page | None |
| Console errors | Only the expected 422 (test of invalid form input) and 404 (test of a missing page) |

## Link check (all files on disk)

All 554 HTML files were checked. Every `href`, `src` and `srcset` was resolved, and the 404 page was checked as if it were served at a deep unknown path. Result: 0 missing targets.

## Not verified here

- The live domain, its real SSL certificate, and whether the host supports `.htaccess` (Nginx does not).
- Email delivery: this needs the owner's address in `contact-config.php` and working PHP `mail()` on the host. Saving messages was verified.
- LiteSpeed: the rules use standard Apache syntax, which LiteSpeed reads, but they were tested on Apache only.
