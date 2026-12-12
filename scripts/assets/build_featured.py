"""Generate original featured and social images (1200x628).

Each image is an original graphic: the supplied PKLSchedule logo, the
article or page title, its category, a kabaddi court drawn in line art and,
where the article is about specific teams, their supplied logos. No
photographs, and nothing that imitates a real match or player photo.

Outputs
  public/images/articles/<slug>.webp      featured image shown on the page
  public/images/og/articles/<slug>.jpg    social sharing copy
  public/images/og/teams/<slug>.jpg
  public/images/og/players/<slug>.jpg     (needs the database: DATABASE_URL)
  public/images/og/pages/<section>.jpg
  public/images/og/default.jpg
  public/images/og/generated/<section>/<slug>.jpg   social cards for pages that have no
      reviewed owner illustration (records, auction guides, early seasons, match pages)
Pages and articles that have a reviewed owner illustration (content/image-mapping.json)
are skipped: that illustration is their image.
Run: python3 scripts/assets/build_featured.py
"""
import json, sys, re, hashlib, subprocess
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parents[2]
PUB = ROOT / "public" / "images"
FONT = str(ROOT / "app" / "fonts" / "manrope-latin.woff2")
BODY = str(ROOT / "app" / "fonts" / "inter-latin.woff2")
# Hindi titles: Noto Sans Devanagari (SIL Open Font License), shaped with Raqm.
DEVA = str(ROOT / "assets-source" / "fonts" / "NotoSansDevanagari-Bold.ttf")
import re as _re
is_hindi = lambda s: bool(_re.search("[\u0900-\u097F]", s))
W, H = 1200, 628
NAVY, NAVY2, ORANGE, WHITE = (16, 24, 43), (23, 35, 61), (244, 119, 33), (255, 255, 255)
CATS = {c["slug"]: c["name"] for c in json.loads((ROOT / "content" / "categories.json").read_text())}
TEAMS = {}
for f in sorted((ROOT / "content" / "teams").glob("*.md")):
    TEAMS[f.stem] = f.stem
TEAM_NAMES = {
    "bengal-warriorz": "Bengal Warriorz", "bengaluru-bulls": "Bengaluru Bulls", "dabang-delhi": "Dabang Delhi K.C.",
    "gujarat-giants": "Gujarat Giants", "haryana-steelers": "Haryana Steelers", "jaipur-pink-panthers": "Jaipur Pink Panthers",
    "patna-pirates": "Patna Pirates", "puneri-paltan": "Puneri Paltan", "tamil-thalaivas": "Tamil Thalaivas",
    "telugu-titans": "Telugu Titans", "u-mumba": "U Mumba", "up-yoddhas": "UP Yoddhas",
}

def font(path, size, weight):
    f = ImageFont.truetype(path, size)
    try: f.set_variation_by_name(weight)
    except Exception: pass
    return f

LOGO = Image.open(PUB / "brand" / "logo.png").convert("RGBA")

def frontmatter(text):
    m = re.match(r"---\n(.*?)\n---", text, re.S)
    out = {}
    for line in (m.group(1) if m else "").splitlines():
        k, _, v = line.partition(": ")
        out[k.strip()] = v.strip()
    return out

def court(d, seed):
    """Kabaddi court line art (mid line, baulk and bonus lines, lobbies), angled by seed."""
    h = int(hashlib.md5(seed.encode()).hexdigest(), 16)
    x0 = 640 + (h % 120)
    col = (255, 255, 255, 28)
    top, bot = 70, H - 70
    width = 520
    d.rectangle([x0, top, x0 + width, bot], outline=col, width=3)
    mid = x0 + width // 2
    d.line([mid, top, mid, bot], fill=(255, 255, 255, 48), width=5)
    for off in (95, 135):
        d.line([mid - off, top, mid - off, bot], fill=col, width=2)
        d.line([mid + off, top, mid + off, bot], fill=col, width=2)
    d.line([x0, top + 40, x0 + width, top + 40], fill=col, width=2)
    d.line([x0, bot - 40, x0 + width, bot - 40], fill=col, width=2)


