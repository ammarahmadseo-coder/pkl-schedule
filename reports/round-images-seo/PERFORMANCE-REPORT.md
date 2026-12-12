# Performance Report

**Tool.** Lighthouse 12, headless Chromium, run against the production build (`next start`) on localhost.
- Mobile: default throttling (simulated slow 4G, 4× CPU).
- Desktop: `--preset=desktop`.
- Raw summary: `data/lighthouse-after.json`. Baseline: `reports/seo-baseline/lighthouse-before.json`.

**Limits of a lab run.** These are local lab numbers. They are not field data (CrUX) and not results from the live site. On hosting, real numbers will also depend on the server, CDN and network.

## Results

| Page | Device | Perf before → after | A11y | BP | SEO | LCP before → after | TBT before → after | CLS |
|---|---|---|---|---|---|---|---|---|
| / | desktop | 100 → 100 | 100 | 96 | 100 | 0.8 s → 0.7 s | 0 ms → 0 ms | 0 |
| / | mobile | 91 → 94 | 100 | 96 | 100 | 3.0 s → 2.9 s | 220 ms → 140 ms | 0 |
| /blog/pkl-top-10-raiders-hindi/ | desktop | 100 → 100 | 100 | 96 | 100 | 0.6 s → 0.6 s | 0 ms → 0 ms | 0 |
| /blog/pkl-top-10-raiders-hindi/ | mobile | 93 → 94 | 100 | 96 | 100 | 2.9 s → 2.9 s | 170 ms → 130 ms | 0 |
| /blog/pkl-winners-list-all-seasons/ | desktop | 100 → 100 | 100 | 96 | 100 | 0.7 s → 0.7 s | 10 ms → 0 ms | 0 |
| /blog/pkl-winners-list-all-seasons/ | mobile | 95 → 94 | 100 | 96 | 100 | 2.9 s → 2.9 s | 90 ms → 80 ms | 0 |
| /matches/18/ | desktop | not measured → 100 | 100 | 96 | 100 | → 0.6 s | → 0 ms | 0 |
| /matches/18/ | mobile | not measured → 96 | 100 | 96 | 100 | → 2.7 s | → 60 ms | 0 |
| /stats/player-raid-points/ | desktop | 100 → 100 | 100 | 96 | 100 | 0.6 s → 0.6 s | 0 ms → 0 ms | 0 |
| /stats/player-raid-points/ | mobile | 96 → 96 | 100 | 96 | 100 | 2.7 s → 2.7 s | 70 ms → 40 ms | 0 |
| /teams/patna-pirates/ | desktop | 100 → 100 | 100 | 96 | 100 | 0.6 s → 0.6 s | 0 ms → 0 ms | 0 |
| /teams/patna-pirates/ | mobile | 95 → 97 | 100 | 96 | 100 | 2.8 s → 2.4 s | 120 ms → 140 ms | 0 |

Single runs vary by a few points. The ±1 differences, such as 95 → 94 on the winners list, are within noise.

## Reading the numbers

- **Best practices 96 on every page.** The only failing audit is "errors in console", caused by Google Tag Manager. This test environment blocks `googletagmanager.com`. On the real site GTM loads normally, so this audit should pass there, but that cannot be checked from here.
- **CLS is 0 on every page.** All images have explicit dimensions and reserved aspect ratios.
- **Mobile LCP is 2.4–2.9 s.** That is inside Google's "good" threshold (≤ 2.5 s) for the team page, and just above it on the others under Lighthouse's throttling.
  - On article pages the LCP element is the hero image. It is now served at 320–760 px through `srcset`, instead of a single 1200 px file.
  - On the home, team and stats pages the LCP element is text, so the remaining time is font and JavaScript work, not images.
- **Stats pages on phones** no longer download the banner at all, because it is desktop-only.

## Weight changes from the image work

- Responsive variants mean a 390-px phone now fetches the 480 or 640 variant (median 33–53 KB) instead of a 1200-px image (about 100–200 KB).
- About 54 old full-size files were replaced by right-sized variants.

## Not done

- **No CDN.** Recommend putting Cloudflare (free tier) in front of the host: it caches images and gives Brotli compression for HTML, CSS and JS.
- **No field data yet.** Check Search Console's Core Web Vitals report about 28 days after deployment.
