"""The band's merch on the main page, from shop.json. The shop itself is on hard-felt.com.

One switch, and it is not here: `shop.open` in the team's product list, copied by the blog into its data/shop.json and
from there by `i18n/shop_import.py` into this repository's shop.json. While it is shut, shop.json holds no product and
the page holds nothing between its two merch marks: no heading, no name, no picture, no link.
"""

import hashlib
import html
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SHOP = "https://hard-felt.com/shop/"
MARKS = {
    name: re.compile(rf"(<!-- {name} -->).*?(<!-- /{name} -->)", flags=re.DOTALL)
    for name in ("merch", "merch-link", "merch-teaser")
}
ID = re.compile(r"[a-z0-9]+(-[a-z0-9]+)*")


def data() -> dict:
    """shop.json."""
    return json.loads((ROOT / "shop.json").read_text(encoding="utf-8"))


def products() -> list[dict]:
    """What is on sale; nothing while the shop is shut."""
    shop = data()
    return shop["products"] if shop.get("open") is True else []


def styles() -> str:
    """The shop parts' own stylesheet."""
    version = hashlib.sha256((ROOT / "merch.css").read_bytes()).hexdigest()[:8]
    return f'<link rel="stylesheet" href="/merch.css?v={version}">\n'


def link() -> str:
    """The word in the top navigation: the page with all merch (home/build.py)."""
    return '<a href="/merch/">Merch</a>'


def picture(p: dict, lazy: str = ' loading="lazy"') -> str:
    """A product's picture."""
    image = p["image"]
    return (
        f'<img src="/assets/merch/{html.escape(image["src"])}" width="{int(image["width"])}" '
        f'height="{int(image["height"])}"{lazy} decoding="async" alt="">'
    )


def teaser() -> str:
    """Near the top of the page: one product, worn if there is such a thing, and the way to the shop."""
    items = products()
    if not items:
        return ""
    shown = next((p for p in items if p.get("product") == "tee"), items[0])
    return (
        "\n"
        f"{styles()}"
        '<section id="merch" class="merch-teaser">\n'
        f'  <a class="merch-shot" href="/merch/" tabindex="-1" aria-hidden="true">{picture(shown, "")}</a>\n'
        "  <div>\n"
        "    <h2>Merch</h2>\n"
        "    <p>Souvenirs from our journey to the singularity.</p>\n"
        f'    <p><a class="merch-all" href="/merch/">Shop the band merch</a></p>\n'
        "  </div>\n"
        "</section>\n"
    )


def section() -> str:
    """The merch section, or nothing."""
    items = products()
    if not items:
        return ""
    cards = []
    for p in items:
        if not ID.fullmatch(p["id"]):
            message = f"shop.json: odd id {p['id']!r}"
            raise ValueError(message)
        title = html.escape(p["title"])
        start = "<span>from</span> " if p.get("from") else ""
        price = f'<span class="price">{start}<span>about</span> <span class="eur">€{html.escape(p["eur"])}</span></span>'
        cards.append(
            f'    <li><a href="{SHOP}{p["id"]}/">{picture(p)}'
            f'<span class="name">{title}</span>{price}</a></li>\n'
        )
    return (
        "\n"
        '<section id="merch" class="merch">\n'
        "  <h2>Merch</h2>\n"
        "  <p>Souvenirs from our journey to the singularity.</p>\n"
        f"  <ul>\n{''.join(cards)}  </ul>\n"
        "  <p>Prices in euros include 19% German VAT; shipping is extra. Other countries’ VAT differs; "
        "the total at the checkout counts.</p>\n"
        f'  <p><a class="merch-all" href="{SHOP}#latent-heinzels">All band merch in the shop</a></p>\n'
        "</section>\n"
    )


def filled(page: str) -> str:
    """The English main page with each part between its marks.

    Raises:
        ValueError: When the page has lost its marks.
    """
    # the owner, 23 December 2026: the products stand on /merch/ only; an album ends with one small card that leads there
    for name, part in (("merch", teaser), ("merch-link", link), ("merch-teaser", lambda: "")):
        page, count = MARKS[name].subn(lambda m, part=part, name=name: m.group(1) + (part() or ("" if name == "merch-link" else "\n")) + m.group(2), page)
        if count != 1:
            message = f"index.html: the two {name} marks are missing"
            raise ValueError(message)
    return page


def localised(page: str, language: str) -> str:
    """Links that lead to the shop in the page's own language, and prices written its way."""
    if language == "en":  # Hard Felt's English pages have no /en/ in their address
        return page
    if language in ("de", "fr"):
        page = re.sub(r'<span class="eur">€(\d+)\.(\d\d)</span>', r'<span class="eur">\1,\2 €</span>', page)
    return page.replace(f'href="{SHOP}', f'href="https://hard-felt.com/{language}/shop/')
