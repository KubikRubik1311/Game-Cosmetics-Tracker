#!/usr/bin/env python3
"""Refresh the compact historical Fortnite shop-price index.

Source: Fortnite-Datamining public registry.
Only last observed shop prices are stored. Bundle prices remain marked as bundle prices.
"""
import json
import urllib.request
from pathlib import Path

SOURCE = "https://raw.githubusercontent.com/Fortnite-Datamining/Fortnite-Datamining/main/data/items/registry.json"
OUTPUT = Path("data/fortnite-price-history.json")
BLOCKED_TYPES = {"pickaxe", "wrap"}


def main():
    request = urllib.request.Request(
        SOURCE,
        headers={"User-Agent": "Cosmetic-Tracker-price-index/1.0"},
    )
    with urllib.request.urlopen(request, timeout=60) as response:
        registry = json.load(response)

    items = {}
    for cosmetic_id, item in registry.items():
        item_type = str(item.get("type") or "").strip().lower()
        if item_type in BLOCKED_TYPES:
            continue

        appearances = item.get("shop_appearances") or []
        priced = [
            appearance for appearance in appearances
            if appearance.get("date") and isinstance(appearance.get("price"), (int, float))
        ]
        if not priced:
            continue

        latest = max(priced, key=lambda appearance: appearance["date"])
        items[cosmetic_id] = {
            "date": latest["date"],
            "price": latest["price"],
            "regularPrice": latest.get("regular_price"),
            "bundle": bool(latest.get("bundle")),
        }

    payload = {
        "schemaVersion": 1,
        "source": "Fortnite-Datamining",
        "sourceUrl": "https://github.com/Fortnite-Datamining/Fortnite-Datamining",
        "note": (
            "Last recorded shop appearance and price only; bundle prices are bundle prices, "
            "not individual cosmetic prices. History is incomplete and is not a full lifetime record."
        ),
        "items": items,
    }
    OUTPUT.parent.mkdir(parents=True, exist_ok=True)
    OUTPUT.write_text(
        json.dumps(payload, ensure_ascii=False, separators=(",", ":")) + "\\n",
        encoding="utf-8",
    )
    print(f"Saved {len(items)} historical price records to {OUTPUT}")


if __name__ == "__main__":
    main()
