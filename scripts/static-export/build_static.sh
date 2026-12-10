#!/usr/bin/env bash
# Build the optional static preview copy (no server features) from a running
# production server:  npm run build && npx next start -p 3200, then:
#   bash scripts/static-export/build_static.sh <output-dir>
set -euo pipefail
OUT="${1:?output dir}"; HERE="$(cd "$(dirname "$0")" && pwd)"; APP="$(cd "$HERE/../.." && pwd)"
BASE=http://localhost:3200
export NO_PROXY=localhost,127.0.0.1 no_proxy=localhost,127.0.0.1
rm -rf "$OUT" && mkdir -p "$OUT" && cd "$OUT"
curl -s "$BASE/sitemap.xml" | grep -o '<loc>[^<]*' | sed 's#<loc>https://pklschedule.org#'"$BASE"'#' > urls.txt
wget -q -r -l inf -k -E -p -nH --no-parent -X /admin,/api,/search,/og -R '*_rsc*' -i urls.txt "$BASE/" || true
rm urls.txt
cp -r "$APP/.next/static/." _next/static/
cp -rn "$APP/public/." .
curl -s "$BASE/sitemap.xml" > sitemap.xml
curl -s "$BASE/robots.txt" > robots.txt
python3 "$HERE/postprocess.py" .
python3 "$HERE/postprocess2.py" .
python3 "$HERE/make_search_page.py" .
# The artifact preview service reserves names starting with "_"; rename for both uses.
mv _next nx
grep -rl '_next/' --include='*.html' --include='*.js' --include='*.css' . | xargs sed -i 's#_next/#nx/#g'
cp "$HERE/README-UPLOAD.txt" .
echo "files: $(find . -type f | wc -l)  pages: $(find . -name '*.html' | wc -l)"
