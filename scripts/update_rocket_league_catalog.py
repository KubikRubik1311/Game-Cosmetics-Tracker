#!/usr/bin/env python3
"""Build a Rocket League cosmetic catalogue snapshot from OpenRLApi."""
import json
import urllib.request
from pathlib import Path
from datetime import datetime, timezone

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "data" / "rocket-league-cosmetics.json"
BASE = "https://api.velocityrl.tech"

def fetch(url):
    request = urllib.request.Request(url, headers={
        "User-Agent": "Cosmetic-Tracker/1.0",
        "Accept": "application/json",
    })
    with urllib.request.urlopen(request, timeout=90) as response:
        return json.load(response)

health = fetch(f"{BASE}/health")
if health.get("status") != "ok":
    raise RuntimeError("Rocket League data service is not healthy")

payload = fetch(f"{BASE}/v2/rl/products?all=true&l=RUS")
products = payload.get("products")
if not isinstance(products, list) or not products:
    raise RuntimeError("Rocket League products response is empty or unexpected")

items = []
for item in products:
    if not isinstance(item, dict):
        continue
    item_id = item.get("id")
    name = item.get("name")
    category = item.get("category") or "Other"
    if item_id is None or not name:
        continue
    thumb = item.get("thumbnail_url") or ""
    if thumb.startswith("/"):
        thumb = BASE + thumb
    elif thumb and not thumb.startswith("https://"):
        thumb = ""
    items.append({
        "id": str(item_id),
        "name": name,
        "category": category,
        "quality": item.get("quality") or "",
        "imageUrl": thumb,
        "internalName": item.get("internal_name") or "",
    })

if not items:
    raise RuntimeError("No Rocket League catalogue items passed validation")

OUT.parent.mkdir(parents=True, exist_ok=True)
OUT.write_text(json.dumps({
    "game": "rocket-league",
    "source": "OpenRLApi community service",
    "sourceVersion": health.get("version"),
    "updatedAt": datetime.now(timezone.utc).isoformat(),
    "items": items,
}, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
print(f"Saved {len(items)} Rocket League cosmetic entries")
