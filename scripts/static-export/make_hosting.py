"""Turn the static copy (build_static.sh output) into the root-hosting SEO package:
clean directory URLs that match the canonical tags, .htaccess, a standalone 404 page,
production page script, PHP contact handler.
Usage: python3 make_hosting.py <static-dir>   (output of build_static.sh)"""
import glob, json, re, shutil, sys
from pathlib import Path
root = Path(sys.argv[1]); here = Path(__file__).parent
pat = re.compile(r'((?:href|action)=")((?:\.\./)*)((?:[A-Za-z0-9_\-.%]+/)*)index\.html(#[^"]*)?"')
# Replace the preview copy's script with the production one (hosting/site.js):
# no <base> tag, RSC fetches fail at once (Next then loads the page normally),
# search goes to /search/#query, and the contact form posts to contact.php.
SHIM = re.compile(r'(<script data-root="[^"]*">).*?</script>', re.S)
site_ts = (here.parents[1] / "lib" / "site.ts").read_text(encoding="utf-8")
nav_src = site_ts[site_ts.index("export const NAV"):site_ts.index("export const FOOTER_LINKS")]
NAV = re.findall(r'^(?:  \{ |    )href: "([^"]+)", label: "([^"]+)"', nav_src, re.M)
JS = (here / "hosting" / "site.js").read_text(encoding="utf-8").strip().replace("__NAV__", json.dumps(NAV))
for f in glob.glob(str(root / "**/*.html"), recursive=True):
    s = open(f, encoding="utf-8").read()
    s, k = SHIM.subn(lambda m: m.group(1) + JS + "</script>", s, count=1)
    assert k == 1, f
    s = pat.sub(lambda m: f'{m.group(1)}{(m.group(2) + m.group(3)) or "./"}{m.group(4) or ""}"', s).replace("search/index.html#", "search/#")
    # Hindi articles: the whole document is Hindi, so the root element says so too
    # (the Next server marks the article; the root layout is shared by all pages).
    if re.search(r'<article[^>]*\blang="hi"', s): s = s.replace('<html lang="en-IN"', '<html lang="hi-IN"', 1)
    open(f, "w", encoding="utf-8").write(s)
idx = json.load(open(root / "search-index.json"))
for x in idx: x["u"] = re.sub(r"index\.html$", "", x["u"])
json.dump(idx, open(root / "search-index.json", "w"), ensure_ascii=False, separators=(",", ":"))
# 404 page: a standalone page built from the About page's header and footer, with
# every link made root-absolute so it works at any missing address.
s = (root / "about-us" / "index.html").read_text(encoding="utf-8")
s = re.sub(r'<script(?![^>]*(?:data-root|data-gtm))[^>]*>.*?</script>', "", s, flags=re.S)
s = re.sub(r'<link rel="(?:preload|modulepreload)"[^>]*>', "", s)
s = re.sub(r'<script type="application/ld\+json">.*?</script>', "", s, flags=re.S)
s = re.sub(r'<link rel="canonical"[^>]*>|<meta property="og:[^"]*"[^>]*>|<meta name="twitter:[^"]*"[^>]*>', "", s)
s = re.sub(r"<main.*?</main>", lambda m: (here / "hosting" / "404-main.html").read_text(encoding="utf-8"), s, count=1, flags=re.S)
s = re.sub(r"<title>.*?</title>", "<title>Page not found (404) | PKL Schedule</title>", s, count=1, flags=re.S)
s = re.sub(r'<meta name="description" content="[^"]*"', '<meta name="description" content="This page does not exist on PKL Schedule. Use the links to find the schedule, points table, teams and players."', s, count=1)
s = re.sub(r'<meta name="robots" content="[^"]*"', '<meta name="robots" content="noindex, follow"', s, count=1)
s = re.sub(r'((?:href|src)=")(?:\.\./)+', r"\1/", s)
s = re.sub(r'((?:srcSet|srcset)="[^"]*)', lambda m: re.sub(r'(^|, )((?:srcSet|srcset)=")?(?:\.\./)+', lambda k: k.group(1) + (k.group(2) or "") + "/", m.group(1)), s)
s = s.replace('href="./#', 'href="#').replace('href="./"', 'href="/"').replace('data-root="../"', 'data-root="/"')
(root / "404.html").write_text(s, encoding="utf-8")
shutil.copy(here / "hosting" / "htaccess", root / ".htaccess")
shutil.copy(here / "hosting" / "README-UPLOAD.txt", root / "README-UPLOAD.txt")
shutil.copy(here / "hosting" / "nx-htaccess", root / "nx" / ".htaccess")
shutil.copy(here / "hosting" / "contact.php", root / "contact.php")
shutil.copy(here / "hosting" / "contact-config.php", root / "contact-config.php")
print("hosting package ready")
