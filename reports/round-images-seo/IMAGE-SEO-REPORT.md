# Image SEO Report

## Alt text

- Every one of the 54 mapped banners has its own hand-written alt text, describing what is actually in the picture. The supplier's template text ("Illustrated PKL banner for …") was not used.
- Hindi pages get Hindi alt text and captions.
- `validate_images.py` fails the build on missing alt text, on generic alt text (such as "image" or "banner") and on duplicate alt text across banners.
- Crawl of all 545 indexable pages: **0 images without alt, 0 images without width and height**, both before and after this round.

## File names and folders

```
public/images/featured/<kind>/<slug>-<width>.webp   responsive variants
public/images/og/featured/<kind>/<slug>.jpg         social images (1200×628)
public/images/og/generated/<section>/<slug>.jpg     generated cards for pages with no usable artwork
```

- The slug matches the page slug: for example, `featured/stats/player-raid-points-960.webp`.
- No spaces, upper case or batch numbers in public file names. Master names stay only in the git-ignored source folder.

## Delivery

- `srcset` with the full width ladder and `sizes` that match the layout:
  - hero: `(min-width:1024px) 760px, calc(100vw - 2rem)`
  - cards: three-step rule
- Width and height are set explicitly (CLS 0 on every Lighthouse run).
- The above-the-fold banner is `loading="eager"` with `fetchpriority="high"`; everything below the fold is lazy.
- Stats and records pages serve a 1×1 transparent GIF (`/images/blank.gif`) to phones through `<picture>`, so phones don't download a banner they would never see. (Earlier this used a `data:` URI in `srcset`; it was replaced because its comma made some crawlers request a non-existent URL.)

## Social images

Order of choice:
1. mapped banner
2. article illustration
3. team, player, match, season or records card generated from the database
4. section card
5. site default

`og:image:alt` and `twitter:image:alt` are now set.

Pages using the site default social image: **142 before → 11 after.** All 11 are policy and contact pages.

## Image sitemap

`sitemap.xml` now carries `<image:loc>` for **76** URLs: every page with a mapped banner or its own article image.

## Not done, by design

- No player photographs. The site has no rights to them, and AI likenesses of real players are not used. Player pages use a generated card without a face.
- No "ImageObject" with license metadata. The artwork belongs to the site owner, and adding license claims would need the owner's terms.
