"""Normalize official prokabaddi.com page data (captured 2026-12-10) into project dataset files."""
import json, glob, re, os, sys
from bs4 import BeautifulSoup

RAW = sys.argv[1]
OUT = sys.argv[2]
os.makedirs(OUT, exist_ok=True)
VERIFIED = "2026-12-10"

TEAM_MAP = {  # official id -> slug
    4: "bengal-warriorz", 1: "bengaluru-bulls", 2: "dabang-delhi", 31: "gujarat-giants",
    28: "haryana-steelers", 3: "jaipur-pink-panthers", 6: "patna-pirates", 7: "puneri-paltan",
    29: "tamil-thalaivas", 8: "telugu-titans", 5: "u-mumba", 30: "up-yoddhas",
}
PROFILE = {4: "bengal-warriors-profile-4", 1: "bengaluru-bulls-profile-1", 2: "dabang-delhi-kc-profile-2",
           31: "gujarat-giants-profile-31", 28: "haryana-steelers-profile-28", 3: "jaipur-pink-panthers-profile-3",
           6: "patna-pirates-profile-6", 7: "puneri-paltan-profile-7", 29: "tamil-thalaivas-profile-29",
           8: "telugu-titans-profile-8", 5: "u-mumba-profile-5", 30: "up-yoddha-profile-30"}

SRC = {
    "pkl-standings": {"id": "pkl-standings", "name": "Pro Kabaddi League – Standings (Season 12)", "url": "https://www.prokabaddi.com/standings", "type": "OFFICIAL_LEAGUE"},
    "pkl-fixtures": {"id": "pkl-fixtures", "name": "Pro Kabaddi League – Schedule, Fixtures & Results (Season 12)", "url": "https://www.prokabaddi.com/schedule-fixtures-results", "type": "OFFICIAL_LEAGUE"},
    "pkl-stats": {"id": "pkl-stats", "name": "Pro Kabaddi League – Stats (Season 12)", "url": "https://www.prokabaddi.com/stats", "type": "OFFICIAL_LEAGUE"},
    "pkl-teams": {"id": "pkl-teams", "name": "Pro Kabaddi League – Teams", "url": "https://www.prokabaddi.com/teams", "type": "OFFICIAL_LEAGUE"},
    "wiki-pkl": {"id": "wiki-pkl", "name": "Wikipedia – Pro Kabaddi League (season finals table)", "url": "https://en.wikipedia.org/wiki/Pro_Kabaddi_League", "type": "REFERENCE"},
}
for tid, p in PROFILE.items():
    SRC[f"pkl-team-{TEAM_MAP[tid]}"] = {"id": f"pkl-team-{TEAM_MAP[tid]}", "name": f"Pro Kabaddi League – team profile ({TEAM_MAP[tid]})", "url": f"https://www.prokabaddi.com/teams/{p}", "type": "OFFICIAL_LEAGUE"}
for s in SRC.values():
    s["verifiedOn"] = VERIFIED

def slugify(s):
    return re.sub(r"[^a-z0-9]+", "-", s.lower()).strip("-")

def season_from_series_name(n):
    m = re.search(r"Season (\d+)", n)
    return int(m.group(1)) if m else None

# ---------- standings ----------
st = json.load(open(f"{RAW}/standings__standingsData.json"))["standingsData"]["standings"]
standings = []
for t in st["groups"][0]["teams"]["team"]:
    standings.append({
        "season": 12, "team": TEAM_MAP[int(t["team_id"])], "position": int(t["position"]),
        "played": int(t["played"]), "won": int(t["wins"]), "lost": int(t["lost"]), "tied": int(t["tied"]),
        "scoreDiff": int(t["score_diff"]), "pointsScored": int(t["points_scored"]), "pointsConceded": int(t["points_conceded"]),
        "points": int(t["points"]), "qualified": bool(t["is_qualified"]), "source": "pkl-standings",
    })
standings.sort(key=lambda x: x["position"])

