# Image Integration Report

Date: 12 December 2026. Archive: `PKL-Schedule-All-Unique-Lossless-WebP.zip` (225 MB).

## What was supplied

| Item | Count |
|---|---|
| Banner masters (batches 01–08 and 10; there was no batch 09) | 101 |
| Brand logo master (2172×724, RGBA) | 1 |
| Supplier CSVs (`image-titles-alt-text.csv`, `missing-titles.csv`, `pixel-verification.csv`) | 3 |

Master sizes:
- 1734×907: 81 files
- 1672×941: 20 files (mainly batches 08 and 10)

Every master was hashed (SHA-256) into `content/image-masters.json` before processing. The build checks the hashes again afterwards, and none changed. Masters stay outside git, in `assets-source/masters/` (git-ignored), and are never written to.

## How each banner was reviewed

All 101 banners were opened and inspected visually, using contact sheets and then full size. Each was compared against:
1. **The page it was made for**, using the URL in the supplier CSV.
2. **The site's verified database:** standings, results, leaders, champions, match counts.
3. **The site's rules:**
   - no invented data
   - no official league or franchise branding used as our own
   - no AI likeness presented as a real, named person
   - no AI depiction presented as a real event

The decisions and their reasons live in `scripts/images/review_decisions.py`, which writes `content/image-review.json`.

| Decision | Count |
|---|---|
| Used on the site | **54** |
| Quarantined (kept as masters, not published) | **47** |
| Brand logo (used to regenerate logo, favicon and app icons) | 1 |

### Why 47 were quarantined

| Reason | Count | Files |
|---|---|---|
| Invented scores, standings, fixtures or statistics shown as real | 11 | 01/02, 01/03, 01/04, 01/05, 01/08, 01/09, 03/08, 07/13, 07/14, 07/16, 10/02 |
| Imitation league logo as main branding **and** invented figures | 2 | 10/11, 10/14 |
| Official or imitation league logo as main branding | 11 | 06/01–06/06 (Seasons 1–6), 08/04, 08/06, 10/12, 10/13, 10/15 |
| AI likeness presented as a real, named or implied-real person | 5 | 03/01 (Ayan Lohchab), 03/06 (Pardeep Narwal), 03/12, 04/02 (Randhir Singh Sehrawat), 04/03 (Pawan Sehrawat) |
| Imitation franchise crests or AI depictions of real events | 16 | 03/02, 03/11, 04/01, 04/08, and all 12 team banners in batch 05 |
| Factual error in the graphic | 2 | 03/04 (shows semi-finals; Season 12 had none), 03/10 (timeline implies a 2020 season) |

Full per-file reasons are in `IMAGE-QUALITY-VERIFICATION.csv`. These banners can be used after the artwork is corrected: re-supply them and they will go through the same pipeline.

**Kept as instructed:** "Retain already generated banners with missing website URL or logo if otherwise suitable." Banners missing the URL strip or logo were kept when nothing else was wrong with them.

## Where the 54 used banners appear

`IMAGE-MAPPING.csv` and `image-mapping.json` list every file with its exact page.

| Group | Count | Placement |
|---|---|---|
| Main sections: home, teams, players, auction, seasons, news, blog | 7 | Page header banner (desktop and mobile) and social image |
| Rules and info pages: how-to-play, rules, positions, scoring, duration, terms, about | 7 | Page header banner and social image |
| Articles | 9 | Article hero (figure with caption) and social image |
| Season pages 7–13 | 7 | Page header banner and social image |
| Stats category pages | 13 | Header banner on **desktop only** (≥1024 px), so the data table is first on phones; social image on all |
| Records pages | 2 | Desktop header banner and social image |
| Category archive pages | 9 | Page header banner and social image |

Mapped banners are labelled as illustrations in a figcaption (in Hindi on Hindi pages). They are never presented as match photographs.

## Responsive variants

Built by `scripts/images/build_images.py` (`npm run images:build`):
- WebP at 320, 480, 640, 768, 960 and 1200 px, plus the master width (no upscaling)
- quality 74–80, chosen per width

| Width | Median size | Target in brief |
|---|---|---|
| 320 | 18 KB | 30–80 KB (thumbnail) |
| 480 | 33 KB | 30–80 KB |
| 640 | 52 KB | 80–180 KB (mobile) |
| 768 | 68 KB | 80–180 KB |
| 960 | 101 KB | 150–300 KB (desktop) |
| 1200 | 138 KB (max 202 KB) | 150–300 KB |
| master width (1672–1734) | 240–257 KB | n/a |

The smaller widths come in **under** the brief's lower bounds. This was deliberate: block SSIM against the master is at least 0.967 at every width (median about 0.98), so adding bytes would not add visible quality.

Totals:
- **378** responsive variants
- **54** social (Open Graph) JPEGs: 1200×628, quality 85, median 213 KB

## Duplicates

- No exact (SHA-256) or near (256-bit dHash) duplicates within the 101 new masters.
- **17** new masters were near-duplicates (dHash distance 0–3) of lower-resolution images from the previous round. Those 17 old files and their derived files were removed from the site and replaced by the new variants, so the same artwork is not served twice. One older image, the playoff-format variant 02, is still used, because its new replacement 03/04 was quarantined.
- `validate_images.py` confirms there are no byte-identical files left in `public/images`.

## Logo

The supplied 2172×724 logo replaced the old brand master. The following were regenerated from it:
- `logo.webp`, `logo-360.webp`, `logo.png` (720×231)
- favicon, `icon-512`, `apple-touch-icon`

Logo aspect ratios in code were updated to match.

Team logos are unchanged: they are the verified logos integrated in an earlier round.

## Validation

`npm run images:validate` passes:
- reviewed 101; used 54; quarantined 47
- variants 378; social 54; public image files 998
- every master SHA-256 unchanged
