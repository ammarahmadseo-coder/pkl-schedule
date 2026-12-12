# Mobile and Desktop QA

## Automated viewport sweep

Tool: `scripts/qa/viewports.js` (Playwright and Chromium), run on the production build.
- 22 pages, covering every template: home, schedule, points table, teams hub and team, players hub and player, stats hub and stat, records, auction hub and auction page, seasons 12 and 1, blog hub, English and Hindi articles, news article, category, match, rules, about.
- 6 widths: 320, 360, 390, 768, 1024 and 1440 px.

Each page is scrolled to the end so lazy images load. The script then checks for:
- horizontal overflow
- broken images (`naturalWidth` 0)
- stretched images (rendered aspect ratio vs natural aspect ratio)
- console errors, other than Google Tag Manager, which this environment blocks

| Run | Issues |
|---|---|
| First run, mid-round | 1: `/matches/18/` overflowed by 11 px at 320 px (score grid) |
| Final run, after fixes | **0** across 132 page-width checks |

**Fix.** The match score grid now uses `grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)]` with smaller gaps on phones, and long team names wrap. A 320-px screenshot was checked by eye.

## Screenshots checked by eye

- **Match page at 320 px.** No overflow; both logos and the score fit.
  - Bug found and fixed: the kick-off time read "9:00 pm IST IST". The time helper already adds "IST", so the second one was removed.
- **Article at 1440 px.** The hero banner, table of contents and "Teams in this story" panel line up. Title, byline and dates are readable.
- **Article at 390 px.** The hero shows with its "illustration" caption.
- **Stats page.** Banner on desktop; data table first on phones.

## Static-hosting (Apache) functional tests

The final hosting package was served by Apache 2.4 with the real `.htaccess` on a local port. Tools: `scratchpad/e2e/test.js` and `banners.js`. Results:

| Check | Result |
|---|---|
| Home page images | 0 broken |
| Team logo on home, points table and team page | Loads (lazy logos below the fold are not loaded until scrolled, as intended) |
| Site search: "pawan", "raider", typo "gujrat giants" | 8, 102 and 37 results; grouped by Teams, Players, Matches, News |
| Contact form, invalid input | Field errors shown; server returns 422 |
| Contact form, valid input | Success message only after the server stores it |
| Unknown URL | 404 status with the branded 404 page; links work |
| Key pages: schedule, results, player, seasons, stats, news, blog, compare, live-scores | 200 |
| Mobile menu | Opens, 10 links, navigates |
| Mobile overflow | None |

The only console messages are the deliberate 422 and 404 from these tests, and blocked Google Tag Manager requests.

## Accessibility

Lighthouse accessibility scores 100 on all 12 runs. Additional checks:
- the language switch links carry `hreflang` and `lang`
- image captions are real `<figcaption>` elements
- banners that are only decorative on phones are hidden from assistive technology with the `hidden` class

## Not tested

- Real iOS Safari and Android Chrome devices. Only Chromium emulation was available here.
- The live site. It still runs the previous build and was not deployed to.
