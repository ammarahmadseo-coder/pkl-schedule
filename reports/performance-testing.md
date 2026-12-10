# Performance testing

**Method:** Lighthouse (CLI), mobile preset with simulated throttling, run on 10 December 2026 against `next start` on a local container. These are lab results, not real-user Core Web Vitals: real-user data (CrUX, Search Console) will only exist after launch.

| Page | Performance | Accessibility | Best practices | SEO | LCP | TBT | CLS |
|---|---:|---:|---:|---:|---:|---:|---:|
| `/` (homepage) | 92 | 100 | 100 | 100 | 3.2 s | 140 ms | 0 |
| `/points-table/` | 95 | 100 | 100 | 100 | 2.8 s | 110 ms | 0 |
| `/teams/dabang-delhi/` | 97 | 100 | 100 | 100 | 2.2 s | 130 ms | 0 |
| `/blog/top-10-raiders-pkl-history/` | 93 | 100 | 100 | 100 | 2.9 s | 170 ms | 0 |

## Fixes made in this round

- **Squashed hero logo on mobile:** it rendered at 380×170 instead of about 3.1:1, because a fixed height was combined with `max-width: 100%`. The `image-aspect-ratio` audit failed. Fixed by setting the width and letting the height follow.
- **Oversized team logo files:** a 160 px variant was added for cards and grids. Lighthouse had flagged about 168 KiB of oversized images.

Homepage score after these two fixes: 87 → 92 performance, 96 → 100 best practices.

## Against the targets

- The 90+ mobile performance target is met on all four pages tested.
- **LCP is above the 2.5 s target** on three of the four pages. In every case the LCP element is text, either the H1 or the intro paragraph. Most of the delay is server response and render time on an unoptimised local container. Expect a different result on Vercel's CDN with ISR-cached pages; this needs re-measuring after deployment.
- Desktop scores were not re-run in this round.