# Mixed Hindi/English titles: Latin letters are drawn with Noto Sans, the rest with Noto Sans Devanagari.
LATN = str(ROOT / "assets-source" / "fonts" / "NotoSans-Bold.ttf")
class Mixed:
    def __init__(self, size):
        self.deva = ImageFont.truetype(DEVA, size); self.latn = ImageFont.truetype(LATN, size)
    def runs(self, s):
        return [(m.group(0), self.latn if _re.match("[A-Za-z]", m.group(0)) else self.deva) for m in _re.finditer(r"[A-Za-z][A-Za-z.]*|[^A-Za-z]+", s)]
def tlen(d, s, f):
    return sum(d.textlength(r, font=ff) for r, ff in f.runs(s)) if isinstance(f, Mixed) else d.textlength(s, font=f)
def tdraw(d, xy, s, f, fill):
    if not isinstance(f, Mixed): d.text(xy, s, font=f, fill=fill); return
    x, y = xy
    base = y + f.deva.getmetrics()[0]  # shared baseline for both scripts
    for r, ff in f.runs(s):
        d.text((x, base), r, font=ff, fill=fill, anchor="ls"); x += d.textlength(r, font=ff)

def wrap(d, text, f, maxw):
    words, lines, cur = text.split(), [], ""
    for w in words:
        t = (cur + " " + w).strip()
        if tlen(d, t, f) <= maxw: cur = t
        else: lines.append(cur); cur = w
    if cur: lines.append(cur)
    return lines

