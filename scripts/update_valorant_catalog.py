#!/usr/bin/env python3
"""Build a VALORANT catalogue snapshot from public, unofficial community data."""
import json
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "data" / "valorant-cosmetics.json"
BASE = "https://valorant-api.com/v1"
SOURCES = {
    "player_cards": ("playercards", "Player Card"),
    "sprays": ("sprays", "Spray"),
    "player_titles": ("playertitles", "Player Title"),
}

def fetch(endpoint):
    request = urllib.request.Request(
        f"{BASE}/{endpoint}?language=en-US",
        headers={"User-Agent": "Cosmetic-Tracker/1.0", "Accept": "application/json"},
    )
    with urllib.request.urlopen(request, timeout=60) as response:
        payload = json.load(response)
    if not isinstance(payload, dict) or payload.get("status") != 200 or not isinstance(payload.get("data"), list):
        raise RuntimeError(f"Unexpected response from VALORANT API: {endpoint}")
    return payload["data"]

items = []
for key, (endpoint, category) in SOURCES.items():
    for item in fetch(endpoint):
        uid = item.get("uuid")
        name = item.get("displayName") or item.get("titleText") or item.get("name")
        if not uid or not name:
            continue
        image = (
            item.get("displayIcon")
            or item.get("largeArt")
            or item.get("wideArt")
            or item.get("fullTransparentIcon")
            or item.get("fullIcon")
            or item.get("smallArt")
        )
        items.append({
            "id": uid,
            "name": name,
            "category": category,
            "imageUrl": image,
            "sourceUrl": f"https://valorant-api.com/v1/{endpoint}/{uid}",
        })

if not items:
    raise RuntimeError("VALORANT catalogue returned no eligible entries")

OUT.parent.mkdir(parents=True, exist_ok=True)
OUT.write_text(json.dumps({
    "game": "valorant",
    "source": "Valorant-API (unofficial)",
    "updatedAt": __import__("datetime").datetime.now(__import__("datetime").timezone.utc).isoformat(),
    "items": items,
}, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
print(f"Saved {len(items)} VALORANT non-weapon cosmetic entries")
