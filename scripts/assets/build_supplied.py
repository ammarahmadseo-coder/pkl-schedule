"""Place the owner's supplied banner illustrations (assets-source/supplied/).

content/supplied-images.json lists each image, where it is used and its alt text.
Section banners -> public/images/banners/<key>.webp (1200 and 720 wide) and the
section's social image public/images/og/pages/<key>.jpg.
Article images  -> public/images/articles/<slug>.webp and og/articles/<slug>.jpg,
replacing the generated graphic. Run after build_featured.py.
"""
import json
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parents[2]
SRC, PUB = ROOT / "assets-source" / "supplied", ROOT / "public" / "images"
W, H = 1200, 628

def fit(path: Path) -> Image.Image:
    im = Image.open(path).convert("RGB")
    # Scale to cover 1200x628, then centre-crop (sources are 1200x628 or 1734x907: under 0.2% trimmed).
    s = max(W / im.width, H / im.height)
    im = im.resize((round(im.width * s), round(im.height * s)), Image.LANCZOS)
    x, y = (im.width - W) // 2, (im.height - H) // 2
    return im.crop((x, y, x + W, y + H))

def main():
    cfg = json.loads((ROOT / "content" / "supplied-images.json").read_text())
    for d in ("banners", "og/pages", "articles", "og/articles"): (PUB / d).mkdir(parents=True, exist_ok=True)
    for b in cfg["banners"]:
        im = fit(SRC / b["source"])
        im.save(PUB / "banners" / f"{b['key']}.webp", "WEBP", quality=80, method=6)
        im.resize((720, 377), Image.LANCZOS).save(PUB / "banners" / f"{b['key']}-720.webp", "WEBP", quality=78, method=6)
        im.save(PUB / "og" / "pages" / f"{b['key']}.jpg", "JPEG", quality=84, optimize=True, progressive=True)
    for a in cfg["articles"]:
        im = fit(SRC / a["source"])
        im.save(PUB / "articles" / f"{a['slug']}.webp", "WEBP", quality=80, method=6)
        im.save(PUB / "og" / "articles" / f"{a['slug']}.jpg", "JPEG", quality=84, optimize=True, progressive=True)
    print("banners", len(cfg["banners"]), "articles", len(cfg["articles"]))

if __name__ == "__main__":
    main()
