"""Rebuilds browse.json: which family, style tags and side each opening has.

Run from the repository root, after changing the tags, the families or
positions.json:

    python docs/prototypes/annotated-board/build-browse.py
"""

import json
import re
from pathlib import Path

HERE = Path(__file__).parent
DATA = Path("api/data")


def load(path):
    return json.loads(path.read_text(encoding="utf8"))


def short(fen):
    return " ".join(fen.split()[:4])


def side_of(family, line, tags):
    """w: played as White. e, d: Black's answer to 1.e4 or 1.d4. o: neither."""
    answer = {"e4": "e", "d4": "d"}.get(line[0], "o")
    if "gambit:white" in tags:
        return "w"
    if "gambit:black" in tags:
        return answer
    colour = family.get("colour_for", "both")
    return {"white": "w", "black": answer}.get(colour, "o")


eco = {}
for file in sorted((DATA / "eco").glob("*.json")):
    eco.update({short(fen): rec for fen, rec in load(file).items()})
styles = load(DATA / "style-tags.json")
families = load(Path("data/families.json"))
variation = {short(fen): name for fen, name in styles["positions"].items()}

best = {}
for p in load(HERE / "positions.json"):
    name = p.get("n")
    if not name or not p.get("l") or re.search(r"\d\.|\.\.\.", name) or p["k"] not in eco:
        continue
    family = eco[p["k"]].get("family_id")
    found = styles["variations"].get(variation.get(p["k"]), {})
    tags = [f"{a}:{found[a]}" for a, v in styles["labels"].items() if found.get(a) in v]
    games = sum(band[0] for band in p["s"] if band)
    side = side_of(families.get(family, {}), p["l"], tags)
    same = name.lower().replace("defence", "defense")
    if same not in best or best[same][0] < games:
        best[same] = (games, [p["k"], family, tags, side])

items = [row for _, row in sorted(best.values(), key=lambda r: -r[0])]
used = {row[1] for row in items}
labels = {f"{a}:{b}": x for a, v in styles["labels"].items() for b, x in v.items()}
out = {
    "fams": {k: v["display_name"] for k, v in families.items() if k in used},
    "styles": {k: x["label"] for k, x in labels.items()},
    "about": {k: x["glossary"] for k, x in labels.items()},
    "items": items,
}
text = json.dumps(out, ensure_ascii=False, separators=(",", ":"))
(HERE / "browse.json").write_text(text, encoding="utf8", newline="\n")
print(len(items), "openings,", len(used), "families")
