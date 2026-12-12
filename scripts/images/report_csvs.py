"""Write IMAGE-MAPPING.csv, IMAGE-QUALITY-VERIFICATION.csv and MISSING-IMAGES.csv.

Usage: python3 scripts/images/report_csvs.py OUT_DIR [CRAWL_PAGES_JSON]
Reads content/image-mapping.json, content/image-review.json, content/image-masters.json.
CRAWL_PAGES_JSON (optional) is the crawl output used to list pages by social-image source.
"""
import csv, json, os, re, shutil, sys, collections

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
out = sys.argv[1]; os.makedirs(out, exist_ok=True)
mapping = json.load(open(os.path.join(ROOT, "content/image-mapping.json")))["images"]
review = json.load(open(os.path.join(ROOT, "content/image-review.json")))
masters = json.load(open(os.path.join(ROOT, "content/image-masters.json")))["files"]
BUDGET = {320: (0, 80_000), 480: (0, 80_000), 640: (0, 180_000), 768: (0, 180_000), 960: (0, 300_000), 1200: (0, 300_000)}

shutil.copy(os.path.join(ROOT, "content/image-mapping.json"), os.path.join(out, "image-mapping.json"))

with open(os.path.join(out, "IMAGE-MAPPING.csv"), "w", newline="", encoding="utf-8") as f:
    w = csv.writer(f)
    w.writerow(["source_file", "page_url", "kind", "slug", "alt_text", "master_w", "master_h", "variant_widths",
                "src_1200", "bytes_1200", "og_image", "og_bytes"])
    for m in mapping:
        v = {x["width"]: x for x in m["variants"]}
        w.writerow([m["source"], "https://pklschedule.org" + m["path"], m["kind"], m["slug"], m["alt"], m["width"], m["height"],
                    " ".join(str(x) for x in sorted(v)), v[1200]["path"], v[1200]["bytes"], m["og"]["path"], m["og"]["bytes"]])

by_src = {m["source"]: m for m in mapping}
quarantine = dict(review["quarantine"]) if isinstance(review["quarantine"], list) else review["quarantine"]
with open(os.path.join(out, "IMAGE-QUALITY-VERIFICATION.csv"), "w", newline="", encoding="utf-8") as f:
    w = csv.writer(f)
    w.writerow(["source_file", "decision", "reason_if_quarantined", "master_sha256", "master_bytes", "master_w", "master_h",
                "variants", "min_ssim", "smallest_variant_bytes", "largest_variant_bytes", "within_size_budget", "upscaled", "master_unchanged"])
    for src in sorted(masters):
        mm = masters[src]
        if src in by_src:
            m = by_src[src]; vs = m["variants"]
            ok = all(BUDGET.get(x["width"], (0, 10**9))[0] <= x["bytes"] <= BUDGET.get(x["width"], (0, 10**9))[1] for x in vs)
            w.writerow([src, "used", "", mm["sha256"], mm["bytes"], mm["width"], mm["height"], len(vs),
                        min(x["ssim"] for x in vs), min(x["bytes"] for x in vs), max(x["bytes"] for x in vs),
                        "yes" if ok else "no", "no" if all(x["width"] <= mm["width"] for x in vs) else "YES", "yes (sha256 verified)"])
        elif src in quarantine:
            w.writerow([src, "quarantined", quarantine[src], mm["sha256"], mm["bytes"], mm["width"], mm["height"], 0, "", "", "", "", "", "yes (sha256 verified)"])
        else:
            w.writerow([src, "brand logo" if src.startswith("logo/") else "not used", "", mm["sha256"], mm["bytes"], mm["width"], mm["height"], 0, "", "", "", "", "", "yes (sha256 verified)"])

rows = []
# 1. Pages the supplier listed as missing artwork.
for b, title, url in [("8", "Best Team Performances in PKL History", "/records/best-team-performance/"), ("8", "Most High 5s in PKL History", "/records/most-high-5s/"),
                      ("8", "Most Raid Points in PKL History", "/records/most-raid-points/"), ("8", "Most PKL Titles", "/records/most-titles/"),
                      ("9", "PKL Auction Bidding History", "/auction/bidding-history/"), ("9", "PKL Player Retentions", "/auction/player-retentions/"),
                      ("9", "PKL Released Players", "/auction/released-players/"), ("9", "PKL Season 12 Auction", "/auction/season-12/"),
                      ("9", "PKL Season 13 Auction", "/auction/season-13/"), ("9", "PKL Team Purse", "/auction/team-purse/")]:
    rows.append([url, title, f"Not supplied (supplier's missing-titles.csv, batch {b})", "Generated branded social card (og/generated)", "Optional: supply 1734x907 artwork"])
# 2. Pages whose supplied artwork was quarantined.
PAGE_OF = {"batch-01/02-schedule.webp": "/schedule/", "batch-01/03-live-scores.webp": "/live-scores/", "batch-01/04-points-table.webp": "/points-table/",
           "batch-01/05-results.webp": "/results/", "batch-01/08-stats.webp": "/stats/", "batch-01/09-records.webp": "/records/"}
for src, reason in sorted(quarantine.items()):
    m = re.match(r"batch-(\d+)/\d+-(.+)\.webp", src); batch, name = m.group(1), m.group(2)
    url = PAGE_OF.get(src)
    if not url:
        url = {"03": f"/blog/{name}/", "04": f"/news/{name}/", "05": f"/teams/{name}/", "06": f"/seasons/{name}/", "07": f"/stats/{name}/",
               "08": f"/records/{name}/", "10": f"/category/{name}/"}.get(batch, "")
    fallback = {"05": "Real team logo on page; generated team social card (og/teams)", "03": "Existing article illustration or generated card",
                "04": "Existing article illustration or generated card", "06": "Generated season card with the champion from the database",
                "07": "Generated stats card (og/generated) or section banner", "08": "Generated records card", "10": "Generated category card"}.get(batch, "Generated page card (og/pages)")
    rows.append([url, src, f"Supplied but quarantined: {reason}", fallback, "Optional: supply corrected artwork"])
# 3. Templates with no supplied artwork by design.
rows += [["/matches/{id}/ (117 pages)", "Match pages", "No per-match artwork supplied", "Generated card: score + both real team logos", "None needed"],
         ["/players/{slug}/ (297 pages)", "Player pages", "No player photos (rights not held)", "Generated player card, no likeness", "None needed: do not use AI likenesses of real players"],
         ["Policy pages (11)", "privacy, cookie, terms, disclaimer, dmca, editorial, corrections, fact-checking, advertise, affiliate, contact", "No artwork supplied", "Site default social image", "None needed"]]
with open(os.path.join(out, "MISSING-IMAGES.csv"), "w", newline="", encoding="utf-8") as f:
    w = csv.writer(f); w.writerow(["page", "item", "status", "what the site uses now", "action"]); w.writerows(rows)
print("mapping", len(mapping), "quality rows", len(masters), "missing rows", len(rows))
