"""The pictures of the artwork page that are not in the repository yet, from the set's paintings and its cover.

    uv run --with pillow python home/artwork.py ART COVER.jpg     ART: the set's assets/night/art, COVER: the square cover

A night's poster is its upright wall with its own lettering on it, as on the night's page: assets/artwork/stay-close-08-{390,780}.webp. The names carry no
content, the page writes it behind them (?v=)."""
import sys
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
art, cover, out = Path(sys.argv[1]), Path(sys.argv[2]), ROOT / "assets/artwork"
for n in range(1, 15):
    wall, word = Image.open(art / f"{n:02}-p.webp").convert("RGB"), Image.open(art / f"{n:02}-tp.webp").convert("RGBA")
    wall = wall.crop((0, 0, 780, min(1000, wall.height)))
    if n == 14:  # dark on dark boards and over the pink: light, and a little smaller
        word = Image.merge("RGBA", (*Image.new("RGB", word.size, "#f3efe6").split(), word.getchannel("A")))
    k = min(676 / word.width, (218 if n == 14 else 300) / word.height)
    word = word.resize((round(word.width * k), round(word.height * k)), Image.LANCZOS)
    wall.paste(word, ((780 - word.width) // 2, wall.height - word.height - 52), word)
    for w in (780, 390):
        wall.resize((w, wall.height * w // 780), Image.LANCZOS).save(out / f"stay-close-{n:02}-{w}.webp", "WEBP", quality=80 if w == 780 else 66, method=6)
square = Image.open(cover).convert("RGB")
for w in (1568, 720):
    square.resize((w, w), Image.LANCZOS).save(out / f"stay-close-cover-{w}.webp", "WEBP", quality=82 if w > 1000 else 70, method=6)
