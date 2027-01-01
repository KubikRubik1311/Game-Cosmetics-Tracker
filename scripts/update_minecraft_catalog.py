#!/usr/bin/env python3
"""Snapshot public Minecraft community skins from Mosaicary."""
import json
import re
import time
import urllib.error
import urllib.request
from pathlib import Path
from datetime import datetime, timezone

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "data" / "minecraft-cosmetics.json"
BASE = "https://mosaicary.com/api/skins"
HEADERS = {
    "User-Agent": "CosmeticTracker/1.0 (+https://github.com/KubikRubik1311/Game-Cosmetics-Tracker)",
    "Accept": "application/json",
}

def fetch(url):
    request = urllib.request.Request(url, headers=HEADERS)
    for attempt in range(5):
        try:
            with urllib.request.urlopen(request, timeout=60) as response:
                return json.load(response)
        except urllib.error.HTTPError as error:
            if error.code != 429 or attempt == 4:
                raise
            delay = int(error.headers.get('Retry-After', '60'))
            print('Mosaicary rate limit; waiting ' + str(delay) + 's before retry')
            time.sleep(max(5, min(delay, 120)))

items = []
next_url = BASE + "?per=100&sort=popular"
for _ in range(1):
    if not next_url:
        break
    payload = fetch(next_url)
    skins = payload.get("skins")
    if not isinstance(skins, list):
        raise RuntimeError("Unexpected Mosaicary skins response")
    for skin in skins:
        if not isinstance(skin, dict) or not skin.get("id") or not skin.get("name"):
            continue
        tags = skin.get("tags") or []
        if re.search(r"(weapon|gun|rifle|soldier|military|army|camouflage|combat)", str(skin.get("name", "")) + " " + " ".join(tags), re.I):
            continue
        picture = skin.get("picture") or skin.get("render") or ""
        if not picture.startswith("https://mosaicary.com/"):
            continue
        author = skin.get("by") or ""
        items.append({
            "id": str(skin["id"]),
            "name": skin["name"],
            "category": "Player Skin",
            "quality": (skin.get("arms") or "") + ((" · " + author) if author else ""),
            "imageUrl": picture,
            "sourceUrl": skin.get("page") or "https://mosaicary.com/skins",
            "license": skin.get("license") or "",
        })
    next_url = payload.get("next")

if not items:
    raise RuntimeError("Mosaicary returned no Minecraft skins")
seen = set()
unique = []
for item in items:
    if item["id"] not in seen:
        seen.add(item["id"])
        unique.append(item)

OUT.parent.mkdir(parents=True, exist_ok=True)
OUT.write_text(json.dumps({
    "game": "minecraft",
    "source": "Mosaicary public community skin catalogue",
    "updatedAt": datetime.now(timezone.utc).isoformat(),
    "totalAvailable": payload.get("total"),
    "items": unique,
}, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
print(f"Saved {len(unique)} Minecraft community skins")
