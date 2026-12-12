# Owner master images

The owner's archive `PKL-Schedule-All-Unique-Lossless-WebP.zip` (101 lossless WebP banners, 1 logo, 4 metadata files, about 225 MB) is the master copy. It is **not** stored in git and **not** uploaded to the web server.

- Keep the original zip somewhere safe (it is the untouched master).
- To rebuild the web images, unzip it into `assets-source/masters/` (git-ignored) or point `PKL_IMAGE_MASTERS` at the folder, then run:

```bash
npm run images:build
```

```bash
npm run images:validate
```

`content/image-masters.json` records the SHA-256, size and dimensions of every master. The build refuses to run if a master has changed, and checks again after writing, so it never edits, crops or recompresses the masters.

## What the build writes

| Output | Path | Notes |
|---|---|---|
| Responsive WebP | `public/images/featured/<kind>/<slug>-<width>.webp` | 320, 480, 640, 768, 960, 1200 and the master width; never wider than the master |
| Social image | `public/images/og/featured/<kind>/<slug>.jpg` | 1200×628, centre crop under 7% |
| Mapping | `content/image-mapping.json` | read by the site: destination page, alt text, variants, sizes, SSIM |

## Changing a decision

Edit `scripts/images/review_decisions.py` (USE with destination and alt text, or QUARANTINE with a reason), then run `npm run images:build`. View the image at full size before marking it USE: several supplied graphics contain invented statistics, AI likenesses of real people or imitation logos.
