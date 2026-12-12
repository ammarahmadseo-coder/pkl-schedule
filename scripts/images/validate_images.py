"""Image QA for the reviewed owner illustrations and every file under public/images.

Checks (exit code 1 on any failure):
- every image in content/image-review.json is either USE or QUARANTINE, never both, all 101 covered;
- every mapped variant exists, has the recorded size, is no wider than its master and keeps the master's ratio;
- delivery sizes stay within budget (480w <= 80 KB, 768w <= 180 KB, 1200w <= 300 KB);
- alt text is present, not the supplier's generic template, and not duplicated between images;
- no two files under public/images are byte-identical;
- no file under public/images/featured is unused;
- master files are unchanged (SHA-256 against content/image-masters.json), when the masters folder is present.
Usage: python3 scripts/images/validate_images.py
"""
import hashlib, json, os, sys
from collections import defaultdict
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parents[2]
PUB = ROOT / "public"
fail, warn = [], []
review = json.loads((ROOT / "content" / "image-review.json").read_text())
mapping = json.loads((ROOT / "content" / "image-mapping.json").read_text())["images"]
masters = json.loads((ROOT / "content" / "image-masters.json").read_text())["files"]

use, quar = set(review["use"]), set(review["quarantine"])
banners = {f for f in masters if "/" in f and f.startswith("batch-")}
if use & quar: fail.append(f"in both USE and QUARANTINE: {sorted(use & quar)}")
if banners - use - quar: fail.append(f"not reviewed: {sorted(banners - use - quar)}")
if {e["source"] for e in mapping} != use: fail.append("image-mapping.json is out of date: run scripts/images/build_images.py")

BUDGET = {480: 80_000, 768: 180_000, 1200: 300_000}
alts = defaultdict(list); referenced = set()
for e in mapping:
    m = masters[e["source"]]
    if not e["alt"] or e["alt"].lower().startswith("illustrated pkl banner for"): fail.append(f"generic or empty alt: {e['path']}")
    alts[e["alt"]].append(e["path"])
    for v in e["variants"] + [e["og"]]:
        p = PUB / v["path"].lstrip("/"); referenced.add(p)
        if not p.exists(): fail.append(f"missing file {v['path']}"); continue
        with Image.open(p) as im: w, h = im.size
        if (w, h) != (v["width"], v["height"]): fail.append(f"size mismatch {v['path']}: {w}x{h}")
        if w > m["width"]: fail.append(f"upscaled {v['path']}")
        if v in e["variants"] and abs(w / h - m["width"] / m["height"]) > 0.01: fail.append(f"ratio changed {v['path']}")
        if v.get("width") in BUDGET and p.stat().st_size > BUDGET[v["width"]] and v in e["variants"]: fail.append(f"over budget {v['path']} {p.stat().st_size // 1024} KB")
for a, ps in alts.items():
    if len(ps) > 1: fail.append(f"same alt text on {ps}")

shas = defaultdict(list)
for p in (PUB / "images").rglob("*"):
    if p.is_file(): shas[hashlib.sha256(p.read_bytes()).hexdigest()].append(str(p.relative_to(PUB)))
dups = [v for v in shas.values() if len(v) > 1]
if dups: fail.append(f"byte-identical files: {dups[:5]}")
unused = [str(p.relative_to(PUB)) for p in (PUB / "images" / "featured").rglob("*.webp") if p not in referenced]
if unused: fail.append(f"unused featured files: {unused[:5]}")

mdir = Path(os.environ.get("PKL_IMAGE_MASTERS", ROOT / "assets-source" / "masters"))
if mdir.exists():
    changed = [f for f, m in masters.items() if not (mdir / f).exists() or hashlib.sha256((mdir / f).read_bytes()).hexdigest() != m["sha256"]]
    if changed: fail.append(f"masters changed or missing: {changed[:5]}")
else:
    warn.append("masters folder not present: master checksums not verified")

n = sum(len(e["variants"]) for e in mapping)
print(f"reviewed {len(use) + len(quar)}  used {len(use)}  quarantined {len(quar)}  variants {n}  social {len(mapping)}  public image files {sum(len(v) for v in shas.values())}")
for w in warn: print("WARN", w)
for f in fail: print("FAIL", f)
sys.exit(1 if fail else 0)
