"""Build optimised web assets from the supplied originals in assets-source/.

Team logos: trimmed of empty transparent margin, centred on a square
transparent canvas (never stretched), saved as WebP at 256 and 96 px.
Brand: the supplied PKLSchedule logo at web sizes, plus favicons cropped
from its own calendar mark.
Run: python3 scripts/assets/build_assets.py
"""
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parents[2]
SRC, PUB = ROOT / "assets-source", ROOT / "public" / "images"

# slug -> supplied file. Gujarat-Giants.png is cut out of the red-background
# image the site owner supplied (Gujarat-Giants-supplied-red-bg.png).
TEAMS = {
    "bengal-warriorz": "Bengal_Warriors_Logo.png",
    "bengaluru-bulls": "Bengaluru_Bulls.svg_.webp",
    "dabang-delhi": "Dabang-Delhi-K.C.png",
    "gujarat-giants": "Gujarat-Giants.png",
    "haryana-steelers": "Haryana-Steelers.png",
    "jaipur-pink-panthers": "Jaipur-Pink-Panthers.png",
    "patna-pirates": "Patna-Pirates.png",
    "puneri-paltan": "Puneri-Paltan.png",
    "tamil-thalaivas": "Tamil-Thalaivas.jpg",
    "telugu-titans": "Telugu-Titans.png",
    "u-mumba": "U-Mumba.png",
    "up-yoddhas": "UP-Yoddhas.png",
}

def square(im: Image.Image, size: int, pad: float = 0.04) -> Image.Image:
    im = im.convert("RGBA")
    box = im.getchannel("A").getbbox()
    if box: im = im.crop(box)
    inner = round(size * (1 - 2 * pad))
    im.thumbnail((inner, inner), Image.LANCZOS)
    out = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    out.alpha_composite(im, ((size - im.width) // 2, (size - im.height) // 2))
    return out

def main():
    (PUB / "teams").mkdir(parents=True, exist_ok=True)
    (PUB / "brand").mkdir(parents=True, exist_ok=True)
    for slug, fn in TEAMS.items():
        im = Image.open(SRC / "teams" / fn)
        for size, suffix in ((256, ""), (160, "-160"), (96, "-96")):
            square(im, size).save(PUB / "teams" / f"{slug}{suffix}.webp", "WEBP", quality=90, method=6)
    logo = Image.open(SRC / "brand" / "pklschedule-logo-original.webp").convert("RGBA")
    logo = logo.crop(logo.getchannel("A").getbbox())
    for w, name in ((720, "logo"), (360, "logo-360")):
        r = logo.copy(); r.thumbnail((w, w), Image.LANCZOS)
        r.save(PUB / "brand" / f"{name}.webp", "WEBP", quality=90, method=6)
        if name == "logo": r.save(PUB / "brand" / "logo.png", optimize=True)
    # Calendar mark from the logo (right-hand side) for square icons.
    W, H = logo.size
    mark = logo.crop((int(W * 0.815), 0, W, int(H * 0.62)))
    icon = square(mark, 512, 0.06)
    icon.save(ROOT / "public" / "icon-512.png", optimize=True)
    bg = Image.new("RGBA", (180, 180), (255, 255, 255, 255)); bg.alpha_composite(square(mark, 180, 0.08))
    bg.convert("RGB").save(ROOT / "public" / "apple-touch-icon.png", optimize=True)
    square(mark, 64, 0.02).save(ROOT / "public" / "favicon.ico", sizes=[(16, 16), (32, 32), (48, 48)])
    print("ok", logo.size)

if __name__ == "__main__":
    main()
