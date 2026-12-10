"""Normalise official player profile data into data/player-careers.json.

Usage: python3 scripts/data/normalize_players.py RAW_DIR OUT_FILE

RAW_DIR holds <officialId>__playerStatsWidgetData.json files produced by extract_ssr.py
from https://www.prokabaddi.com/players/{name}-profile-{officialId} pages.
Only Pro Kabaddi League (comp type PKL-M) seasons are kept. Each player's seasons are checked
against the official career totals on the same page; any mismatch is reported.
"""
import json, glob, os, re, sys
from datetime import datetime

raw, out_file = sys.argv[1], sys.argv[2]
VERIFIED = datetime.now().strftime("%Y-%m-%d")


def num(v, cast=int):
    if v in (None, ""):
        return None
    try:
        return cast(v)
    except (TypeError, ValueError):
        return None


def season_stats(s):
    m = re.search(r"Season (\d+)", s.get("series_name") or "")
    if not m:
        return None
    return {
        "season": int(m.group(1)),
        "teams": [t["team_name"] for t in s.get("player_team_arr") or []],
        "matches": num(s.get("match_played")) or 0,
        "totalPoints": num(s.get("point")) or 0,
        "raidPoints": num(s.get("total_raid_points")) or 0,
        "tacklePoints": num(s.get("total_tackle_points")) or 0,
        "raids": num(s.get("raids")),
        "successfulRaids": num(s.get("success_raids")),
        "emptyRaids": num(s.get("empty_raid")),
        "raidSuccessPct": num(s.get("success_raid_percent"), float),
        "superRaids": num(s.get("super_raids")),
        "super10s": num(s.get("super_10s")),
        "raidBonusPoints": num(s.get("raid_bonus_points")),
        "tackles": num(s.get("tackles")),
        "successfulTackles": num(s.get("success_tackles")),
        "tackleSuccessPct": num(s.get("tackle_success_rate"), float),
        "superTackles": num(s.get("super_tackles")),
        "high5s": num(s.get("high_5s")),
        "bestMatchPoints": num(s.get("career_best_points")),
    }


def parse_dob(v):
    if not v:
        return None
    for fmt in ("%b %d %Y", "%Y-%m-%d"):
        try:
            return datetime.strptime(re.sub(r"\s+", " ", v.strip()), fmt).strftime("%Y-%m-%d")
        except ValueError:
            pass
    return None


players, issues = [], []
for f in sorted(glob.glob(os.path.join(raw, "*__playerStatsWidgetData.json"))):
    oid = int(os.path.basename(f).split("__")[0])
    d = json.load(open(f)).get("playerData") or {}
    bio = d.get("bio") or {}
    pkl = [s for s in d.get("stats") or [] if s.get("comp_type_name") == "PKL-M"]
    seasons, overall = [], None
    if pkl:
        seasons = []
        for x in (season_stats(s) for s in pkl[0].get("series_stats") or []):
            if not x:
                continue
            same = [s for s in seasons if s["season"] == x["season"]]
            if same:
                # The source sometimes repeats a season row word for word; keep one copy.
                if same[0] != x:
                    issues.append(f"{oid} {bio.get('full_name')}: conflicting rows for season {x['season']} (kept the first)")
                continue
            seasons.append(x)
        o = (pkl[0].get("overall_stats") or [None])[0]
        if o:
            overall = {"matches": num(o.get("match_played")) or 0, "totalPoints": num(o.get("point")) or 0,
                       "raidPoints": num(o.get("total_raid_points")) or 0, "tacklePoints": num(o.get("total_tackle_points")) or 0,
                       "super10s": num(o.get("super_10s")), "high5s": num(o.get("high_5s")),
                       "bestMatchPoints": num(o.get("career_best_points"))}
            for k in ("matches", "totalPoints", "raidPoints", "tacklePoints"):
                total = sum(s[k] for s in seasons)
                if total != overall[k]:
                    issues.append(f"{oid} {bio.get('full_name')}: {k} seasons sum {total} vs career {overall[k]}")
    # PKL teams only, in season order (the bio list also includes domestic sides).
    teams = []
    for s in sorted(seasons, key=lambda s: s["season"]):
        for t in s["teams"]:
            if t not in teams:
                teams.append(t)
    players.append({
        "officialId": oid, "name": bio.get("full_name") or None, "shortName": bio.get("player_short_name") or None,
        "position": bio.get("position_name") or None, "dob": parse_dob(bio.get("date_of_birth")),
        "nationality": bio.get("nationality") or None, "teamsPlayedFor": teams,
        "seasons": sorted(seasons, key=lambda s: s["season"]), "career": overall,
        "lastUpdated": d.get("last_updated"), "verifiedOn": VERIFIED,
        "sourceUrl": f"https://www.prokabaddi.com/players/{re.sub(r'[^a-z0-9]+', '-', (bio.get('full_name') or 'player').lower()).strip('-')}-profile-{oid}",
    })

json.dump(players, open(out_file, "w"), indent=1, ensure_ascii=False)
print("players", len(players), "with PKL seasons", sum(1 for p in players if p["seasons"]))
print("consistency issues", len(issues))
for i in issues:
    print("  ", i)