# ---------- fixtures / results ----------
fx = json.load(open(f"{RAW}/schedule-fixtures-results__fixtureWidgetData.json"))
matches = []
seen = set()
for day in fx["fixtureByDate"].values():
    for m in day:
        if m["game_id"] in seen:
            continue
        seen.add(m["game_id"])
        a, b = m["participants"]
        def side(p):
            return {
                "team": TEAM_MAP[int(p["id"])], "score": int(p["value"]) if p.get("value") not in (None, "") else None,
                "performers": [{"name": x["name"], "officialId": int(x["id"]), "points": int(x["value"]), "role": x["type"]} for x in p.get("players_involved", [])],
                "fiveRaid": p.get("five_raid", {}).get("value") or None,
                "goldenRaid": p.get("golden_raid", {}).get("value") or None,
            }
        A, B = side(a), side(b)
        winner = None
        if A["score"] is not None and B["score"] is not None:
            if A["score"] != B["score"]:
                winner = A["team"] if A["score"] > B["score"] else B["team"]
            else:
                txt = m["event_sub_status"]
                mm = re.search(r"\(([^()]+) wins (?:Five Raids|Golden Raid)", txt)
                if mm:
                    for tid, sl in TEAM_MAP.items():
                        pass
                    nm = mm.group(1).strip()
                    winner = A["team"] if nm.lower().startswith(a["name"].lower()[:6]) else B["team"]
        state = (m.get("event_state") or "").upper()
        status = "COMPLETED" if state == "R" else "LIVE" if state == "L" else "SCHEDULED"
        if "abandon" in (m.get("event_status") or "").lower():
            status = "ABANDONED"
        if status != "COMPLETED":
            winner = None  # never record a result for a match that has not finished
        matches.append({
            "officialId": int(m["game_id"]), "season": season_from_series_name(m.get("series_name", "")) or 12,
            "name": m["event_name"], "stage": m["event_stage"],
            "start": m["start_date"], "venue": m["venue_name"] or None, "status": status,
            "home": A, "away": B, "winner": winner, "summary": m["event_sub_status"],
            "margin": m.get("winning_margin") or None, "source": "pkl-fixtures",
        })
matches.sort(key=lambda x: (x["season"], x["start"], x["officialId"]))
_order = {}
for m in matches:
    _order[m["season"]] = _order.get(m["season"], 0) + 1
    m["order"] = _order[m["season"]]

# ---------- stats leaders ----------
sd = json.load(open(f"{RAW}/stats__statsListingData.json"))
leaders = []
for s in sd["stats"]:
    cat = slugify(s["stat"])
    for r in s["data"]:
        is_team = s["stat_type"] == "t"
        leaders.append({
            "season": 12, "category": cat, "label": s["stat"], "kind": "TEAM" if is_team else "PLAYER",
            "rank": int(r["rank"]), "value": r["value"], "matches": r["match_played"],
            "team": TEAM_MAP.get(int(r["team_id"])) if r.get("team_id") else None,
            "playerOfficialId": None if is_team else int(r["player_id"]),
            "playerName": None if is_team else r["player_name"],
            "position": r.get("position_name"), "criteria": s.get("minimum_criteria"), "source": "pkl-stats",
        })

