"""Copy the band's merch out of the blog's shop: shop.json and assets/merch/.

    python3 -I i18n/shop_import.py <checkout of heinzel-hard-felt>

The blog's data/shop.json already holds only what may be public. While that shop is shut, or has nothing of the band,
this empties the band's. Then `python3 -I i18n/build.py`, check, gate and push.
"""

import hashlib
import json
import shutil
import sys
from decimal import ROUND_HALF_UP, Decimal
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent


def euros(shop: dict, usd: float) -> str:
    """The price in Germany with VAT, worked out as the blog's shop and the checkout do."""
    cent = Decimal("0.01")
    net = (Decimal(str(usd)) / Decimal(str(shop["usd_per_eur"]))).quantize(cent, rounding=ROUND_HALF_UP)
    return str((net * (100 + Decimal(str(shop["countries"]["DE"]))) / 100).quantize(cent, rounding=ROUND_HALF_UP))


def main(source: Path) -> int:
    """Read the blog's copy and write the band's."""
    shop = json.loads((source / "data" / "shop.json").read_text(encoding="utf-8"))
    mine = [p for p in shop.get("products", []) if p.get("product_line") == "latent-heinzels"]
    media = ROOT / "assets" / "merch"
    shutil.rmtree(media, ignore_errors=True)
    out = []
    for p in mine if shop.get("open") is True else []:
        picture = source / "data" / "shop-media" / Path(p["image"]["src"]).name
        content = picture.read_bytes()
        name = f"{p['id']}-{hashlib.sha256(content).hexdigest()[:8]}.jpg"
        media.mkdir(parents=True, exist_ok=True)
        (media / name).write_bytes(content)
        title = p.get("title") or p.get("line")
        out.append({
            "id": p["id"], "product": p["product"], "title": title, "image": p["image"] | {"src": name},
            "eur": euros(shop, min(v["price"] for v in p["variants"])),
            "from": len({v["price"] for v in p["variants"]}) > 1,
        })
    data = {"version": 1, "open": bool(out), "products": out}
    (ROOT / "shop.json").write_text(json.dumps(data, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    sys.stdout.write(f"merch {'open' if out else 'shut'}: {len(out)} products\n")
    return 0


if __name__ == "__main__":
    sys.exit(main(Path(sys.argv[1]).resolve()))
