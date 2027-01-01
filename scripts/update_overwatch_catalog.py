#!/usr/bin/env python3
"""Refresh the Overwatch 2 hero-skin-only snapshot from OverHub."""
import json
import time
from urllib.error import HTTPError
from datetime import datetime, timezone
from pathlib import Path
from urllib.parse import urlencode
from urllib.request import Request, urlopen

API = "https://overhub.gg/v1/cosmetics"
PAGE_SIZE = 100
OUTPUT = Path("data/overwatch-hero-skins.json")
HEADERS = {
    "Accept": "application/json",
    "User-Agent": "CosmeticTracker-OverwatchSkins/1.0 (community catalogue snapshot)",
}


def fetch_page(page: int) -> dict:
    query = urlencode({"type": "Skin", "page": page, "pageSize": PAGE_SIZE})
    request = Request(f"{API}?{query}", headers=HEADERS)
    for attempt in range(6):
        try:
            with urlopen(request, timeout=30) as response:
                if response.status != 200:
                    raise RuntimeError(f"OverHub returned HTTP {response.status}")
                payload = json.loads(response.read().decode("utf-8"))
            if not isinstance(payload.get("items"), list):
                raise RuntimeError("Unexpected OverHub response: items array is missing")
            return payload
        except HTTPError as error:
            if error.code != 429 or attempt == 5:
                raise
            retry_after = error.headers.get("Retry-After")
            try:
                delay = min(90, max(5, int(retry_after))) if retry_after else min(90, 8 * (attempt + 1))
            except ValueError:
                delay = min(90, 8 * (attempt + 1))
            print(f"OverHub rate limit reached; retrying page {page} in {delay}s")
            time.sleep(delay)
    raise RuntimeError(f"Could not fetch OverHub page {page}")


def main() -> None:
    first = fetch_page(1)
    total_pages = max(1, int(first.get("totalPages") or 1))
    if total_pages > 250:
        raise RuntimeError(f"Refusing unexpected page count: {total_pages}")

    raw_items = list(first["items"])
    for page in range(2, total_pages + 1):
        time.sleep(1.2)
        raw_items.extend(fetch_page(page)["items"])

    items = []
    seen = set()
    for raw in raw_items:
        # The request is explicitly restricted to hero skins. Reject any
        # response row that explicitly identifies itself as another type.
        item_type = str(raw.get("type") or "Skin").strip().lower()
        if item_type != "skin":
            continue
        name = str(raw.get("name") or "").strip()
        if not name:
            continue
        hero_name = str(raw.get("hero") or "").strip()
        key = (name.casefold(), hero_name.casefold())
        if key in seen:
            continue
        seen.add(key)
        shop = raw.get("shopStatus") or {}
        image = str(raw.get("imageUrl") or "").strip()
        items.append({
            "name": name,
            "hero": hero_name,
            "rarity": str(raw.get("rarity") or "").strip(),
            "imageUrl": image,
            "shopStatus": {
                "price": shop.get("price"),
                "enabled": shop.get("enabled") is True,
            },
        })

    if not items:
        raise RuntimeError("OverHub returned no hero skins; keeping the previous snapshot")

    OUTPUT.parent.mkdir(parents=True, exist_ok=True)
    snapshot = {
        "source": "OverHub community cosmetics API (type=Skin)",
        "updatedAt": datetime.now(timezone.utc).isoformat(),
        "total": len(items),
        "items": items,
    }
    temporary = OUTPUT.with_suffix(".json.tmp")
    temporary.write_text(json.dumps(snapshot, ensure_ascii=False, separators=(",", ":")) + "\n", encoding="utf-8")
    temporary.replace(OUTPUT)
    print(f"Saved {len(items)} hero skins to {OUTPUT}")


if __name__ == "__main__":
    main()