def team_tile(slug, size):
    p = PUB / "teams" / f"{slug}.webp"
    tile = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    td = ImageDraw.Draw(tile)
    td.rounded_rectangle([0, 0, size - 1, size - 1], radius=size // 5, fill=WHITE)
    if p.exists():
        im = Image.open(p).convert("RGBA"); pad = size // 10
        im.thumbnail((size - 2 * pad, size - 2 * pad), Image.LANCZOS)
        tile.alpha_composite(im, ((size - im.width) // 2, (size - im.height) // 2))
    else:
        name = TEAM_NAMES.get(slug, slug)
        ini = "".join(w[0] for w in name.split()[:2]).upper()
        f = font(FONT, size // 3, "ExtraBold")
        tw = td.textlength(ini, font=f)
        td.text(((size - tw) / 2, size / 2 - size / 5), ini, font=f, fill=NAVY)
    return tile

def render(title, label, teams=(), seed="", big_logo=False):
    img = Image.new("RGBA", (W, H), NAVY)
    g = ImageDraw.Draw(img)
    for y in range(H):  # vertical navy gradient
        t = y / H
        g.line([0, y, W, y], fill=tuple(int(NAVY[i] * (1 - t) + NAVY2[i] * t) for i in range(3)))
    over = Image.new("RGBA", (W, H), (0, 0, 0, 0)); od = ImageDraw.Draw(over)
    court(od, seed or title)
    od.polygon([(W - 260, 0), (W, 0), (W, 220)], fill=(244, 119, 33, 40))
    img.alpha_composite(over)
    d = ImageDraw.Draw(img)
    d.rectangle([0, H - 14, W, H], fill=ORANGE)
    lg = LOGO.copy(); lg.thumbnail((260 if not big_logo else 620, 200), Image.LANCZOS)
    if big_logo:
        img.alpha_composite(lg, ((W - lg.width) // 2, 110))
    else:
        img.alpha_composite(lg, (60, 46))
    nt = len([t for t in teams if t in TEAM_NAMES])
    textw = 1060 if not nt else (640 if nt == 1 else 580)
    f_label = font(BODY, 22, "SemiBold")
    y = 300 if big_logo else 170
    if label:
        lw = d.textlength(label.upper(), font=f_label) + 32
        x = 60 if not big_logo else (W - lw) / 2
        d.rounded_rectangle([x, y, x + lw, y + 40], radius=20, fill=ORANGE)
        d.text((x + 16, y + 8), label.upper(), font=f_label, fill=WHITE)
        y += 64
    for size in (60, 54, 48, 42, 38):
        f = Mixed(size) if is_hindi(title) else font(FONT, size, "ExtraBold"); lines = wrap(d, title, f, textw)
        if len(lines) <= (3 if big_logo else 4): break
    lh = 1.45 if is_hindi(title) else 1.18
    for ln in lines:
        x = 60 if not big_logo else (W - tlen(d, ln, f)) / 2
        tdraw(d, (x, y), ln, f, WHITE); y += int(size * lh)
    d.text((60, H - 58), "pklschedule.org", font=font(BODY, 22, "SemiBold"), fill=(203, 213, 225))
    teams = [t for t in teams if t in TEAM_NAMES][:2]
    if teams:
        s = 250 if len(teams) == 1 else 200
        if len(teams) == 1:
            img.alpha_composite(team_tile(teams[0], s), (W - s - 90, (H - s) // 2))
        else:
            img.alpha_composite(team_tile(teams[0], s), (W - 2 * s - 110, (H - s) // 2 - 50))
            img.alpha_composite(team_tile(teams[1], s), (W - s - 70, (H - s) // 2 + 50))
    return img.convert("RGB")

def save(img, *paths):
    for p in paths:
        p.parent.mkdir(parents=True, exist_ok=True)
        if p.suffix == ".webp": img.save(p, "WEBP", quality=82, method=6)
        else: img.save(p, "JPEG", quality=84, optimize=True, progressive=True)

SECTIONS = {
    "schedule": ("PKL Schedule 2027: Season 13 fixture status and Season 12 fixtures", "Schedule"),
    "points-table": ("PKL Points Table: official standings by season", "Points table"),
    "results": ("Pro Kabaddi results: every verified Season 12 scorecard", "Results"),
    "live-scores": ("PKL live scores: match-day hub", "Live scores"),
    "teams": ("All 12 Pro Kabaddi League teams", "Teams"),
    "players": ("Pro Kabaddi players: profiles and career statistics", "Players"),
    "stats": ("PKL statistics: raiders, defenders and team records", "Statistics"),
    "records": ("All-time Pro Kabaddi League records", "Records"),
    "seasons": ("Every Pro Kabaddi season, from 2014 to Season 12", "Seasons"),
    "auction": ("PKL auction: retentions, purses and bidding history", "Auction"),
    "news": ("Pro Kabaddi League news, verified", "News"),
    "blog": ("Pro Kabaddi analysis and guides", "Blog"),
    "kabaddi-rules": ("Kabaddi rules explained in plain English", "Rules"),
    "author": ("Vikas Sharma, PKL Schedule", "Author"),
}

def players():
    """Player name, position and latest verified squad from the database."""
    import os
    url = os.environ.get("DATABASE_URL", "postgresql://pkl:pkl@localhost:5432/pkl").split("?")[0]
    sql = (ROOT / "scripts" / "assets" / "players.sql").read_text()
    rows = subprocess.run(["psql", url, "-At", "-F", "|", "-c", sql], check=True, capture_output=True, text=True).stdout.strip().splitlines()
    for r in rows:
        slug, name, pos, team, team_name, season = r.split("|")
        role = f"{pos}, {team_name}" if pos and team_name else (pos or team_name)
        title = f"{name}: {role} (Season {season} squad)" if role and season else f"{name}: Pro Kabaddi player profile"
        yield slug, title, "Player profile", team

MAPPED = {e["path"] for e in json.loads((ROOT / "content" / "image-mapping.json").read_text())["images"]} if (ROOT / "content" / "image-mapping.json").exists() else set()

# Pages that have no reviewed illustration: title and label for an original social card.
GENERATED = {
    "records/most-raid-points": ("Most raid points in PKL history", "All-time record"),
    "records/most-super-10s": ("Most Super 10s in PKL history", "All-time record"),
    "records/most-high-5s": ("Most High 5s in PKL history", "All-time record"),
    "records/most-super-tackles": ("Most super tackles in PKL history", "All-time record"),
    "records/most-titles": ("Most PKL titles: every Pro Kabaddi champion", "All-time record"),
    "records/best-team-performance": ("Best team performances in PKL history", "All-time record"),
    "auction/bidding-history": ("PKL auction history: record bids and bidding wars", "Auction guide"),
    "auction/player-retentions": ("PKL player retentions: how they work", "Auction guide"),
    "auction/released-players": ("PKL released players: Season 13 status", "Auction guide"),
    "auction/season-12": ("PKL Season 12 auction: the top buys", "Auction"),
    "auction/season-13": ("PKL Season 13 auction: what is confirmed", "Auction"),
    "auction/team-purse": ("PKL team purse: how the salary cap works", "Auction guide"),
    "stats/player-tackle-points": ("PKL Season 12: most tackle points", "Season 12 leaderboard"),
    "stats/player-total-points": ("PKL Season 12: most total points", "Season 12 leaderboard"),
    "stats/top-allrounder": ("PKL Season 12: top all-rounders", "Season 12 leaderboard"),
}

def db_rows(sql):
    import os
    url = os.environ.get("DATABASE_URL", "postgresql://pkl:pkl@localhost:5432/pkl").split("?")[0]
    out = subprocess.run(["psql", url, "-At", "-F", "|", "-c", sql], check=True, capture_output=True, text=True).stdout.strip()
    return [r.split("|") for r in out.splitlines() if r]

def generated():
    """Original cards for pages without a reviewed illustration. Facts come from the database."""
    yield from ((k, t, l, ()) for k, (t, l) in GENERATED.items())
    for c in json.loads((ROOT / "content" / "categories.json").read_text()):
        yield f"category/{c['slug']}", c["name"], "Category", ()
    for sid, year, champ, champ_name in db_rows('select s.id, s.year, coalesce(t.slug,\'\'), coalesce(t.name,\'\') from "Season" s left join "Team" t on t.id = s."championId" order by s.id'):
        title = f"PKL Season {sid} ({year}): {champ_name}, champions" if champ_name else f"PKL Season {sid} ({year})"
        yield f"seasons/season-{sid}", title, "Season guide", (champ,) if champ else ()
    sql = ('select m.id, m."seasonId", m.stage, h.slug, h.name, a.slug, a.name, coalesce(m."homeScore"::text,\'\'), coalesce(m."awayScore"::text,\'\') '
           'from "Match" m join "Team" h on h.id = m."homeTeamId" join "Team" a on a.id = m."awayTeamId" order by m.id')
    for mid, season, stage, hs, hn, as_, an, hsc, asc in db_rows(sql):
        score = f" {hsc}–{asc} " if hsc and asc else " v "
        yield f"matches/{mid}", f"{hn}{score}{an}", f"Season {season} · {stage}", (hs, as_)

def main():
    n = 0
    only = sys.argv[sys.argv.index("--articles") + 1:] if "--articles" in sys.argv else None
    for f in sorted((ROOT / "content" / "articles").glob("*.md")):
        if only is not None and f.stem not in only: continue
        fm = frontmatter(f.read_text())
        if f"/{'news' if fm.get('section') == 'NEWS' else 'blog'}/{f.stem}/" in MAPPED: continue
        try: teams = json.loads(fm.get("teams", "[]"))
        except Exception: teams = []
        img = render(fm["title"], CATS.get(fm.get("category", ""), ""), teams, f.stem)
        save(img, PUB / "articles" / f"{f.stem}.webp", PUB / "og" / "articles" / f"{f.stem}.jpg"); n += 1
    if only is not None:
        print(f"{n} article images"); return
    for slug, name in TEAM_NAMES.items():
        save(render(f"{name}: squad, schedule, results and history", "Team guide", [slug], slug), PUB / "og" / "teams" / f"{slug}.jpg"); n += 1
    for key, (title, label) in SECTIONS.items():
        if f"/{key}/" in MAPPED or (key == "home" and "/" in MAPPED): continue
        save(render(title, label, (), key), PUB / "og" / "pages" / f"{key}.jpg"); n += 1
    for slug, title, label, team in players():
        save(render(title, label, [team] if team else [], slug), PUB / "og" / "players" / f"{slug}.jpg"); n += 1
    for key, title, label, teams in generated():
        if f"/{key}/" in MAPPED: continue
        out = PUB / "og" / "generated" / f"{key}.jpg"; out.parent.mkdir(parents=True, exist_ok=True)
        save(render(title, label, teams, key), out); n += 1
    save(render("PKL Schedule 2027: fixtures, results, points table and teams", "", (), "home", big_logo=True), PUB / "og" / "default.jpg"); n += 1
    print("images", n)

if __name__ == "__main__":
    main()
