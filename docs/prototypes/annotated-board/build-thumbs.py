"""Fetches the video pictures the Watch tab shows, packed into a few sheets.

An artifact can't load pictures from YouTube, so they have to sit beside the
page. Git ignores the result. Needs Pillow. Run from the repository root:

    python docs/prototypes/annotated-board/build-thumbs.py

Writes thumbs.json, the video ids in order, and thumbs-0.jpg onwards, each 4
pictures across and 6 down. app.js works out where a picture is from its place
in the list.
"""

import io
import json
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from urllib.error import HTTPError
from urllib.request import urlopen

from PIL import Image

HERE = Path(__file__).parent
W, H, ACROSS, DOWN = 240, 135, 4, 6
SHOWN = 5  # app.js lists this many videos for an opening


def fetch(video):
    try:
        with urlopen(f"https://i.ytimg.com/vi/{video}/mqdefault.jpg", timeout=20) as r:
            return Image.open(io.BytesIO(r.read())).convert("RGB").resize((W, H))
    except HTTPError as e:
        if e.code == 404:  # taken down since the data was made
            return None
        raise


positions = json.loads((HERE / "positions.json").read_text(encoding="utf8"))
# In line order, so that one opening's videos tend to share a sheet
positions.sort(key=lambda p: p.get("l") or [])
ids = list(dict.fromkeys(v[0] for p in positions for v in p.get("v", [])[:SHOWN]))
with ThreadPoolExecutor(16) as pool:
    found = [(i, pic) for i, pic in zip(ids, pool.map(fetch, ids)) if pic]

for old in HERE.glob("thumbs-*.jpg"):
    old.unlink()
size = ACROSS * DOWN
for start in range(0, len(found), size):
    sheet = Image.new("RGB", (W * ACROSS, H * DOWN))
    for n, (_, pic) in enumerate(found[start : start + size]):
        sheet.paste(pic, (n % ACROSS * W, n // ACROSS * H))
    sheet.save(HERE / f"thumbs-{start // size}.jpg", quality=70, optimize=True)
(HERE / "thumbs.json").write_text(json.dumps([i for i, _ in found]), encoding="utf8")
print(f"{len(found)} of {len(ids)} pictures")
