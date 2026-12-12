"""Build web delivery variants from the owner's lossless master banners.

Masters: assets-source/masters/ (the unzipped PKL-Schedule-All-Unique-Lossless-WebP.zip,
kept out of git because of its size) or the folder in $PKL_IMAGE_MASTERS. Masters are
only read, never written: their SHA-256 is checked against content/image-masters.json
before and after the build.

For every image marked USE in content/image-review.json this writes
  public/images/featured/<kind>/<slug>-<width>.webp   widths 320..1200 and the master width
  public/images/og/featured/<kind>/<slug>.jpg          1200x628 social image
and records sizes and an SSIM score (variant vs the master resized with the same filter)
in content/image-mapping.json, which the site reads.

  python3 scripts/images/build_images.py            build
  python3 scripts/images/build_images.py --verify   only check the masters
"""
import csv, hashlib, json, os, sys
from pathlib import Path
import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parents[2]
MASTERS = Path(os.environ.get("PKL_IMAGE_MASTERS", ROOT / "assets-source" / "masters"))
PUB = ROOT / "public" / "images"
WIDTHS = [320, 480, 640, 768, 960, 1200]
QUALITY = {320: 74, 480: 74, 640: 76, 768: 76, 960: 78, 1200: 78}
FULL_Q = 80
OG_W, OG_H = 1200, 628

def sha(p: Path) -> str: return hashlib.sha256(p.read_bytes()).hexdigest()

def ssim(a: Image.Image, b: Image.Image) -> float:
    """Mean SSIM on luma over 8x8 blocks (Wang et al. constants)."""
    x = np.asarray(a.convert("L"), dtype=np.float64); y = np.asarray(b.convert("L"), dtype=np.float64)
    h, w = (x.shape[0] // 8) * 8, (x.shape[1] // 8) * 8
    x = x[:h, :w].reshape(h // 8, 8, w // 8, 8); y = y[:h, :w].reshape(h // 8, 8, w // 8, 8)
    mx, my = x.mean((1, 3)), y.mean((1, 3)); vx, vy = x.var((1, 3)), y.var((1, 3))
    cxy = ((x - mx[:, None, :, None]) * (y - my[:, None, :, None])).mean((1, 3))
    c1, c2 = (0.01 * 255) ** 2, (0.03 * 255) ** 2
    return float((((2 * mx * my + c1) * (2 * cxy + c2)) / ((mx ** 2 + my ** 2 + c1) * (vx + vy + c2))).mean())

def master_manifest() -> dict:
    rows = list(csv.DictReader(open(MASTERS / "pixel-verification.csv", encoding="utf-8-sig")))
    out = {}
    for r in rows:
        p = MASTERS / r["Filename"]
        if p.exists():
            with Image.open(p) as im: out[r["Filename"]] = {"sha256": sha(p), "width": im.width, "height": im.height, "bytes": p.stat().st_size, "mode": im.mode}
    return out

def verify(expected: dict) -> list:
    bad = []
    for f, m in expected.items():
        p = MASTERS / f
        if not p.exists() or sha(p) != m["sha256"]: bad.append(f)
    return bad

def main():
    man_path = ROOT / "content" / "image-masters.json"
    if not MASTERS.exists():
        sys.exit(f"Masters folder not found: {MASTERS}. Unzip the owner's archive there (see docs/IMAGE-MASTERS.md).")
    if man_path.exists():
        expected = json.loads(man_path.read_text())["files"]
        bad = verify(expected)
        if bad: sys.exit(f"Master files changed or missing: {bad[:5]}")
    else:
        expected = master_manifest()
        man_path.write_text(json.dumps({"archive": "PKL-Schedule-All-Unique-Lossless-WebP.zip", "files": expected}, indent=1))
    if "--verify" in sys.argv:
        print("masters verified:", len(expected)); return

    review = json.loads((ROOT / "content" / "image-review.json").read_text())
    entries = []
    for src, u in review["use"].items():
        m = Image.open(MASTERS / src).convert("RGB")
        kind, slug = u["kind"], u["slug"]
        out_dir = PUB / "featured" / kind; out_dir.mkdir(parents=True, exist_ok=True)
        variants = []
        for w in WIDTHS + [m.width]:
            if w > m.width or any(v["width"] == w for v in variants): continue
            h = round(m.height * w / m.width)
            ref = m.resize((w, h), Image.LANCZOS) if w != m.width else m
            q = QUALITY.get(w, FULL_Q)
            dest = out_dir / f"{slug}-{w}.webp"
            ref.save(dest, "WEBP", quality=q, method=6)
            with Image.open(dest) as back: s = ssim(ref, back.convert("RGB"))
            variants.append({"width": w, "height": h, "path": "/" + str(dest.relative_to(ROOT / "public")), "bytes": dest.stat().st_size, "quality": q, "ssim": round(s, 4)})
        # Social image: scale to cover 1200x628 and centre-crop (the masters' ratio differs by under 0.1%).
        s_ = max(OG_W / m.width, OG_H / m.height)
        og = m.resize((round(m.width * s_), round(m.height * s_)), Image.LANCZOS)
        x, y = (og.width - OG_W) // 2, (og.height - OG_H) // 2
        og = og.crop((x, y, x + OG_W, y + OG_H))
        og_dir = PUB / "og" / "featured" / kind; og_dir.mkdir(parents=True, exist_ok=True)
        og_dest = og_dir / f"{slug}.jpg"; og.save(og_dest, "JPEG", quality=85, optimize=True, progressive=True)
        entries.append({"source": src, "path": u["path"], "kind": kind, "slug": slug, "alt": u["alt"],
                        "width": m.width, "height": m.height, "variants": variants,
                        "og": {"path": "/" + str(og_dest.relative_to(ROOT / "public")), "width": OG_W, "height": OG_H, "bytes": og_dest.stat().st_size}})
    bad = verify(expected)
    if bad: sys.exit(f"Masters changed during build: {bad}")
    entries.sort(key=lambda e: e["path"])
    (ROOT / "content" / "image-mapping.json").write_text(json.dumps({"note": "Generated by scripts/images/build_images.py from content/image-review.json. Do not edit by hand.", "images": entries}, ensure_ascii=False, indent=1))
    n = sum(len(e["variants"]) for e in entries)
    print(f"images {len(entries)} variants {n} og {len(entries)} min SSIM {min(v['ssim'] for e in entries for v in e['variants'])}")

if __name__ == "__main__":
    main()
