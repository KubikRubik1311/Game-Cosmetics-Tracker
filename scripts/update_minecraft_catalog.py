#!/usr/bin/env python3
"""Snapshot public Minecraft community skins from Mosaicary."""
import json
import re
import time
import urllib.error
import urllib.request
from datetime import datetime, timezone
from email.utils import parsedate_to_datetime
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "data" / "minecraft-cosmetics.json"
BASE = "https://mosaicary.com/api/skins"
HEADERS = {
    "User-Agent": "CosmeticTracker/1.0 (+https://github.com/KubikRubik1311/Game-Cosmetics-Tracker)",
    "Accept": "application/json",
}


def retry_delay(error, attempt):
    value = error.headers.get("Retry-After", "")
    try:
        return max(5, min(int(value), 900))
    except (TypeError, ValueError):
        try:
            when = parsedate_to_datetime(value)
            return max(5, min(int((when - datetime.now(when.tzinfo)).total_seconds()), 900))
        except (TypeError, ValueError, OverflowError):
            return min(30 * (2 ** attempt), 300)


def fetch(url):
    request = urllib.request.Request(url, headers=HEADERS)
    for attempt in range(6):
        try:
            with urllib.request.urlopen(request, timeout=60) as response:
                return json.load(response)
        except urllib.error.HTTPError as error:
            if error.code != 429 or attempt == 5:
                raise
            delay = retry_delay(error, attempt)
            print(f"Mosaicary rate limit (429); waiting {delay}s before retry")
            time.sleep(delay)


items = []
next_url = BASE + "?per=100&sort=popular"
payload = None
# Keep the snapshot bounded to one page; the public API has per-address limits.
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
        searchable = str(skin.get("name", "")) + " " + " ".join(map(str, tags))
        if re.search(r"(weapon|gun|rifle|soldier|military|army|camouflage|combat)", searchable, re.I):
            continue
        picture = skin.get("picture") or skin.get("render") or ""
        if not picture.startswith("https://mosaicary.com/"):
            continue
        author = skin.get("author") or skin.get("by") or ""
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
    "totalAvailable": payload.get("total") if payload else None,
    "items": unique,
}, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
print(f"Saved {len(unique)} Minecraft community skins")
