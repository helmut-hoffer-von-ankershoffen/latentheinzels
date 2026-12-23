"""The front page's and the band page's pictures, cut from what the band already has. The nights' pictures come from home/films.sh.

    uv run --with pillow python home/pictures.py FILM.mp4     FILM: the Extended Version, for the picture its film begins with (home/albums.json, "from")
"""
import io
import json
import subprocess
import sys
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "assets/home"


def save(im, name, q):
    im.convert("RGB").save(OUT / name, "WEBP", quality=q, method=6)
    print(name, im.size, (OUT / name).stat().st_size // 1024, "KB")


snow = next(a for a in json.loads((ROOT / "home/albums.json").read_text(encoding="utf-8"))["albums"] if a["id"] == "electric-snow")
png = subprocess.run(["ffmpeg", "-v", "error", "-ss", str(snow["play"]["from"]), "-i", sys.argv[1], "-frames:v", "1", "-f", "image2pipe", "-c:v", "png", "-"], capture_output=True, check=True).stdout
frame = Image.open(io.BytesIO(png))
save(frame, "extended-d.webp", 64)
save(frame.resize((800, 450), Image.LANCZOS), "extended-p.webp", 56)
for city in ("berlin", "paris", "san-francisco", "shenzhen"):
    save(Image.open(ROOT / f"assets/{city}.jpg").resize((640, 357), Image.LANCZOS), f"city-{city}.webp", 58)
band = Image.open(ROOT / "assets/band.jpg")
save(band.crop((60, 120, 1508, 1568)).resize((900, 900), Image.LANCZOS), "band-p.webp", 60)
save(band.crop((60, 120, 1508, 1568)), "band-d.webp", 62)
# the same photograph once more, one of the four at a time, 4 to 5
for name, x, y, w in (("helmi", 493, 140, 560), ("epoch", 105, 415, 560), ("backprop", 940, 465, 560), ("bit", 520, 910, 520)):
    save(band.crop((x, y, x + w, y + w * 5 // 4)), f"{name}.webp", 72)
