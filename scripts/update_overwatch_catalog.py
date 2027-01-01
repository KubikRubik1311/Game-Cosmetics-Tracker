#!/usr/bin/env python3
"""Snapshot non-weapon hero cosmetics from the public Overwatch shop feed."""
import json
import re
import urllib.request
from pathlib import Path
from datetime import datetime, timezone

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "data" / "overwatch-2-cosmetics.json"
URL = "https://itemshop.gg/api/v1/shop/overwatch"
ALLOWED = re.compile(r"(skin|spray|emote|victory pose|highlight intro|player icon|voice line)", re.I)
BLOCKED = re.compile(r"(weapon|gun|rifle|pistol|shotgun|sniper|melee)", re.I)

def fetch():
    request = urllib.request.Request(URL, headers={
        "User-Agent": "CosmeticTracker/1.0 (+https://github.com/KubikRubik1311/Game-Cosmetics-Tracker)",
        "Accept": "application/json",
    })
    with urllib.request.urlopen(request, timeout=60) as response:
        return json.load(response)

payload = fetch()
data = payload.get("data", {})
items = []
seen = set()
for section in data.get("sections", []):
    for offer in section.get("items", []):
        if not isinstance(offer, dict):
            continue
        candidates = offer.get("contents") or []
        if not candidates and offer.get("type"):
            candidates = [{
                "name": offer.get("name"),
                "type": offer.get("type"),
                "image": (offer.get("images") or {}).get("card"),
                "itemKey": offer.get("itemKey") or offer.get("id"),
                "rarity": offer.get("rarity"),
            }]
        for entry in candidates:
            name = entry.get("name") or ""
            kind = entry.get("type") or ""
            if not name or not ALLOWED.search(kind) or BLOCKED.search(kind + " " + name):
                continue
            key = str(entry.get("itemKey") or (name + "|" + kind))
            if key in seen:
                continue
            seen.add(key)
            rarity = entry.get("rarity") or {}
            image_url = entry.get("image") or ""
            if image_url and not image_url.startswith("https://"):
                image_url = ""
            items.append({
                "id": key,
                "name": name,
                "category": kind,
                "quality": rarity.get("name") or "",
                "imageUrl": image_url,
                "sourceUrl": offer.get("sourceUrl") or "https://itemshop.gg/overwatch/",
            })

if not items:
    raise RuntimeError("No eligible non-weapon Overwatch hero cosmetics found in shop response")
OUT.parent.mkdir(parents=True, exist_ok=True)
OUT.write_text(json.dumps({
    "game": "overwatch-2",
    "source": "itemshop.gg public current-shop feed",
    "shopDate": data.get("shopDate"),
    "updatedAt": data.get("updatedAt") or datetime.now(timezone.utc).isoformat(),
    "items": items,
}, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
print(f"Saved {len(items)} eligible Overwatch hero cosmetics from current shop")
