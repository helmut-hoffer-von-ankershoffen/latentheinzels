"""Every address of the site, from one table (home/albums.json, "addresses"): the pages, the language links, the sitemap, the structured data and the
forwarding of old addresses all ask here. The set writes its own pages and the short addresses that send on to them (/8/, /play/8/, /stay-close/ ...)
from night/addresses.json; home/build.py stops when the two tables differ."""
import json
import os
from pathlib import Path

TABLE = json.loads((Path(__file__).resolve().parent / "albums.json").read_text(encoding="utf-8"))
SITE = os.environ.get("NIGHT_SITE", "https://latent-heinzels.com")  # a preview has its own address
CITIES = ("berlin", "paris", "san-francisco", "shenzhen")


def path(key, **k):
    """The address without language and without the first stroke: path("night", n=8). A #part stays with it: path("band#about")."""
    key, sharp, part = key.partition("#")
    return TABLE["addresses"][key].format(**k) + sharp + part


def at(lang, key, **k):
    """The address a link carries: at("de", "band") is /de/band/."""
    return ("/" if lang in ("", "en") else f"/{lang}/") + path(key, **k)


def old():
    """Addresses that only forward, as {old: new}, without language."""
    return {a: path(b) for a, b in TABLE["old"].items()}
