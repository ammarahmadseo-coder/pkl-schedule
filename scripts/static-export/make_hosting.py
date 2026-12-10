"""Turn the static copy (build_static.sh output) into the root-hosting SEO package:
clean directory URLs that match the canonical tags, .htaccess, a styled 404 page.
Usage (server on :3200 still running): python3 make_hosting.py <static-dir>"""
import glob, json, re, shutil, sys, urllib.request
from pathlib import Path
root = Path(sys.argv[1]); here = Path(__file__).parent
pat = re.compile(r'((?:href|action)=")((?:\.\./)*)((?:[A-Za-z0-9_\-.%]+/)*)index\.html(#[^"]*)?"')
for f in glob.glob(str(root / "**/*.html"), recursive=True):
    s = open(f, encoding="utf-8").read()
    s = pat.sub(lambda m: f'{m.group(1)}{(m.group(2) + m.group(3)) or "./"}{m.group(4) or ""}"', s).replace("search/index.html#", "search/#")
    open(f, "w", encoding="utf-8").write(s)
idx = json.load(open(root / "search-index.json"))
for x in idx: x["u"] = re.sub(r"index\.html$", "", x["u"])
json.dump(idx, open(root / "search-index.json", "w"), ensure_ascii=False, separators=(",", ":"))
opener = urllib.request.build_opener(urllib.request.ProxyHandler({}))
try: opener.open("http://localhost:3200/this-page-does-not-exist/")
except urllib.error.HTTPError as e: page = e.read().decode()
css = re.search(r'/nx/static/css/[a-f0-9]+\.css|/_next/static/css/[a-f0-9]+\.css', page.replace("/_next/", "/nx/")).group(0)
page = page.replace("/_next/", "/nx/").replace("<head>", f'<head><link rel="stylesheet" href="{css}"/>' + ("" if "noindex" in page else '<meta name="robots" content="noindex"/>'), 1)
(root / "404.html").write_text(page, encoding="utf-8")
shutil.copy(here / "hosting" / "htaccess", root / ".htaccess")
shutil.copy(here / "hosting" / "README-UPLOAD.txt", root / "README-UPLOAD.txt")
print("hosting package ready")
