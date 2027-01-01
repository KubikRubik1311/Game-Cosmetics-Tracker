#!/usr/bin/env python3
"""Snapshot non-weapon character cosmetics from the public Apex shop feed."""
import json
import re
import urllib.request
from pathlib import Path
from datetime import datetime, timezone

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "data" / "apex-legends-cosmetics.json"
URL = "https://itemshop.gg/api/v1/shop/apex-legends"

def fetch():
    request = urllib.request.Request(URL, headers={
        "User-Agent": "CosmeticTracker/1.0 (+https://github.com/KubikRubik1311/Game-Cosmetics-Tracker)",
        "Accept": "application/json",
    })
    with urllib.request.urlopen(request, timeout=60) as response:
        return json.load(response)

payload = fetch()
data = payload.get("data", {})
sections = data.get("sections", [])
items = []
allowed = re.compile(r"(skin|banner|emote|quip|pose)", re.I)
blocked = re.compile(r"(weapon|gun|rifle|pistol|shotgun|sniper|melee|heirloom)", re.I)
for section in sections:
    for item in section.get("items", []):
        if not isinstance(item, dict):
            continue
        name = item.get("name") or ""
        kind = item.get("type") or ""
        if not name or not allowed.search(kind) or blocked.search(kind + " " + name):
            continue
        images = item.get("images") or {}
        image_url = images.get("card") or images.get("render") or ""
        if image_url and not image_url.startswith("https://"):
            image_url = ""
        price = item.get("price") or {}
        rarity = item.get("rarity") or {}
        items.append({
            "id": str(item.get("itemKey") or item.get("id") or name),
            "name": name,
            "category": kind,
            "quality": rarity.get("name") or "",
            "imageUrl": image_url,
            "price": price.get("amount"),
            "currency": price.get("currency") or "",
            "sourceUrl": item.get("sourceUrl") or "https://itemshop.gg/apex-legends/",
        })

if not items:
    raise RuntimeError("No eligible non-weapon Apex character cosmetics found in shop response")
OUT.parent.mkdir(parents=True, exist_ok=True)
OUT.write_text(json.dumps({
    "game": "apex-legends",
    "source": "itemshop.gg public current-shop feed",
    "shopDate": data.get("shopDate"),
    "updatedAt": data.get("updatedAt") or datetime.now(timezone.utc).isoformat(),
    "items": items,
}, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
print(f"Saved {len(items)} eligible Apex character cosmetics from current shop")
