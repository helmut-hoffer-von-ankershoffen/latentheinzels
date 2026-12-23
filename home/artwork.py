"""The pictures of the artwork page that are not in the repository yet, from the set's paintings, its cover and its films.

    uv run --with pillow python home/artwork.py ART COVER.jpg             ART: the set's assets/night/art, COVER: the square cover
    uv run --with pillow python home/artwork.py shots FILMS EIGHT.mp4 [N ...]   FILMS/NN/wide.mp4, EIGHT: the film of night 8; N: only these nights
    uv run --with pillow python home/artwork.py check                     counts only: four languages, every file there, enough of every night

The shots stand in home/artwork.json (stay-close-films): "at" is the second in the film, the sharpest picture within an eighth of a second is taken and
written as FILE-480, -960, -1920 in avif, webp and jpg. A film has changed: run it again for that night and look at every picture, a cut may have moved.

A night's poster is its upright wall with its own lettering on it, as on the night's page: assets/artwork/stay-close-08-{390,780}.webp. The names carry no
content, the page writes it behind them (?v=)."""
import json
import subprocess
import sys
from pathlib import Path

from PIL import Image, ImageFilter, ImageStat

ROOT = Path(__file__).resolve().parent.parent
OUT, LANGUAGES, LEAST = ROOT / "assets/artwork", ("en", "zh", "fr", "de"), 2
KINDS = {"avif": {"quality": 58, "speed": 5}, "webp": {"quality": 80, "method": 6}, "jpg": {"quality": 84, "optimize": True, "progressive": True, "subsampling": 0}}


def check():
    """Stops when a film has fewer than two shots, a shot no words in a language, a file is missing or a name stands twice."""
    nights = json.loads((ROOT / "home/artwork.json").read_text(encoding="utf-8"))["stay-close-films"]
    shots = [(night["n"], s) for night in nights for s in night["shots"]]
    bad = [f"night {n}: {sum(m == n for m, _ in shots)} shots" for n in range(1, 15) if sum(m == n for m, _ in shots) < LEAST]
    bad += [f'{s["id"]}: no {what} in {lang}' for _, s in shots for what in ("title", "alt") for lang in LANGUAGES if not s[what].get(lang)]
    bad += [f'{s["file"]}-{w}.{kind} is missing' for _, s in shots for w in (480, 960, 1920) for kind in KINDS if not (OUT / f'{s["file"]}-{w}.{kind}').exists()]
    bad += ["a name stands twice"] if len({s["id"] for _, s in shots}) < len(shots) else []
    if bad:
        raise SystemExit("\n".join(bad))
    print(len(shots), "shots,", min(sum(m == n for m, _ in shots) for n in range(1, 15)), "or more of every night, all files and words there")


def sharpest(film, at, near=0.125):
    """The sharpest picture of the film within `near` seconds of `at`."""
    start = max(0, at - near)
    raw = subprocess.run(["nice", "-n", "12", "ffmpeg", "-v", "error", "-ss", f"{start:.3f}", "-i", str(film), "-t", f"{2 * near:.3f}", "-an", "-vf", "scale=1920:1080:flags=lanczos",
                          "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], stdout=subprocess.PIPE, check=True).stdout
    size = 1920 * 1080 * 3
    pictures = [Image.frombytes("RGB", (1920, 1080), raw[i:i + size]) for i in range(0, len(raw) - size + 1, size)]
    if not pictures:
        raise SystemExit(f"{film} has no picture at {at}")
    return max(pictures, key=lambda p: ImageStat.Stat(p.convert("L").resize((960, 540), Image.BOX).filter(ImageFilter.FIND_EDGES)).var[0])


def shots(films, eight, only):
    for night in json.loads((ROOT / "home/artwork.json").read_text(encoding="utf-8"))["stay-close-films"]:
        n = night["n"]
        if only and n not in only:
            continue
        for s in night["shots"]:
            picture = sharpest(eight if n == 8 else films / f"{n:02}/wide.mp4", s["at"])
            for w in (1920, 960, 480):
                small = picture if w == 1920 else picture.resize((w, w * 9 // 16), Image.LANCZOS)
                for kind, how in KINDS.items():
                    small.save(OUT / f'{s["file"]}-{w}.{kind}', {"jpg": "JPEG"}.get(kind, kind.upper()), **how)
        print("night", n, len(night["shots"]), "shots", flush=True)
    check()


if sys.argv[1] in ("shots", "check"):
    if sys.argv[1] == "shots":
        shots(Path(sys.argv[2]), Path(sys.argv[3]), {int(n) for n in sys.argv[4:]})
    else:
        check()
    raise SystemExit
art, cover, out = Path(sys.argv[1]), Path(sys.argv[2]), OUT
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