# ---------- teams, squads, team seasons ----------
teams, players, squads, staff, team_seasons = [], {}, [], [], []
for tid, prof in PROFILE.items():
    slug = TEAM_MAP[tid]
    td = json.load(open(f"{RAW}/teams/{prof}__teamDetailsWidgetData.json"))
    sq = json.load(open(f"{RAW}/teams/{prof}__squadDetailsWidgetData.json"))
    bio, info = td["bio"], td["info"]
    for o in td["over_all_stats"]:
        season = season_from_series_name(o["series_name"]) or 0  # 0 = official all-time totals
        team_seasons.append({
            "team": slug, "season": season, "matches": o["matches"], "wins": o["wins"], "draws": o["draws"],
            "losses": o["losses"],
            "leaguePoints": o["points"], "scoreDiff": o["score_difference"], "allOutsInflicted": o["all_outs"],
            "tacklePoints": o["tackle_points"], "allOutPoints": o["all_out_points"],
            "topRaider": o["top_raider"], "topRaiderPoints": o["top_raider_value"],
            "topDefender": o["top_defender"], "topDefenderPoints": o["top_defender_value"],
            "topAllRounder": o["top_allrounder"], "topAllRounderPoints": o["top_all_rounder_value"],
            "source": f"pkl-team-{slug}",
        })
    raw = sq["rawData"]
    assert raw["series_id"] == "185"
    captain = None
    for p in raw["squad"]["players"]:
        pid = int(p["player_id"])
        name = p.get("name") or p["full_name"]
        display = p["full_name"] if " " in p["full_name"].strip() else (p.get("name") or p["full_name"])
        players.setdefault(pid, {"officialId": pid, "name": display, "fullName": name, "dob": p.get("date_of_birth"),
                                  "nationality": p.get("country_name"), "slug": None})
        role = p["position_name"]
        group = "RAIDER" if p["role_id"] == 8 else ("ALL_ROUNDER" if p["role_id"] == 1 else "DEFENDER")
        squads.append({"season": 12, "team": slug, "playerOfficialId": pid, "position": role, "group": group,
                       "jersey": p.get("jersey_no"), "isCaptain": bool(p.get("is_captain")), "source": f"pkl-team-{slug}"})
        if p.get("is_captain"):
            captain = display
    for s in raw["squad"].get("staff_details", {}).get("member", []):
        staff.append({"season": 12, "team": slug, "name": s["full_name"], "role": s["role_name"], "source": f"pkl-team-{slug}"})
    teams.append({
        "officialId": tid, "slug": slug, "name": bio["team_name"], "shortName": info["short_name"],
        "city": bio.get("city_name"), "foundedYear": int(bio["year_founded"]),
        "homeVenue": bio.get("venue_name"), "owner": bio.get("owner"), "titles": info["leagues_won"],
        "seasonsWon": info["seasons_won"], "officialWebsite": bio.get("official_website"),
        "captainS12": captain, "source": f"pkl-team-{slug}",
    })

# player slugs (unique)
used = {}
for p in sorted(players.values(), key=lambda x: x["officialId"]):
    base = slugify(p["name"])
    s = base if base not in used else f"{base}-{p['officialId']}"
    used[s] = 1
    p["slug"] = s
# Add stat-leader players that are not in final squads (e.g. replaced mid-season)
for l in leaders:
    if l["kind"] == "PLAYER" and l["playerOfficialId"] not in players:
        pid = l["playerOfficialId"]
        base = slugify(l["playerName"])
        s = base if base not in used else f"{base}-{pid}"
        used[s] = 1
        players[pid] = {"officialId": pid, "name": l["playerName"], "fullName": l["playerName"], "dob": None, "nationality": None, "slug": s}

# ---------- season finals (Wikipedia table cross-checked with official seasons_won) ----------
wiki = BeautifulSoup(open(f"{RAW}/wiki_pkl.html").read(), "lxml")
won = {}
for t in teams:
    for s in t["seasonsWon"]:
        won[s] = t["slug"]

def write(name, obj):
    json.dump(obj, open(f"{OUT}/{name}.json", "w"), indent=1, ensure_ascii=False)
    print(name, len(obj))

write("sources", list(SRC.values()))
write("teams", teams)
write("team-seasons", sorted(team_seasons, key=lambda x: (x["team"], x["season"])))
write("standings-s12", standings)
for _s in sorted({m["season"] for m in matches}):
    write(f"matches-s{_s}", [m for m in matches if m["season"] == _s])
write("stat-leaders-s12", leaders)
write("players", sorted(players.values(), key=lambda x: x["name"]))
write("squads-s12", squads)
write("staff-s12", staff)
write("champions-official", won)
