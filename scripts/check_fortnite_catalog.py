import json
from pathlib import Path
from datetime import datetime, timezone
from urllib.parse import urlparse

ROOT = Path(__file__).resolve().parents[1]
DB = ROOT / "data" / "fortnite-cosmetics.json"
STATUS = ROOT / "data" / "fortnite-catalog-status.json"


def is_https_url(value):
    if not isinstance(value, str) or not value:
        return False
    parsed = urlparse(value)
    return parsed.scheme == "https" and bool(parsed.netloc)


def main():
    data = json.loads(DB.read_text(encoding="utf-8"))
    if not isinstance(data, dict) or data.get("status") != 200:
        raise ValueError("Fortnite API snapshot must contain status=200")

    items = data.get("data")
    if not isinstance(items, list):
        raise ValueError("Fortnite API snapshot field 'data' must be an array")

    seen = set()
    invalid_images = 0
    missing_names = 0
    for item in items:
        if not isinstance(item, dict):
            raise ValueError("Every catalogue item must be an object")

        item_id = str(item.get("id", "")).strip()
        if not item_id or item_id in seen:
            raise ValueError(f"Missing or duplicate item id: {item_id!r}")
        seen.add(item_id)

        if not str(item.get("name", "")).strip():
            missing_names += 1

        item_type = item.get("type")
        if not isinstance(item_type, dict) or not (
            item_type.get("value") or item_type.get("displayValue")
        ):
            raise ValueError(f"{item_id}: missing valid type")

        images = item.get("images") or {}
        if not isinstance(images, dict):
            raise ValueError(f"{item_id}: images must be an object")
        for field in ("icon", "featured", "smallIcon"):
            value = images.get(field)
            if value and not is_https_url(value):
                invalid_images += 1

    report = {
        "game": "fortnite",
        "checkedAt": datetime.now(timezone.utc).isoformat(),
        "databaseUpdatedAt": data.get("updated"),
        "itemsTotal": len(items),
        "itemsWithNames": len(items) - missing_names,
        "itemsMissingNames": missing_names,
        "itemsWithInvalidImageUrls": invalid_images,
        "result": "ok" if items and not missing_names and not invalid_images else "warning",
        "source": "fortnite-api.com",
        "note": "Structural validation of the locally saved API snapshot; it does not certify that every cosmetic is present or every image is reachable."
    }
    STATUS.write_text(
        json.dumps(report, ensure_ascii=False, indent=2) + "\\n",
        encoding="utf-8",
    )
    print(json.dumps(report, ensure_ascii=False))


if __name__ == "__main__":
    main()
