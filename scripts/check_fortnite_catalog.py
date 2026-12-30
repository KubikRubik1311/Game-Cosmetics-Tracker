import json
from pathlib import Path
from datetime import datetime, timezone
from urllib.parse import urlparse
from urllib.request import Request, urlopen
from urllib.error import URLError, HTTPError

ROOT = Path(__file__).resolve().parents[1]
DB = ROOT / "data" / "fortnite-cosmetics.json"
STATUS = ROOT / "data" / "fortnite-catalog-status.json"

def valid_https(value, field, item_id):
    if not value:
        return
    parsed = urlparse(value)
    if parsed.scheme != "https" or not parsed.netloc:
        raise ValueError(f"{item_id}: {field} must be an absolute HTTPS URL")

def check_url(value):
    request = Request(value, method="HEAD", headers={"User-Agent": "CosmeticTracker-LinkCheck/1.0"})
    try:
        with urlopen(request, timeout=10) as response:
            return f"reachable ({response.status})"
    except HTTPError as error:
        return f"check inconclusive (HTTP {error.code})"
    except (URLError, TimeoutError, ValueError) as error:
        return f"check inconclusive ({type(error).__name__})"

def main():
    data = json.loads(DB.read_text(encoding="utf-8"))
    if data.get("schemaVersion") != 1 or data.get("game") != "fortnite":
        raise ValueError("Unsupported database schema or game")
    items = data.get("items")
    if not isinstance(items, list):
        raise ValueError("'items' must be an array")

    seen, link_checks = set(), []
    max_links_per_run = 100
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
        for field in ("imageUrl", "videoUrl", "sourceUrl"):
            valid_https(item.get(field, ""), field, item_id)
        if (item.get("imageUrl") or item.get("videoUrl")) and not item.get("mediaRights"):
            raise ValueError(f"{item_id}: mediaRights is required when media is attached")
        if item.get("status", "verified") not in ("verified", "pending"):
            raise ValueError(f"{item_id}: status must be verified or pending")

        if item.get("status", "verified") == "verified":
            for field in ("sourceUrl", "imageUrl", "videoUrl"):
                value = item.get(field, "")
                if value and len(link_checks) < max_links_per_run:
                    link_checks.append({
                        "id": item_id, "field": field, "url": value,
                        "result": check_url(value)
                    })

    report = {
        "game": "fortnite",
        "checkedAt": datetime.now(timezone.utc).isoformat(),
        "databaseUpdatedAt": data.get("updatedAt"),
        "itemsTotal": len(items),
        "itemsVerified": sum(1 for item in items if item.get("status", "verified") == "verified"),
        "itemsPending": sum(1 for item in items if item.get("status") == "pending"),
        "linksChecked": len(link_checks),
        "linkCheckLimit": max_links_per_run,
        "linkChecks": link_checks,
        "result": "ok"
    }
    STATUS.write_text(json.dumps(report, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(json.dumps(report, ensure_ascii=False))

if __name__ == "__main__":
    main()
