"""Build data/records-alltime.json from saved official All Seasons stats pages.

Usage: python3 scripts/data/build_alltime.py RAW_DIR OUT_FILE
RAW_DIR holds <category>__statsWidgetData.json files produced by extract_ssr.py from
https://www.prokabaddi.com/stats/0-{statId}-{category}-statistics pages.
Keeps the top 50 rows of each category exactly as the league publishes them.
"""
import json, glob, os, sys

raw, out_file = sys.argv[1], sys.argv[2]
out = []
for f in sorted(glob.glob(os.path.join(raw, "*__statsWidgetData.json"))):
    cat = os.path.basename(f).split("__")[0]
    d = json.load(open(f))["stats"]
    for i, r in enumerate(d["data"][:50]):
        out.append(dict(
            category=cat, label=d["stat"], rank=i + 1, officialPlayerId=r["player_id"],
            player=r.get("player_full_display_name") or r["player_name"],
            team=r.get("team_full_name") or r["team_name"], matches=r.get("match_played"),
            value=r["value"], lastUpdated=d["last_updated"],
            sourceUrl=f"https://www.prokabaddi.com/stats/0-{d['stat_id']}-{cat}-statistics",
        ))
    print(cat, d["stat"], d["last_updated"], len(d["data"][:50]))
json.dump(out, open(out_file, "w"), indent=1)
print("rows", len(out))
