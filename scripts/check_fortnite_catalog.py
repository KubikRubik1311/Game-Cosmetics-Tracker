import json
from pathlib import Path
from datetime import datetime, timezone
from urllib.parse import urlparse

ROOT = Path(__file__).resolve().parents[1]
DB = ROOT / "data" / "fortnite-cosmetics.json"
STATUS = ROOT / "data" / "fortnite-catalog-status.json"

def valid_https(value, field, item_id):
    if not value:
        return
    parsed = urlparse(value)
    if parsed.scheme != "https" or not parsed.netloc:
        raise ValueError(f"{item_id}: {field} must be an absolute HTTPS URL")

def main():
    data = json.loads(DB.read_text(encoding="utf-8"))
    if data.get("schemaVersion") != 1 or data.get("game") != "fortnite":
        raise ValueError("Unsupported database schema or game")
    items = data.get("items")
    if not isinstance(items, list):
        raise ValueError("'items' must be an array")

    seen = set()
    for item in items:
        if not isinstance(item, dict):
            raise ValueError("Every item must be an object")
        item_id = str(item.get("id", "")).strip()
        if not item_id or item_id in seen:
            raise ValueError(f"Missing or duplicate item id: {item_id!r}")
        seen.add(item_id)
        for field in ("name", "type", "rarity", "sourceUrl", "verifiedAt"):
            if not str(item.get(field, "")).strip():
                raise ValueError(f"{item_id}: missing required field {field}")
        valid_https(item.get("imageUrl", ""), "imageUrl", item_id)
        valid_https(item.get("videoUrl", ""), "videoUrl", item_id)
        valid_https(item.get("sourceUrl", ""), "sourceUrl", item_id)
        if item.get("status", "verified") not in ("verified", "pending"):
            raise ValueError(f"{item_id}: status must be verified or pending")

    report = {
        "game": "fortnite",
        "checkedAt": datetime.now(timezone.utc).isoformat(),
        "databaseUpdatedAt": data.get("updatedAt"),
        "itemsTotal": len(items),
        "itemsVerified": sum(1 for item in items if item.get("status", "verified") == "verified"),
        "itemsPending": sum(1 for item in items if item.get("status") == "pending"),
        "result": "ok"
    }
    STATUS.write_text(json.dumps(report, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(json.dumps(report, ensure_ascii=False))

if __name__ == "__main__":
    main()
