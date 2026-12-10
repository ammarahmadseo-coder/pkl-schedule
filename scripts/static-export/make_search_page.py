"""Build the static search page from the mirrored About page's shell.

The live app's /search/ page needs the server API, so the static copy uses
search-main.html (markup) and search-script.html (browser-side search over
search-index.json). Title, description, robots and canonical are set for
/search/ itself (the old copy wrongly kept the About page's canonical).
"""
import re, sys
from pathlib import Path
root = Path(sys.argv[1]); here = Path(__file__).parent
s = (root / "about-us" / "index.html").read_text(encoding="utf-8")
s = re.sub(r"<script(?![^>]*(?:data-root|data-gtm))[^>]*>.*?</script>", "", s, flags=re.S)   # drop Next.js runtime, keep the shim
s = re.sub(r"<main.*?</main>", lambda m: (here / "search-main.html").read_text(), s, count=1, flags=re.S)
s = re.sub(r"<title>.*?</title>", "<title>Search | PKL Schedule</title>", s, count=1, flags=re.S)
s = re.sub(r'<meta name="description" content="[^"]*"', '<meta name="description" content="Search PKL Schedule for teams, players, matches, seasons and articles."', s, count=1)
s = re.sub(r'<meta name="robots" content="[^"]*"', '<meta name="robots" content="noindex, follow"', s, count=1)
s = re.sub(r'<link rel="canonical" href="[^"]*"', '<link rel="canonical" href="https://pklschedule.org/search/"', s, count=1)
s = re.sub(r'<meta property="og:url" content="[^"]*"', '<meta property="og:url" content="https://pklschedule.org/search/"', s, count=1)
s = s.replace("</body>", (here / "search-script.html").read_text() + "</body>", 1)
(root / "search").mkdir(exist_ok=True)
(root / "search" / "index.html").write_text(s, encoding="utf-8")
print("search page written")
