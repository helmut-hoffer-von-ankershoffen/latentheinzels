"""The lines of the closing credits as they scroll (roll.json, roll.js): the songs, the authors and the counted numbers are put in here."""
import json
from pathlib import Path

HERE = Path(__file__).resolve().parent


def counted(folder: Path) -> dict:
    """What press/numbers-src has counted in the logs (count.py, tokens.py, models.py, frames.json)."""
    read = lambda f: json.loads((folder / f).read_text(encoding="utf-8"))  # noqa: E731
    n, tokens, models, frames, check = read("numbers.json"), read("tokens.json"), read("models.json"), read("frames.json"), read("check.json")
    songs = n["songs"] - n["songs_per_track"].get("experiment", 0)  # as on the making-of: what was tried before there was a set does not count
    by = {m.split("-")[1]: k for m, _, k in models["models"]}
    many = lambda x: f"{x:,}"  # noqa: E731
    return {"questions": many(n["his_questions"]), "rules": many(n["laws"]), "songs": many(songs), "thrown": many(songs - n["songs_kept"]), "claims": many(n["claims_checked"]), "again": many(check["claims"]), "lines": many(check["mended"]),
            "fast": many(n["slow_down"]), "pictures": many(n["pictures"]), "frames": many(frames["frames"]), "programs": str(n["films"]), "tokens": tokens["total"], **{k: many(by.get(k, 0)) for k in ("opus", "sonnet", "haiku")}}


def items(lang: str, tracks: list, authors: list, numbers: dict) -> list:
    """tracks: (title, place) of the fourteen; authors: (name, what he does) of the fifteen."""
    out = []
    total = numbers["tokens"]
    numbers = {k: v.replace(",", {"de": ".", "fr": "\u202f"}.get(lang, ",")) if isinstance(v, str) else v for k, v in numbers.items()} | {
        "tokens": {"en": f"{total / 1e9:.1f} billion", "de": f"{total / 1e9:.1f} Milliarden".replace(".", ","), "fr": f"{total / 1e9:.1f} milliards".replace(".", ","), "zh": f"{total / 1e8:.0f}亿"}[lang]}
    for item in json.loads((HERE / "roll.json").read_text(encoding="utf-8"))[lang]:
        item = {k: v.format(**numbers) if isinstance(v, str) and "{" in v else v for k, v in item.items()}
        if item["k"] == "night":
            title, place = tracks[item["n"] - 1]
            item |= {"a": place, "b": title}
        if item["k"] == "songs":
            out += [{"k": "cast", "a": title, "b": place, "song": 1} for title, place in tracks]
        elif item["k"] == "authors":
            out.append({"k": "columns", "t": [name for name, _ in authors]})
        else:
            out.append(item)
    curly = lambda v: v.replace("'", "’") if isinstance(v, str) else [curly(x) for x in v] if isinstance(v, list) else v  # noqa: E731  as everywhere on the page
    return [{k: curly(v) for k, v in item.items()} for item in out]
