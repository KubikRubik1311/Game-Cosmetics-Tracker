#!/usr/bin/env python3
"""Build a same-origin Fortnite cosmetics snapshot for the static site."""
import json
import urllib.request
from pathlib import Path

SOURCE = "https://raw.githubusercontent.com/Fortnite-Datamining/Fortnite-Datamining/main/data/cosmetics/br.json"
OUTPUT = Path("data/fortnite-cosmetics.json")
ALLOWED_TYPES = {
    "outfit", "backpack", "emote", "glider", "contrail", "loadingscreen",
    "music", "spray", "toy", "emoji", "banner", "shoe", "pet", "sidekick",
    "instrument", "car", "vehicle"
}
FIELDS = (
    "id", "name", "description", "images", "type", "rarity", "series",
    "set", "added", "introduction", "variants"
)

request = urllib.request.Request(
    SOURCE,
    headers={"User-Agent": "Cosmetic-Tracker/1.0", "Accept": "application/json"},
)
with urllib.request.urlopen(request, timeout=90) as response:
    payload = json.load(response)

items = payload.get("data") if isinstance(payload, dict) else None
if not isinstance(items, list) or not items:
    raise RuntimeError("Upstream cosmetics data is empty or has an unexpected format")

filtered = []
seen = set()
for item in items:
    if not isinstance(item, dict):
        continue
    item_id = item.get("id")
    item_type = item.get("type") or {}
    kind = item_type.get("value") if isinstance(item_type, dict) else str(item_type)
    if not item_id or item_id in seen or kind not in ALLOWED_TYPES:
        continue
    seen.add(item_id)
    filtered.append({key: item[key] for key in FIELDS if key in item})

OUTPUT.parent.mkdir(parents=True, exist_ok=True)
OUTPUT.write_text(
    json.dumps({"status": 200, "data": filtered}, ensure_ascii=False, separators=(",", ":")),
    encoding="utf-8",
)
print(f"Saved {len(filtered)} eligible cosmetics to {OUTPUT} ({OUTPUT.stat().st_size:,} bytes)")

# Save the live shop as a same-origin snapshot too. A shop outage must not
# prevent the cosmetics catalogue from refreshing.
SHOP_OUTPUT = Path("data/fortnite-shop.json")
SHOP_URL = "https://fortnite-api.com/v2/shop?language=en"
try:
    shop_request = urllib.request.Request(
        SHOP_URL,
        headers={"User-Agent": "Cosmetic-Tracker/1.0", "Accept": "application/json"},
    )
    with urllib.request.urlopen(shop_request, timeout=60) as response:
        shop_payload = json.load(response)
    if not isinstance(shop_payload, dict) or not isinstance(shop_payload.get("data"), dict):
        raise RuntimeError("Unexpected shop response format")
    SHOP_OUTPUT.write_text(
        json.dumps(shop_payload, ensure_ascii=False, separators=(",", ":")),
        encoding="utf-8",
    )
    print(f"Saved current shop snapshot to {SHOP_OUTPUT}")
except Exception as error:
    print(f"Shop snapshot not refreshed: {error}")

