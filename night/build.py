"""The night: "Stay Close Until We See the Light" as one long page, in four languages.

    python3 -I night/build.py import BOOKLET CONTENT  texts of the booklet, the essays and the links -> night/night.json
    python3 -I night/build.py site OUT AUDIO          the page at each of its addresses (night/addresses.json), and the short ones that forward (/8/, /stay-close/8/, /play/8/, /stay-close/)
    python3 -I night/build.py club N OUT TRACK.mp3    one place alone, for the club's own eyes: no way to any other page, no player of the set

Cover, 2027, all tracks with the globe, fourteen places, how it was made, the Fire Goat: one below the other. Every address is that same page, opened at
its own part, with its own title, sentence and picture for a messenger. Texts live in night.json (imported), ui.json (the interface, four languages) and
names.json. Without a script everything is there to scroll through, and the set still plays.
"""

import copy
import datetime
import hashlib
import html
import itertools
import json
import os
import re
import shutil
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
import charts  # noqa: E402  (python3 -I does not look beside the file)
ROOT = HERE.parent
sys.path.insert(0, str(HERE))  # python -I leaves it out
import about  # noqa: E402  the page /about/ of the calm site
import roll  # noqa: E402  the closing credits
RELEASED = "2026-12-23"  # as in home/albums.json
SITE = os.environ.get("NIGHT_SITE", "https://latent-heinzels.com")  # a test page has its own address
ADDRESSES = json.loads((HERE / "addresses.json").read_text(encoding="utf-8"))
INNER = re.compile(r"(/(?:(?:de|fr|zh)/)?)(stay-close|explore|list|play|2027|bets|about|press|midnight|\d\d?)/((?:(?:\d\d?|" + "|".join(about.PARTS) + r")/)?)(?=[?#]|$)")  # a page, never a file: /about/about.css stays


def real(path: str) -> str:
    """The address a visitor sees, for a page by its key: /de/play/8/?t=5#x is /de/stay-close-until-we-see-the-light/movie/8/?t=5#x (addresses.json)."""
    if not (m := INNER.match(path)):
        return path
    key = "2027" if m[2] == "0" else m[2]  # the essays call the opening one number 0
    return m[1] + ADDRESSES["set"] + ADDRESSES["pages"].get(key, f"{key}/") + m[3] + path[m.end():]


# An iPhone draws these signs as small blue pictures unless the sign for "as text" follows them.
AS_TEXT = re.compile("[\u2194-\u2199\u21a9\u21aa\u25b6\u25c0\u2600\u2601\u260e\u2611\u2660\u2663\u2665\u2666\u267b\u26a0\u2702\u2708\u2709\u270f\u2712\u2714\u2716\u2764\u27a1\u2b05-\u2b07\u203c\u2049\u2139](?![\ufe0e\ufe0f])")


def placed(page: str) -> str:
    """The very last step: every link, canonical address and language link gets its real address. The band's own site is this site, under any host."""
    page = re.sub(r'(<a\b[^>]*href=")https://latent-heinzels\.com(?=/)', r"\1", page)
    page = re.sub(r" (?=(?:<[^<>]+>)?[\u2192\u2197])", "\u00a0", page)  # the arrow behind a link never stands alone on the next line
    page = AS_TEXT.sub("\\g<0>\ufe0e", page)
    return re.sub(rf'(\b(?:href|content|data-to)="(?:{re.escape(SITE)})?)(/[^"]*)', lambda m: m[1] + real(m[2]), page)


def forward(path: str) -> str:
    """The short address of a page only sends on, and takes the seconds (?t=) and the #part with it (forward.js)."""
    to, mark = real(path), hashlib.sha256((ROOT / "forward.js").read_bytes()).hexdigest()[:8]
    lang = next((x for x in ("de", "fr", "zh") if path.startswith(f"/{x}/")), "en")
    return (f'<!doctype html>\n<html lang="{"zh-Hans" if lang == "zh" else lang}" data-to="{to}">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n'
            "<meta http-equiv=\"Content-Security-Policy\" content=\"default-src 'none'; script-src 'self'; base-uri 'none'; form-action 'none'\">\n"
            f'<title>Latent Heinzels</title>\n<link rel="canonical" href="{SITE}{to}">\n<script src="/forward.js?v={mark}"></script>\n'
            f'<noscript><meta http-equiv="refresh" content="0; url={to}"></noscript>\n</head>\n<body><p><a href="{to}">Latent Heinzels</a></p></body>\n</html>\n')


def known() -> None:
    """nav.js changes between these pages without a reload, so it has to know their addresses."""
    pages = re.compile(re.search(r"const PAGES = /(.*?)/;", (ROOT / "nav.js").read_text(encoding="utf-8"))[1].replace(r"\/", "/"))
    for key in ("stay-close", "explore", "list", "play", "2027", "about", *(f"about/{x}" for x in about.PARTS), *map(str, range(1, 15)), *(f"play/{n}" for n in range(1, 15))):
        if not pages.match(real(f"/de/{key}/")):
            raise SystemExit(f"nav.js, PAGES does not know {real(f'/{key}/')} (night/addresses.json)")

TITLE = "Stay Close Until We See the Light"
ORDER = ("en", "zh", "fr", "de")  # as on Hard Felt and on the band's own pages
# A language is offered when its texts are translated ("complete" in ui.json). NIGHT_DRAFTS=1, for a test page, shows the others too; each says in its
# first line that only the buttons speak it yet.
LANGS = tuple(o for o in ORDER if json.loads((HERE / "ui.json").read_text(encoding="utf-8"))[o]["complete"] or os.environ.get("NIGHT_DRAFTS"))
SIMPLE = bool(os.environ.get("NIGHT_SIMPLE"))  # the calm page instead of the long one: class Simple
FACES = json.loads(os.environ.get("NIGHT_FACES", "{}"))  # file -> "?v=..", for pictures that may change under the same name
HARD_FELT = "https://hard-felt.com"
LETTER = "https://hardfelt.substack.com/subscribe"  # the newsletter's own sign-up page, as on hard-felt.com: no field of ours, no address passes through us
PLAYLIST = "PLV9WdsgnT6DQ"  # the fourteen films on YouTube, one after another
CSP = ("default-src 'none'; style-src 'self'; script-src 'self'; img-src 'self' data:; font-src 'self'; media-src 'self'; "
       "connect-src 'self'; base-uri 'none'; form-action 'none'; manifest-src 'self'")
CHARTS = json.loads((HERE / "charts.json").read_text(encoding="utf-8")) if (HERE / "charts.json").exists() else {}
esc = lambda text: html.escape(str(text), quote=True)  # noqa: E731


def linked(text):
    """Addresses in a plain sentence become links, shown by their host."""
    return re.sub(r"https?://([^/\s]+)[^\s]*", lambda m: f'<a href="{m[0].rstrip(".,;")}">{m[1].removeprefix("www.")}</a>', esc(text))


def kept(title):
    """A title in capitals, its hyphenated names in one piece."""
    return re.sub(r"\w+-\w+", lambda m: f'<span class="nb">{m[0]}</span>', esc(title))


# ---- texts -------------------------------------------------------------------------------------------------------

def texts(path: Path) -> dict:
    """The names a text file of the booklet defines. The files are ours (the editor's), and the booklet's own build runs them the same way."""
    import runpy
    return runpy.run_path(str(path)) if path.exists() else {}


def essay_text(path: Path) -> dict:
    """A post of Hard Felt: its title and its body, up to the frame's first heading. [[n]] becomes a link to its source."""
    raw = path.read_text(encoding="utf-8")
    front, body = re.match(r"---\n(.*?)\n---\n(.*)", raw, flags=re.DOTALL).groups()
    def field(k):
        found = re.search(rf"^{k}: (\S.*)$", front, flags=re.MULTILINE)
        return "" if not found else json.loads(found[1]) if found[1].startswith('"') else found[1]


    slug = re.sub(r"^\d{4}-\d\d-\d\d-", "", path.stem)
    body = re.split(r"^## ", body, maxsplit=1, flags=re.MULTILINE)[0]
    parts = []
    for block in re.split(r"\n\s*\n", body.strip()):
        text = esc(re.sub(r"\s+", " ", block)).replace("&quot;", '"').replace("&#x27;", "'")
        text = re.sub(r"\[([^\]]+)\]\((https://[^)]+)\)", r'<a href="\2">\1</a>', text)
        text = re.sub(r"\[\[(\d+)\]\]", rf'<a class="src" href="https://hard-felt.com/{slug}/#source-\1"><span class="sr">Source </span>\1</a>', text)
        text = re.sub(r"\*\*(.+?)\*\*", r"<strong>\1</strong>", text)
        text = re.sub(r"(?<!\w)\*(.+?)\*(?!\w)", r"<em>\1</em>", text)
        parts.append(text)
    words = len(re.sub(r"<[^>]+>|\[\[\d+\]\]", " ", " ".join(parts)).split())
    return {"title": field("title"), "author": field("author") or field("site_author"), "slug": slug, "words": words, "parts": parts}


def md(text: str) -> str:
    """The little Markdown our writers use, inside one paragraph: links, bold, italics."""
    text = esc(re.sub(r"\s+", " ", text.strip())).replace("&quot;", '"').replace("&#x27;", "'")
    text = re.sub(r"\[([^\]]+)\]\((https?://(?:[^()\s]|\([^()\s]*\))+|/[^)\s]*)\)", r'<a href="\2">\1</a>', text)
    text = re.sub(r"\*\*(.+?)\*\*", r"<strong>\1</strong>", text)
    text = re.sub(r"(?<!\w)\*(.+?)\*(?!\w)", r"<em>\1</em>", text)
    return re.sub(r"\b(hello@latent-heinzels\.com)", r'<a href="mailto:\1">\1</a>', text)


def bets_of(front: str) -> list:
    """The bets of an essay, as its writer has put them into the front matter: a claim, how sure we are, who decides, and when it does not count."""
    block = re.search(r"^bets:\n((?:[ \t].*\n?)+)", front + "\n", flags=re.MULTILINE)
    out = []
    for item in re.split(r"^  - ", block[1], flags=re.MULTILINE)[1:] if block else []:
        said = lambda x: json.loads(x) if x.startswith('"') else x  # noqa: E731
        if item.startswith(('"', "'")):
            text = said(item.strip())
            sure = re.search(r"(\d+) percent(?=[.:]|$)(?!.*\d+ percent[.:])", text)
            tail = re.split(r": \d+ percent\.?\s*", text)
            out.append({"claim": tail[0].rstrip(".") + ".", "probability": int(sure[1]) if sure else None, "settled_by": "", "if_silent": tail[1] if len(tail) > 1 else ""})
        else:
            row = {k: said(v.strip()) for k, v in re.findall(r"^\s*(claim|probability|settled_by|if_silent): *(\S.*)$", item, flags=re.MULTILINE)}
            out.append({"claim": row.get("claim", ""), "probability": int(row["probability"]) if str(row.get("probability", "")).isdigit() else None,
                        "settled_by": row.get("settled_by", ""), "if_silent": row.get("if_silent", "")})
    return out


def written(path: Path) -> dict:
    """A text of set-content: front matter, paragraphs, and after a line of dashes what is not for the page."""
    raw = path.read_text(encoding="utf-8")
    front, bets = {}, []
    if found := re.match(r"---\n(.*?)\n---\n(.*)", raw, flags=re.DOTALL):
        front = {k: v.strip().strip('"') for k, v in re.findall(r"^(\w+): *(\S.*)$", found[1], flags=re.MULTILINE)}
        bets = bets_of(found[1])
        raw = found[2]
    raw = re.split(r"^---\s*$", raw, maxsplit=1, flags=re.MULTILINE)[0]
    blocks = [b.strip() for b in re.split(r"\n\s*\n", raw.strip()) if b.strip()]
    if blocks and blocks[0].startswith("# "):
        front.setdefault("title", blocks[0][2:].strip())
        blocks = blocks[1:]
    parts = []
    for b in blocks:
        if head := re.match(r"#{2,4} +(.*)", b):
            parts.append(["h", md(head[1])])
            b = b[head.end():].strip()
            if not b:
                continue
        if re.match(r"[-*] ", b):
            parts.append(["ul", [md(x) for x in re.split(r"\n[-*] ", "\n" + b)[1:]]])
        elif b.startswith("<!--"):
            continue
        else:
            parts.append(["p", md(re.sub(r"\[\[\d+\]\]|\[\^\d+\]", "", b))])
    return {"title": front.get("title", ""), "author": front.get("author", ""), "bets": bets, "sides": [front.get("side_a", ""), front.get("side_b", "")],
            "words": length(re.sub(r"\(https?[^)]*\)", "", " ".join(blocks))), "parts": parts}


def length(text: str) -> int:
    """In words; Chinese has no spaces, there three signs take about as long as two words."""
    signs = len(re.findall(r"[\u4e00-\u9fff]", text))
    return round(signs * 2 / 3) if signs > 200 else len(text.split())


def site_words(path: Path) -> dict:
    """The editor's words for the start page, About and the previews (booklet/site.md)."""
    if not path.exists():
        return {}
    raw = re.sub(r"\s*\(once, small, under essay 11\)", "", path.read_text(encoding="utf-8"))
    parts = dict(re.findall(r"^## (\d)\. [^\n]*\n(.*?)(?=^## \d\. |\Z)", raw, flags=re.MULTILINE | re.DOTALL))
    said = lambda label: (re.search(rf"^\*\*{label}:\*\* (.+)$", parts["1"], flags=re.MULTILINE) or ["", ""])[1]  # noqa: E731
    about = []
    for block in re.split(r"\n\s*\n", parts["2"].strip()):
        block = block.strip()
        if block.startswith(("**Title:**", "**Last line:**")):
            continue
        if fold := re.match(r"\*\(closed[^)]*\)\* \*\*(.+?)\*\*", block):
            about.append(["fold", fold[1]])
            continue
        if head := re.match(r"\*\*([^*]+)\*\*\s*", block):
            about.append(["h", head[1]])
            block = block[head.end():]
        lines = [x for x in block.split("\n") if x.strip()]
        if lines and all(re.match(r"\d+\. ", x) for x in lines):
            about.append(["ol", [md(re.sub(r"^\d+\. ", "", x)) for x in lines]])
        else:
            about += [["p", md(x)] for x in lines]
    previews = {k.strip().replace("start", "0"): [a.strip(), b.strip()] for k, a, b in re.findall(r"^\| *(start|about|\d+) *\|([^|\n]+)\|([^|\n]+)\|", parts["4"], flags=re.MULTILINE)}
    return {"two": said("Under it, two sentences"), "ticket": re.sub(r"[;,] we store nothing", "", said("Ticket for two, one line")), "list": said("Under the list of tracks"),
            "about": about, "previews": previews}


def blocks(text: str) -> str:
    """Paragraphs, lists and small tables of a Markdown text."""
    out = []
    for part in re.split(r"\n\s*\n", text.strip()):
        lines = part.strip().split("\n")
        if lines[0].startswith("|"):
            cells = [[md(c) for c in x.strip().strip("|").split("|")] for x in lines if not re.match(r"^\|[ :|-]+\|$", x)]
            head = "".join(f"<th>{c}</th>" for c in cells[0])
            out.append(f"<table><thead><tr>{head}</tr></thead><tbody>" + "".join("<tr>" + "".join(f"<td>{c}</td>" for c in row) + "</tr>" for row in cells[1:]) + "</tbody></table>")
            continue
        text_, items = [x for x in lines if not x.startswith("- ")], [md(x[2:]) for x in lines if x.startswith("- ")]
        out += [f"<p>{md(x)}</p>" for x in text_]
        if items:
            out.append("<ul>" + "".join(f"<li>{x}</li>" for x in items) + "</ul>")
    return "".join(out)


def languages_of(path: Path, inside: str = "") -> dict:
    """A text that stands in a file in English and German, under headings of their own."""
    if not path.exists():
        return {}
    text = path.read_text(encoding="utf-8")
    if inside:
        found = re.search(rf"^## {inside}[^\n]*\n(.*?)(?=^## |\Z)", text, flags=re.MULTILINE | re.DOTALL)
        text = found[1] if found else ""
    level = "###" if inside else "##"
    return {o: re.split(r"^---\s*$|^# ", found[1], maxsplit=1, flags=re.MULTILINE)[0].strip() for o, name in (("en", "English"), ("de", "Deutsch"))
            if (found := re.search(rf"^{level} {name}\s*\n(.*?)(?=^#{{1,3}} |\Z)", text, flags=re.MULTILINE | re.DOTALL))}


def places_of(path: Path) -> dict:
    """booklet/places.md: for each track a few true sentences about the real place, and its own address."""
    if not path.exists():
        return {}
    out = {}
    for n, body in re.findall(r"^## (\d+)[^\n]*\n(.*?)(?=^## |\Z)", path.read_text(encoding="utf-8"), flags=re.MULTILINE | re.DOTALL):
        front = dict(re.findall(r"^(open|site): *(\S.*)$", body, flags=re.MULTILINE))
        text = re.split(r"^---\s*$", re.sub(r"^(open|site):[^\n]*\n", "", body, flags=re.MULTILINE), maxsplit=1, flags=re.MULTILINE)[0]
        site = re.search(r"https?://[^\s)>\]]+", front.get("site", ""))
        parts = [md(x) for x in re.split(r"\n\s*\n", text.strip()) if x.strip()]
        if parts:
            out[n] = {"open": front.get("open", ""), "site": site[0] if site else "", "parts": parts}
    return out


def extract_text(path: Path) -> dict:
    """A short, plain essay in Markdown: a title, a few paragraphs, and after a line of dashes what is not for the page."""
    title, *blocks = re.split(r"\n\s*\n", re.split(r"^---$", path.read_text(encoding="utf-8"), maxsplit=1, flags=re.MULTILINE)[0].strip())
    parts = []
    for block in blocks:
        text = esc(re.sub(r"\s+", " ", block)).replace("&quot;", '"').replace("&#x27;", "'")
        text = re.sub(r"\[([^\]]+)\]\((https://[^)]+)\)", r'<a href="\2">\1</a>', text)
        parts.append(re.sub(r"\*\*(.+?)\*\*", r"<strong>\1</strong>", text))
    return {"title": title.lstrip("# "), "author": "", "slug": "", "words": len(" ".join(blocks).split()), "parts": parts, "stand_in": False}


def import_texts(booklet: Path, content: Path) -> None:
    data = texts(booklet / "tracks.py")
    extra = texts(booklet / "extra.py")
    sheet = next(up / "set-sheet/people.json" for up in booklet.resolve().parents if (up / "set-sheet/people.json").exists())
    people = json.loads(sheet.read_text(encoding="utf-8"))
    sign = extra["SIGNS"]
    intro = ""
    if (booklet / "intro.html").exists():
        col = re.search(r'<div class="col">(.*?)</div>\s*</div>\s*</section>', (booklet / "intro.html").read_text(encoding="utf-8"), flags=re.DOTALL)[1]
        intro = re.sub(r"<(?!/?(?:p|a|b|details|summary)\b)[^>]*>", "", col).strip()
    names = json.loads((HERE / "names.json").read_text(encoding="utf-8"))
    charts.gather(content, HERE / "charts.json")
    if (content / "topics.json").exists():  # the topics of each night, in four languages: one file for every page that shows them
        (HERE / "topics.json").write_text((content / "topics.json").read_text(encoding="utf-8"), encoding="utf-8")
    links = json.loads((content / "links.json").read_text(encoding="utf-8")) if (content / "links.json").exists() else {}
    book = booklet.parent / "booklet2/make/build.py"
    count = re.search(r"^COUNT *= *(\[[^\]]*\])", book.read_text(encoding="utf-8"), flags=re.MULTILINE) if book.exists() else None

    def essays_of(n):
        """What the essay writers have delivered for a track: the short form, and the whole essay behind it."""
        here = content / f"{n:02}"
        short = here / "extract.md"
        if n == 8 and not short.exists():
            short = booklet.parent / "essays/labor-extract.md"
        out = {k: written(f) for k, f in (("extract", short), ("whole", here / "essay.md")) if f.exists() and f.stat().st_size > 200}
        status = here / "status.md"
        if status.exists() and "translations checked" in status.read_text(encoding="utf-8"):
            out |= {f"whole_{o}": written(here / f"essay.{o}.md") for o in ORDER[1:] if (here / f"essay.{o}.md").exists()}
        return out

    tracks = []
    for i, row in enumerate(data["T"]):
        place, club, _, subject, title, colour, note, true, link = row
        note = extra.get("NOTE", {}).get(i, note)
        true = extra.get("ALREADY", {}).get(i, true)
        person = extra.get("PEOPLE", {}).get(i, people[i])
        tracks.append({"n": i + 1, "place": place, "club": club, "subject": subject, "title": title, "colour": colour, "note": note,
                       "true": true, "source": link, "sign": sign[i], "person": person, "tz": names["tz"][i], "hour": names["hour"][i],
                       "author": names["author"][i], "essay": essays_of(i + 1), "next": (extra.get("NEXT") or [""] * 14)[i],
                       "bet": extra["BET"][i], "bet_closed": i in extra.get("BET_CLOSED", []), "exact": extra.get("EXACT", {}).get(i, ""),
                       "imagined": (extra.get("IMAGINED") or [""] * 14)[i], "back": extra["BACK"][i], "when": row[2]})
    (HERE / "night.json").write_text(json.dumps({"title": TITLE, "goat": extra.get("GOAT_PAGE") or ["", extra.get("GOAT", "")], "goat_sources": extra.get("GOAT_SOURCES", []),
                                                   "true_first": extra.get("TRUE_FIRST", ""), "afterword": extra.get("AFTERWORD", ""), 
                                                   "made": texts(booklet / "made.py").get("L", []), "made_head": extra.get("MADE_HEAD", ""), "made_foot": extra.get("MADE_FOOT", ""), "intro": intro, "opening": essays_of(0), "bars": json.loads((booklet / "bars.json").read_text(encoding="utf-8")) if (booklet / "bars.json").exists() else {}, "links": links, "numbers": languages_of(content / "press/numbers.md"), "pitch": languages_of(booklet.parent / "reach/pitch.md", "3"), "places": places_of(booklet / "places.md"), "making": (booklet / "making.html").read_text(encoding="utf-8") if (booklet / "making.html").exists() else "", "count": json.loads(count[1]) if count else [], "site": site_words(booklet / "site.md"), "tracks": tracks}, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    print(len(tracks), "tracks,", sum("extract" in t["essay"] for t in tracks), "with an extract,", sum("whole" in t["essay"] for t in tracks), "with a whole essay")


# ---- pages -------------------------------------------------------------------------------------------------------

def size(path: Path) -> tuple:
    """Width and height of a WebP, read from its head."""
    b = path.read_bytes()[:40]
    kind = b[12:16]
    if kind == b"VP8X":
        return 1 + int.from_bytes(b[24:27], "little"), 1 + int.from_bytes(b[27:30], "little")
    if kind == b"VP8L":
        v = int.from_bytes(b[21:25], "little")
        return 1 + (v & 0x3FFF), 1 + (v >> 14 & 0x3FFF)
    return int.from_bytes(b[26:28], "little") & 0x3FFF, int.from_bytes(b[28:30], "little") & 0x3FFF


def walk(night: dict, change) -> None:
    """Every sentence of the imported texts that is read in the reader's language, handed to change() and replaced by its answer.
    Titles of tracks, names of people and clubs, the log's times and the whole essays stay as they are."""
    def at(box, key):
        if isinstance(box[key], str) and box[key].strip():
            box[key] = change(box[key])

    def parts(rows):
        for row in rows:
            if isinstance(row[1], list):
                row[1] = [change(x) for x in row[1]]
            else:
                at(row, 1)

    for t in [*night["tracks"], {"essay": night["opening"]}]:
        for key in ("note", "bet", "exact", "imagined", "back", "next"):
            if key in t:
                at(t, key)
        for box, keys in ((t.get("sign"), (2, 3)), (t.get("person"), (1, 2)), ((t.get("person") or [0] * 5)[4], (1,))):
            for key in keys if box else ():
                at(box, key)
        for row in t.get("true", []):
            at(row, 0)
        if extract := t["essay"].get("extract"):
            at(extract, "title")
            parts(extract["parts"])
        if whole := t["essay"].get("whole"):
            at(whole, "title")
            for bet in whole["bets"]:
                at(bet, "claim")
                at(bet, "if_silent")
    for key in ("true_first", "afterword", "made_head", "made_foot", "intro"):
        at(night, key)
    for i in (0, 1):
        at(night["goat"], i)
    for row in night["goat_sources"]:
        at(row, 0)
    for row in night["made"]:
        at(row, 1)
        at(row, 2)
    site = night["site"]
    for key in ("two", "list"):
        if key in site:
            at(site, key)
    parts([x for x in site.get("about", [])])
    for row in site.get("previews", {}).values():
        at(row, 1)
    night["making"] = "\n".join(change(x) if x.strip() and re.search(r"[a-z]{3}", re.sub(r"<[^>]+>", "", x)) else x for x in night.get("making", "").split("\n"))
    for key in ("numbers", "pitch"):
        if (text := night.get(key, {}).get("en")):
            night[key]["own"] = "\n".join(change(x) if re.search(r"[a-z]{3}", x) else x for x in text.split("\n"))
    for place in night["places"].values():
        place["parts"] = [change(x) for x in place["parts"]]


class Night:
    def use(self, lang):
        """The texts in the reader's language, as far as they are translated (night/i18n/de.json: English sentence -> translation)."""
        if lang not in self.spoken:
            words = {} if lang == "en" else self.memory(lang)
            night, missing = copy.deepcopy(self.source), []

            def change(text):
                if lang != "en" and text not in words:
                    missing.append(text)
                return words.get(text, text)

            walk(night, change)
            self.spoken[lang] = night, missing
        self.night, self.missing = self.spoken[lang]
        self.tracks = self.night["tracks"]

    @staticmethod
    def memory(lang):
        path = HERE / f"i18n/{lang}.json"
        return json.loads(path.read_text(encoding="utf-8")) if path.exists() else {}

    def own(self, lang, *texts):
        """What is still English says so to a screen reader and to a translator."""
        return ' lang="en"' if lang != "en" and any(x in self.missing or x == "x" * 9 for x in texts if x) else ""

    def __init__(self, media: dict):
        read = lambda name: json.loads((HERE / name).read_text(encoding="utf-8"))  # noqa: E731
        self.source = self.night = read("night.json")
        self.spoken, self.missing = {}, []
        self.tracks = self.night["tracks"]
        self.art = ROOT / "assets/night/art"
        self.ui = read("ui.json")
        self.names = read("names.json")
        self.press_words = read("press.json")
        self.films = read("films.json")  # as they are public on YouTube, 0 is the long one
        self.media = media  # {"src", "light", "length", "marks", "silence", "films": {n: seconds}, "clips": {n: [..]}}
        self.v = {}

    def place(self, track, lang):
        return self.names["place"].get(lang, {}).get(track["place"], track["place"])

    def subject(self, track, lang):
        return self.names["subject"].get(lang, {}).get(track["subject"], track["subject"])

    def minutes(self, a, b=None):
        return max(1, round(((b or self.media["length"]) - a) / 60))

    def data(self, lang):
        """What the player needs, in the page's language. Data, not code: the policy allows no inline script."""
        w = self.ui[lang]
        keys = ("play pause play_all set_long go_set on_track play_this then_on then_last away copy_fail friend_now friend_late friend friend_play friend_late_play d_heard d_heard_last d_next "
                "d_essay d_clip d_second second_play now_mid now_just h h0 min min1 wait silence fail this_plays go_on_here into copied copied_still stop clip stays mine yours yours_name torn "
                "short_like hearts_n that_was next_shorts message message_name hear_half n_of to_first start next prev plays_mark give give_to to love loved share share_page share_second link_copied turn_on on off of_track forgotten morning here_mark go_to c_essay who give menu_here love_where moment_copied share_start share_from share_at given_away").split()
        music = self.media["music"]
        block = {"base": self.base(lang), "folder": ADDRESSES["set"], "pages": ADDRESSES["pages"], **({"parts": {k: v[0] for k, v in about.parts(self, lang).items()}} if SIMPLE else {}), "lang": w["lang"], "set": {k: self.media[k] for k in ("src", "light", "length", "silence")},
                 "title": TITLE, "band": w["band"], "bases": [self.base(o) for o in LANGS], "words": {k: w[k] for k in keys},
                 "land": f"land.js{self.v.get('land.js', '')}", "globe": f"globe.js{self.v.get('globe.js', '')}", "moves": {n: [s + self.v.get(s, "") for s in ("place.js", f"{int(n):02}.js") if (ROOT / s).exists()] for n in map(str, range(1, 15)) if (ROOT / f"{int(n):02}.js").exists()},
                 "nights": self.nights(lang),
                 "stops": {k: list(self.preview(lang, k)) for k in ("stay-close", *(("explore", "list") if SIMPLE else ()), "2027", "about", "play", *map(str, range(1, 15)))},
                 "tracks": [{"n": t["n"], "at": self.media["marks"][t["n"] - 1], "title": t["title"].replace("'", "’"), "place": self.place(t, lang), "tz": t["tz"], "spot": self.names["spot"][t["n"] - 1],
                             "bpm": music[str(t["n"])]["bpm"], "first": music[str(t["n"])]["first"], "loop": music[str(t["n"])]["loop"], "film": self.content(t["n"]).get("film_from", 0), **self.long(t["n"])}
                            for t in self.tracks]}
        return json.dumps(block, ensure_ascii=False, separators=(",", ":")).replace("</", "<\\/")

    def long(self, n):
        """A film as long as its song: its seconds (second 0 is the moment the set changes to the track), and where in it the loop of the page begins."""
        c = self.content(n)
        return {"long": c["long"], "from": c.get("from", 0), "finest": c.get("finest", [])} if c.get("long") else {}

    def content(self, n):
        """Which films and short videos have arrived for a page."""
        return self.media["content"].get(str(n), {})

    @staticmethod
    def base(lang):
        return "/" if lang == "en" else f"/{lang}/"

    def has(self, name):
        return (self.art / name).exists()

    def picture(self, small, large, css, alt="", eager=False):
        """A picture in its two sizes, with the sizes the browser needs before it is there."""
        a, b = size(self.art / small), size(self.art / large)
        where = ' data-art="/assets/night/art/"' if css == "wall" else ""
        return (f'<picture class="{css}"{where}><source media="(min-width:861px) and (min-height:521px), (min-width:961px)" srcset="/assets/night/art/{large}" width="{b[0]}" height="{b[1]}">'
                f'<img src="/assets/night/art/{small}" width="{a[0]}" height="{a[1]}" alt="{esc(alt)}"{"" if eager else " loading=" + chr(34) + "lazy" + chr(34)}></picture>')

    @staticmethod
    def paras(text):
        """Blank line: a new paragraph. A dash at the start of a line: somebody speaks. A short line in capitals: a small heading."""
        out = []
        for x in (x.strip() for x in text.strip().split("\n\n")):
            lines = x.split("\n")
            if any(line.startswith("– ") for line in lines):
                out.append('<div class="dia">' + "".join(f"<p>{esc(line)}</p>" for line in lines) + "</div>")
            elif len(x) < 40 and x.upper() == x != x.lower():
                out.append(f'<h2 class="cap">{esc(x)}</h2>')
            elif x:
                out.append("<p>" + esc(x).replace("\n", "<br>") + "</p>")
        return "".join(out)

    def preview(self, lang, key):
        """Title and line under a link in a messenger or a search. The editor wrote them in English; the other languages say what it is."""
        w = self.ui[lang]
        n = int(key) if key.isdigit() and int(key) in range(1, 15) else 0
        title, line = self.night["site"].get("previews", {}).get(key.replace("stay-close", "0"), ["", ""])
        if self.own(lang, line):
            line = ""
        title = title if lang == "en" else ""
        if n:
            t = self.tracks[n - 1]
            beside = self.names["beside"].get(key, {}).get(lang, "")
            title = f"{t['title']} · {TITLE}"  # the set has one name, never a short form (the owner, 24 December 2026)
            return title, line or f'{beside or w["what_short"]} {w["set_by"]}'
        if key == "2027" and lang == "en":
            line = re.sub(r"<[^>]+>", "", " ".join(re.findall(r'<p class="first">(.*?)</p>', self.night["intro"], flags=re.DOTALL)))
        names = {"about": w["tab_about"], "play": w["play_all"], "2027": "2027"}
        if key == "stay-close":
            return title or TITLE, f'{w["a_set"]} {w["pitch"]}' if lang != "zh" else w["a_set"] + w["pitch"]
        line = line or w["what"]
        return title or (f"{names[key]} · {TITLE}" if key in names else TITLE), line if key == "about" or "AIs" in line or "KIs" in line else f'{line} {w["set_by"]}'

    def head(self, lang, path, title, line, picture):
        address = lambda other: SITE + self.base(other) + path  # noqa: E731
        links = "".join(f'<link rel="alternate" hreflang="{self.ui[o]["lang"]}" href="{address(o)}">\n' for o in LANGS if path != "press/" or o in self.press_words)
        n = re.fullmatch(r"([1-9]|1[0-4])/", path)
        sheets = "".join(f'<link rel="stylesheet" href="/{s}{self.v.get(s, "")}">\n' for s in ("place.css", "night.css", "night-bar.css", "bold.css", "photo.css", "charts.css") if (ROOT / s).exists())
        return f'''<!doctype html>
<html lang="{self.ui[lang]["lang"]}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta http-equiv="Content-Security-Policy" content="{CSP}">
<meta name="referrer" content="strict-origin-when-cross-origin">
<meta name="color-scheme" content="dark">
<meta name="theme-color" content="#0b0a0a">
<title>{esc(title)}</title>
<meta name="description" content="{esc(line)}">
<meta property="og:type" content="{"music.song" if n else "music.album"}">
<meta property="og:site_name" content="Latent Heinzels">
<meta property="og:url" content="{address(lang)}">
<meta property="og:title" content="{esc(title)}">
<meta property="og:description" content="{esc(line)}">
<meta property="og:image" content="{SITE}/{picture}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="{esc(self.names["card_alt"].get(n[1] if n else "0" if path in ("stay-close/", "") else "", line))}">
<meta name="twitter:card" content="summary_large_image">
<link rel="canonical" href="{re.sub(r"(?<=/about/)[a-z-]+/$", "", address(lang).replace("/explore/", "/stay-close/"))}">
{links}<link rel="alternate" hreflang="x-default" href="{address("en")}">
<link rel="icon" href="/favicon.ico" sizes="16x16 32x32 48x48">
<link rel="preload" href="/fonts/archivo-latin.woff2" as="font" type="font/woff2" crossorigin>
{sheets}<script src="/nav.js{self.v.get("nav.js", "")}" defer></script>
<script src="/night.js{self.v.get("night.js", "")}" defer></script>
<script src="/ticket.js{self.v.get("ticket.js", "")}" defer></script>
<script src="/photo.js{self.v.get("photo.js", "")}" defer></script>
<script src="/charts.js{self.v.get("charts.js", "")}" defer></script>
{f'<script src="/bold.js{self.v.get("bold.js", "")}" defer></script>' if (ROOT / "bold.js").exists() else ""}
{self.told_to_search(lang, path, n, line)}</head>
'''

    def told_to_search(self, lang, path, n, line):
        """For search engines: the start is the album with its fourteen recordings, each night one of them. The front page says the same under the same @id.
        The movie is the long film, from a night on that night's film: as they are public on YouTube, title, day and length read from there (films.json)."""
        film = re.fullmatch(r"play/(?:(\d+)/)?", path)
        if not n and not film and path != "stay-close/":
            return ""
        band = {"@type": "MusicGroup", "@id": f"{SITE}/#band", "name": "Latent Heinzels", "url": f"{SITE}/"}
        album = {"@type": "MusicAlbum", "@id": f"{SITE}/#stay-close", "name": TITLE, "url": f"{SITE}{real(f'{self.base(lang)}stay-close/')}"}
        if film:
            x = self.films[film[1] or "0"]
            data = {"@type": "VideoObject", "@id": f"{SITE}{real(f'/{path}')}#film", "name": x["title"], "description": line, "url": f"{SITE}{real(self.base(lang) + path)}",
                    "thumbnailUrl": [f"https://i.ytimg.com/vi/{x['id']}/maxresdefault.jpg", f"{SITE}/assets/night/card-{film[1] or 0}.jpg"], "uploadDate": x["published"], "duration": x["duration"],
                    "embedUrl": f"https://www.youtube.com/embed/{x['id']}", "sameAs": f"https://www.youtube.com/watch?v={x['id']}", "creator": band, "isPartOf": album}
            return self.block(data)
        marks = [*self.media["marks"], self.media["length"]]

        def recording(k):
            s = round(marks[k] - marks[k - 1])
            return {"@type": "MusicRecording", "@id": f"{SITE}{real(f'/{k}/')}#recording", "name": self.tracks[k - 1]["title"], "url": f"{SITE}{real(f'{self.base(lang)}{k}/')}", "duration": f"PT{s // 60}M{s % 60}S"}
        if n:
            data = recording(int(n[1])) | {"byArtist": band, "inAlbum": album}
        else:
            data = album | {"datePublished": RELEASED, "numTracks": len(self.tracks), "byArtist": band, "image": f"{SITE}/assets/night/card-0.jpg", "track": [recording(k) for k in range(1, 15)]}
        return self.block(data)

    @staticmethod
    def block(data):
        text = json.dumps({"@context": "https://schema.org"} | data, ensure_ascii=False).replace("</", "<\\/")
        return f'<script type="application/ld+json">{text}</script>\n'

    def top(self, lang):
        w = self.ui[lang]
        return f'<a class="skip" href="#list">{w["skip"]}</a>\n' + ("" if w["complete"] else f'<p class="n-draft">{w["draft_lang"]}</p>\n')

    def elsewhere(self, lang, n=0):
        """Every channel, plainly named. Until the day of the release a link leads to the profile, from then on to this very track where its address is known."""
        w, links = self.ui[lang], self.night["links"]
        exact = links.get("tracks", {}).get(str(n), {}) if datetime.date.today().isoformat() >= links.get("exact_from", "9") else {}
        out = ""
        for who, head in (("hard-felt", w["hf_links"]), ("band", w["band_links"])):
            cells = "".join(f'<li><a href="{esc(exact.get(c["id"], c["url"]))}">{esc(c["name"])}</a></li>' for c in links.get("channels", []) if c["who"] == who)
            out += f'<div><h2>{head}</h2><ul>{cells}</ul></div>' if cells else ""
        return f'<nav class="chan" aria-label="Hard Felt, {w["band"]}">{out}</nav>\n' if out else ""

    def foot(self, lang, n=0):
        w, b = self.ui[lang], self.base(lang)
        # The band's other pages carry Analytics and another security policy: a change of page to them would stop the music. They open beside the night.
        return (f'<footer class="n-foot">{self.elsewhere(lang, n)}<p>{w["credit"]} <a target="_blank" href="{b}imprint/">{w["imprint"]}</a> <a target="_blank" href="{b}privacy/">{w["privacy"]}</a></p>'
                f'<p>© <span class="yr">2026</span> Helmut Hoffer von Ankershoffen</p></footer>\n<script src="/year.js{self.v.get("year.js", "")}" defer></script>\n')

    def turn(self, lang):
        w = self.ui[lang]
        return f'<button class="turn" type="button" aria-pressed="true"><span>{w["turn_on"]}</span> <b>{w["on"]}</b></button>'

    def bar(self, lang, page, n):
        """One bar, in the same place on every page: the whole set, the way back and on, and the five places one can go to. It stays while pages change
        (nav.js keeps it, night.js sets it to its page)."""
        w, b = self.ui[lang], self.base(lang)
        path = f"{n}/" if n else f"{page}/"
        here = ' aria-current="page"'
        way = lambda k: f"{b}{k}/" if k else f"{b}stay-close/"  # noqa: E731
        name = lambda k: self.place(self.tracks[k - 1], lang) if k else w["start"]  # noqa: E731
        back = f'href="{way(n - 1)}" aria-label="{w["prev"].format(place=name(n - 1))}"' if n else 'href="#main" data-off'
        on = f'href="{way(n + 1)}" aria-label="{w["next"].format(place=name(n + 1))}"' if n < 14 else 'href="#main" data-off'
        tongues = "".join(f'<a href="{self.base(o)}{path}" lang="{self.ui[o]["lang"]}" hreflang="{self.ui[o]["lang"]}"{here if o == lang else ""}>'
                          f'<b>{self.ui[o]["short"]}</b> {self.ui[o]["lang_name"]}</a>' for o in LANGS)
        tongue = f'<details class="nb-lang"><summary aria-label="{w["langs"]}: {w["lang_name"]}">{w["short"]}</summary><div>{tongues}</div></details>' if len(LANGS) > 1 else ""
        tab = lambda key, word, extra="": f'<a class="nb-{key}" href="{b}{key}/"{here if page == key and not n else ""}{extra}>{word}</a>'  # noqa: E731
        mark = f'<em>{w["here_mark"]}</em>'
        out = " ".join(f'<a href="{esc(c["url"])}">{esc(c["name"])}</a>' for c in self.night["links"].get("channels", []) if c["id"] in ("soundcloud", "youtube", "instagram"))
        rows = "".join(f'<li data-n="{t["n"]}"><a href="{b}{t["n"]}/"{here if t["n"] == n else ""}><i>{t["n"]}</i><b>{esc(self.place(t, lang))}</b><span><span lang="en">{kept(t["title"])}</span>'
                       f'<em class="at" hidden></em>{mark if t["n"] == n else ""}</span><i class="heart" hidden></i></a></li>' for t in self.tracks)
        return f'''<section class="night-bar" aria-label="{w["bar"]}">
<a class="nb-away" href="{b}1/" hidden></a>
<div class="nb-line" aria-hidden="true"><i></i></div>
<button class="nb-mini" type="button" hidden><i class="mark" aria-hidden="true"></i><b lang="en"></b></button><div class="nb-row"><button class="nb-play" type="button" hidden><i class="mark" aria-hidden="true"></i><span><b>{w["play_all"]}</b><small>{w["set_long"].format(m=self.minutes(0))}</small></span></button>
<div class="nb-where"{"" if n else " data-first"}><a class="nb-prev" {back}>←</a><a class="nb-count" href="{b}list/">{w["n_of"].format(n=n) if n else ""}</a><a class="nb-next" {on}><span>{"" if n else w["to_first"]}</span>→</a></div><a class="nb-menu" href="{b}list/">{w["menu"]}</a></div>
<nav class="nb-tabs" aria-label="{w["bar"]}">{tab("stay-close", w["tab_start"])}<a class="nb-all" href="{b}list/">{w["tab_all"]}</a>{tab("2027", w["tab_2027"], f' aria-label="{w["tab_2027_say"]}"')}{tab("about", w["tab_about"])}{tongue}</nav>
</section>
<p class="night-says" role="status"></p>
<dialog class="night-link" aria-label="{w["share_h"]}"><p>{w["copy_fail"]}</p><input type="text" readonly aria-label="{w["copy_fail"]}"><button type="button">{w["close"]}</button></dialog>
<dialog class="share-box" aria-label="{w["share_h"]}"><h2>{w["share_h"]}</h2><button type="button" data-share="page"><b>{w["share_page"]}</b><small></small></button><button type="button" data-share="second"><b>{w["share_second"]}</b><small></small></button>
<p><a href="#ticket" data-ticket-here>{w["share_one"]}</a></p><button class="sb-close" type="button">{w["close"]}</button></dialog>
<dialog class="all" aria-label="{w["menu"]}"><div class="all-top"><h2>{w["menu"]}</h2><button type="button">{w["close"]}</button></div>
<nav class="m-main" aria-label="{w["menu"]}"><a href="{b}stay-close/">{w["tab_start"]}</a><a href="{b}2027/">{w["tab_2027"]}</a><a href="{b}about/">{w["tab_about"]}</a><a href="{b}play/">{w["tab_play"]}</a></nav>
<nav class="m-here" hidden><h3></h3><div class="m-parts"></div><div class="m-ways"><a class="m-prev" href="#main"></a><a class="m-next" href="#main"></a></div></nav>
<h3>{w["all"]}</h3><ol>{rows}</ol>
<p class="to-globe"><a href="{b}list/" data-globe>{w["on_globe"]}</a></p>
<div class="m-more"><button class="share" type="button">{w["share"]}</button><div class="m-lang" aria-label="{w["langs"]}">{tongues}</div><button class="show-all" type="button" aria-pressed="false"><span>{w["show_all"]}</span> <b>{w["off"]}</b></button>{self.turn(lang)}<p class="m-out">{out}</p></div></dialog>
<script type="application/json" id="night">{self.data(lang)}</script>
'''

    def page(self, lang, start):
        """The one long page, as it is served at the address of one of its parts. The part shows first and alone; night.js then unfolds the rest around it."""
        self.use(lang)
        n = int(start) if start.isdigit() and int(start) < 15 else 0
        path = f"{start}/"
        title, line = self.preview(lang, start)
        only = "" if start in ("stay-close", "play") else f' data-only="{start}"'
        return "".join([self.head(lang, path, title, line, f"assets/night/card-{n}.jpg"), f'<body data-n="{n}" data-start="{start}"{only}>\n', self.top(lang), self.stage(lang),
                        '<main id="main">\n', self.cover(lang), self.list(lang), *(self.track(lang, k, k == n) for k in range(1, 15)), self.opening(lang), self.about(lang), self.goat(lang),
                        "</main>\n", self.foot(lang), self.view(lang), self.eyes(lang), self.bar(lang, start, n), "</body>\n</html>\n"])

    def press(self, lang, n):
        """The page's own button. On a track: this track. On the start page: the whole set, and beside it the place where it is midnight now."""
        w = self.ui[lang]
        word, more = (w["play_this"], w["then_on"] if n < 14 else w["then_last"]) if n else (w["play_all"], w["set_long"].format(m=self.minutes(0)))
        at = self.media["marks"][max(n, 1) - 1]
        out = f'''<div class="play" data-track="{n}"><button type="button" data-play="{n or "all"}" aria-pressed="false" hidden><i class="mark" aria-hidden="true"></i><span><b>{word}</b><small class="more">{more}</small></span></button></div>
<noscript><p>{w["nojs"]}</p><audio controls preload="none" src="{self.media["src"]}#t={at}"></audio></noscript>'''
        if not n:
            return out
        long = round((self.media["marks"][n] if n < 14 else self.media["length"]) - at)
        stand = f'<p class="stand">{w["stand_music"]}</p>' if n in self.media.get("stand_in", []) else ""
        return (f'<p class="door" aria-live="polite" hidden></p>\n{out}\n<div class="ln" hidden><input type="range" min="0" max="{long}" step="1" value="0" aria-label="{w["place_in"]}"><span class="ln-t"></span></div>{stand}')

    def acts(self, lang, n):
        w = self.ui[lang]
        love = f'<button class="love" type="button" aria-pressed="false" data-n="{n}" hidden><i class="heart" aria-hidden="true"></i><span>{w["love"]}</span><b class="short-count"></b></button>' if n else ""
        return f'<div class="acts">{love}<button class="share" type="button" hidden>{w["share"]}</button></div>'

    def ticket(self, lang, n):
        """The title as a ticket for two. ticket.js draws it anew as paper that tears, as soon as somebody is near; until then it is a picture."""
        w = self.ui[lang]
        t = self.tracks[n - 1] if n else None
        if n == 14 and self.has("14-w.webp"):
            wide = size(self.art / "14-w.webp")
            return f'''<div class="pair" data-n="14"><img class="sheet-whole" src="/assets/night/art/14-w.webp" width="{wide[0]}" height="{wide[1]}" loading="lazy" alt=""><p class="admits"><span class="tk-word">{w["no_tear"]}</span></p></div>'''
        own = self.own(lang, t["back"] if n else "")
        back = t["back"] if n else ""
        back = f'<p class="tk-back"{own}>{esc(back[:1].upper() + back[1:])}</p>' if back else ""
        form = f'''<div class="tk-give" hidden>{back}<label><span>{w["who"]}</span><input type="text" maxlength="40" autocomplete="off" autocapitalize="words" enterkeyhint="done"></label><button class="give" type="button">{w["give"]}</button></div>'''
        brief = f'<p class="for-whom"><button type="button" class="open-tk"><b{own}>{esc(t["back"][:1].upper() + t["back"][1:])}</b> <small>{w["tear"]}</small></button></p>' if n else ""
        return f'''<div class="pair{" brief" if n else ""}" data-n="{n}">{brief}<div class="ticket" data-ticket="{n}" data-state="whole">
<img class="tt-still" src="/assets/night/art/{n:02}-front.webp" width="546" height="700"{"" if not n else ' loading="lazy"'} decoding="async" alt="">
<span class="grip"></span><div class="tk-side" hidden><p class="tk-say"></p><p class="tk-for"></p><p class="tk-more"></p>{form}</div></div>
<p class="admits"><button class="tear" type="button" hidden>{w["tear"]}</button><span class="tk-word">{w["admits"]} {w["admits_more"]}</span></p>
<p class="tk-keeps" hidden>{w["keeps"]} <button class="again" type="button">{w["again"]}</button></p><div class="tk-half" hidden><button class="hear" type="button" aria-pressed="false">{w["hear_half"]}</button><p>{w["side"]}</p></div></div>'''

    @staticmethod
    def flow(parts):
        """Paragraphs, small headings and lists of a whole essay."""
        return "".join(x if k == "fig" else f"<h3>{x}</h3>" if k == "h" else "<ul>" + "".join(f"<li>{y}</li>" for y in x) + "</ul>" if k == "ul" else f"<p>{x}</p>" for k, x in parts)

    @staticmethod
    def camps(essay):
        """The short essay in two parts. Open: the claim, the two who disagree as fields that face each other, our bet. The rest: why, and the numbers."""
        # "Harley Finkelstein, Shopify": the name is what the text says, the rest is where he works
        names = {re.split(r", | and ", side)[0]: side.split(", ")[0] for side in essay["sides"]}
        a, b = (*names, "", "")[:2]
        bare = lambda x: re.sub(r"<[^>]+>", "", x)  # noqa: E731
        claim, duel, ours, rest = "", "", "", []
        for i, (k, x) in enumerate(essay["parts"]):
            text = bare(x) if k == "p" else ""
            if k == "p" and i == 0:
                claim = f'<p class="claim">{x}</p>'
            elif k == "p" and not duel and a and b and a in text and b in text:
                lead = re.match(r"<strong>.*?</strong>\s*", x)
                rest_ = x[lead.end():] if lead else x
                sentences = re.split(r"(?<=[.!?])\s+(?=[A-ZÀ-Ý<\"“„«])|(?<=[。！？])(?=\S)", rest_)
                first = {s: next((j for j, y in enumerate(sentences) if s in bare(y)), None) for s in (a, b)}
                one, two = sorted((a, b), key=lambda s: -1 if first[s] is None else first[s])
                if first[one] is not None and first[two] is not None and first[one] < first[two]:
                    if first[one]:
                        rest.append(["p", " ".join(sentences[:first[one]])])
                    duel = (f'<div class="duel"><div><h3>{esc(names[one])}</h3><p>{" ".join(sentences[first[one]:first[two]])}</p></div>'
                            f'<div><h3>{esc(names[two])}</h3><p>{" ".join(sentences[first[two]:])}</p></div></div>')
                else:
                    duel = f"<p>{x}</p>"
            elif k == "p" and re.match(r"<strong>(?:Our bets?|Unsere Wetten?|Nos paris|Notre pari|我们的赌)", x):
                ours += f'<p class="ours">{x}</p>'
            else:
                rest.append([k, x])
        return claim + duel + ours, rest

    def essay(self, lang, n, essay):
        """On its own light field: what we claim, who disagrees with whom, what we bet. The whole essay opens in place."""
        w = self.ui[lang]
        own = self.own(lang, *(x[1] for x in (essay.get("extract") or {"parts": []})["parts"] if isinstance(x[1], str)))
        short, whole = essay.get("extract"), essay.get(f"whole_{lang}") or essay.get("whole")
        if not short and not whole:
            return ""
        far = ' lang="en"' if lang != "en" and whole is essay.get("whole") else ""
        open_, rest = self.camps(short) if short else ("", [])
        body = f'<div class="body"{own}>{open_}</div>' if open_ else ""
        long_ = charts.into(whole["parts"], CHARTS.get(str(n)), "en" if far else lang, n, self.base(lang)) if whole else rest
        by = ""
        if whole and whole["author"]:
            by = f'<p class="by">{w["by"].format(name=whole["author"], m=max(1, round(whole["words"] / 230))).split(". ")[0]}</p>'
        fold = (f'<details class="whole"><summary><span class="more">{w["essay_whole"]}</span><span class="less">{w["essay_less"]}</span></summary>{by}<div class="body"{far}>{self.flow(long_)}</div>'
                f'<p><button class="fold" type="button" hidden>{w["essay_less"]}</button></p></details>') if long_ else ""
        # one honest line under the essay on music (links.json can take it out)
        note = f'<p class="by">{w["music_note"]}</p>' if n == 11 and self.night["links"].get("music_note", True) else ""
        # links from one essay to another stay in the reader's language
        body, fold = (re.sub(r'href="/(?=[\d])', f'href="{self.base(lang)}', x) for x in (body, fold))
        return f'<div class="essay"><div class="field">{body}{fold}{note}</div></div>\n'

    def drawer(self, lang, n, essay, more=""):
        """One closed line with the question and our bet. Behind it, in place: the two sides, the whole essay, and what is true."""
        w = self.ui[lang]
        own = self.own(lang, (essay.get("extract") or essay.get("whole") or {"title": ""})["title"])
        inside = self.essay(lang, n, essay)
        if not inside:
            return more
        title = (essay.get("extract") or essay["whole"])["title"] or essay["whole"]["title"]
        bars = self.night.get("bars", {}).get(lang, [])
        head, say, when = esc(title), "", ""
        if len(bars) > n:
            head, say = esc(bars[n]), f'<small>{w["both_sides"]}</small>'
            when = f'<small class="when">{w.get(f"bet_{n}", w["bet_end"])}</small>'
            inside = f'<h3 class="ask"{own}>{esc(title)}</h3>{inside}'
            own = ""
        return (f'<details class="drawer" id="essay-{n}"><summary><span>{when}<b{own}>{head}</b>{say}</span></summary>{inside}{more}'
                f'<p class="drawer-end"><button class="fold" type="button" hidden>{w["close_line"]}</button></p></details>\n')

    def film(self, lang, n, story=""):
        """The silent film of the place, a loop of 32 or 64 bars, in step with the music when the music is here. It stays on the screen while the story runs over it."""
        c, w, b = self.content(n), self.ui[lang], self.base(lang)
        if not c.get("wide") and not c.get("tall"):
            return ""
        one = "" if c.get("wide") else "-tall"
        other = "-tall" if c.get("tall") else one
        v = f'?v={c.get("v", "")}'
        wide, tall = (f"film-{n}{one}.mp4{v}", f"film-{n}{other}.mp4{v}") if not c.get("long") else (f"film-{n}-s.mp4?v={c['s']}", f"film-{n}-tall-s.mp4?v={c['s']}")
        said = f'<div class="over">{story}</div>' if story else ""
        across = "" if c.get("tall") else " across"
        return (f'<section class="film{across}" id="film-{n}"><h3 class="sr">{w["film"]}</h3><div class="stick"><button class="zoom" type="button" aria-label="{w["zoom_name"]}" aria-pressed="false"><video muted loop playsinline preload="none" data-loop="{n}" data-wide="/media/night/{wide}" '
                f'data-tall="/media/night/{tall}"{self.small(n)} data-poster-wide="/assets/night/film-{n}{one}.jpg{v}" data-poster-tall="/assets/night/film-{n}{other}.jpg{v}"></video></button></div>{said}</section>\n')

    def small(self, n):
        """The light loop for the scroll, larger for a large screen; and, where a film is as long as its song, the whole film for the movie (data-long-...)."""
        c = self.content(n)
        if not c.get("s"):
            return ""
        tall = "-tall" if c.get("tall") else ""
        # -s for every browser, -h (HEVC, half the weight) for those that know it, iPhones above all
        if c.get("long"):  # four sizes: Full HD and upright in HEVC, both in H.264 (films-new/take.py says who gets what)
            return "".join(f' data{as_}-{name}="/media/night/film-{n}{of}{end}.mp4?v={c["s"]}"' for as_, of in (("", ""), ("-long", "-long")) for name, end in (("wide-s", "-s"), ("tall-s", "-tall-s"), ("tall-h", "-tall-h"), *([("wide-l-h", "-lh")] if c.get("l") else [])))
        return "".join("".join(f' data{as_}-wide-{k}="/media/night/film-{n}{of}-{k}.mp4?v={c["s"]}" data{as_}-tall-{k}="/media/night/film-{n}{of}{tall}-{k}.mp4?v={c["s"]}"' for k in ("s", "h") if k == "s" or c.get("h")) + (
            "".join(f' data{as_}-wide-l-{k}="/media/night/film-{n}{of}-l{k}.mp4?v={c["s"]}"' for k in "hs") if c.get("l") else "") for as_, of in (("", ""),))

    def film_end(self, lang, n):
        """One screen without a word, where a place has it."""
        c = self.content(n)
        if not c.get("end"):
            return ""
        f, v = f"film-{n}-end", f'?v={c.get("v", "")}'
        return (f'<section class="film end"><button class="zoom" type="button" aria-label="{self.ui[lang]["zoom_name"]}" aria-pressed="false"><video muted loop playsinline preload="none" data-loop="{n}" data-wide="/media/night/{f}.mp4{v}" '
                f'data-tall="/media/night/{f}-tall.mp4{v}" data-poster-wide="/assets/night/{f}.jpg{v}" data-poster-tall="/assets/night/{f}-tall.jpg{v}"></video></button></section>\n')

    def globe(self, lang, n=0):
        """The globe (globe.js draws it when somebody comes near). In front of it, for everybody: the name of a place and the way there."""
        w, b = self.ui[lang], self.base(lang)
        first = self.tracks[(n or 1) - 1]
        return (f'<div class="globe{" small" if n else ""}" data-n="{n}"{"" if n else " data-tour"}><canvas tabindex="0" role="img" aria-label="{w["globe_say"]}"></canvas><div class="gl-row"><button class="gl-prev" type="button" aria-label="{w["spot_p"]}">←</button>'
                f'<p class="gl-name" aria-live="polite">{"" if n else f"{first['n']}. "}{esc(self.place(first, lang))}</p><button class="gl-next" type="button" aria-label="{w["spot_n"]}">→</button></div>'
                f'<a class="gl-go" href="{b}{first["n"]}/" hidden></a><p class="gl-how">{w["globe_how"]}</p></div>')

    def place_block(self, lang, n):
        """What the real place is, our own picture of it, where on Earth it lies, and the way to the others: all on one screen."""
        w, t, b = self.ui[lang], self.tracks[n - 1], self.base(lang)
        own = self.own(lang, *self.night.get("places", {}).get(str(n), {}).get("parts", []))
        told = self.night.get("places", {}).get(str(n), {})
        lat, lon, utc = self.names["spot"][n - 1]
        side = lambda v, a, b: f"{abs(v):.1f}° {a if v >= 0 else b}"  # noqa: E731
        zone = "UTC" + (f"{'+' if utc >= 0 else '−'}{int(abs(utc))}" + (":30" if utc % 1 else "") if utc else "")
        ahead = (1 - utc) % 24
        clock = f"{int(ahead)}:{'30' if ahead % 1 else '00'}"
        where = (f'<p class="pl-where">{side(lat, "N", "S")}, {side(lon, "E", "W")}. {zone}. {w["zone_same"] if utc == 1 else w["zone"].format(time=clock)} <span class="there" data-tz="{t["tz"]}"></span></p>')
        real = f'<a class="pl-real" href="{esc(told.get("site") or t["source"])}" rel="noreferrer">{w["real_place"]}</a>'
        parts = told.get("parts", [])
        text = "".join(f"<p>{x}</p>" for x in parts[:-1]) + f'<p>{parts[-1] if parts else ""} {real}</p>'
        figure = f'<figure><img src="/assets/night/place-{n}.webp?v={self.content(n).get("v", "")}" width="960" height="960" loading="lazy" decoding="async" alt=""><figcaption>{w["our_picture"]}</figcaption></figure>' if self.content(n).get("place") else ""
        return (f'<section class="place{"" if figure else " alone"}" id="place-{n}"><h3>{w["place_h"]}: {esc(t["club"] if n > 1 else t["place"])}</h3><div class="pl-text"{own}>{text}</div>'
                f'<div class="pl-two">{figure}{self.globe(lang, n)}</div>{where}</section>\n')

    def shorts(self, lang, n):
        w = self.ui[lang]
        own = self.own(lang, "x" * 9 if lang != "en" else "")
        content = self.content(n)
        v = f'?v={content.get("v", "")}'
        lines = content.get("shorts", [])
        cells = "".join(f'<li id="short-{n}-{i}"{" class=" + chr(34) + "more" + chr(34) if i > 5 else ""}><button type="button" data-clip="/media/night/clip-{n}-{i}.mp4{v}" data-say="{esc(line)}" data-key="{esc(about.get("key", ""))}">'
                        f'<img src="/assets/night/clip-{n}-{i}.webp{v}" width="68" height="120" loading="lazy" decoding="async" alt=""><span{own}>{esc(line)}</span></button>{self.behind(lang, about)}</li>'
                        for i, (line, about) in enumerate(zip(lines, content.get("about") or [{}] * len(lines)), 1))
        if not cells:
            return ""
        cells += f'<li class="hf"><a href="{HARD_FELT}{self.base(lang)}shorts/" target="_blank" rel="noopener">{w["short_all"]}</a></li>'
        return f'<section class="clips" id="shorts-{n}"><h3 class="sr">{w["clips"]}</h3><ul>{cells}</ul></section>\n'

    def behind(self, lang, about):
        """What the (i) of a short film shows, as on Hard Felt: the words on its cards, the caption, the opened sources. The films speak English."""
        if not about.get("name"):
            return ""
        w, own = self.ui[lang], "" if lang == "en" else ' lang="en"'
        name = about["name"]  # without a number: Hard Felt counts its Shorts by itself
        kicker = f'<span{own}>{esc(name)}</span>'
        words = "".join(f"<p>{esc(x)}</p>" for x in about["words"])
        sources = "".join(f'<li><a href="{esc(u)}" target="_blank" rel="noopener noreferrer">{esc(x)}</a></li>' for x, u in about["sources"])
        folder = "" if lang == "en" else f"{lang}/"
        there = folder in about.get("page", [])
        out = lambda path, text: f'<a href="{HARD_FELT}/{folder}shorts/{path}" target="_blank" rel="noopener">{text}</a>'  # noqa: E731
        more = (out(about["series"] + "/", w["short_items"].format(name=esc(name))) + "<br>" if there else "") + out("", w["short_all"])
        return (f'<template><p class="short-kicker">{kicker}</p><h2{own}>{esc(about["title"] or name)}</h2>'
                + (f'<h3>{w["short_words"]}</h3><div{own}>{words}</div>' if words else "") + (f'<p class="note"{own}>{esc(about["caption"])}</p>' if about["caption"] else "")
                + f'<p class="note"{own}>AI-made. Written at night, while you slept.</p>' + (f'<p class="note">{w["short_door"]}</p>' if about.get("door") else "")
                + (f'<h3>{w["short_sources"]}</h3><ol{own}>{sources}</ol>' if sources else "") + f'<p class="go">{more}</p></template>')

    def counter(self, n):
        """The bouncer's clicker (the art director's land.js moves it)."""
        count = self.night["count"]
        if not count or n in (12, 13):
            return ""
        k = count[n - 1] if n < 12 else count[-1] + 2
        return (f'<span class="ct" aria-hidden="true" data-n="{k}"{" data-last" if n == 14 else " data-rounds=" + chr(34) + "1" + chr(34) if n == 11 else ""}>' + "".join(f'<i class="n{d}" data-d="{d}"></i>' for d in f"{k:04d}") + "</span>")

    def wall(self, n, eager=False):
        return self.picture(f"{n:02}-p.webp", f"{n:02}-d.webp", "wall", eager=eager) if self.has(f"{n:02}-p.webp") else ""

    def lettering(self, n, eager=False):
        t = self.tracks[n - 1]
        return self.picture(f"{n:02}-tp.webp", f"{n:02}-td.webp", "tp", t["title"], eager=eager) if self.has(f"{n:02}-tp.webp") else f"<span>{kept(t['title'])}</span>"

    @staticmethod
    def strips(told):
        """What lies on a moving picture comes in short pieces, at most about three lines each, on strips of ground and with air between them; it scrolls past with the thumb."""
        long = lambda x: sum(2 if ord(c) > 0x2e80 else 1 for c in html.unescape(re.sub(r"<[^>]+>", "", x)))  # noqa: E731
        pair = lambda x: re.sub(r" (\S{1,10})$", "\u00a0\\1", x) if long(x) > 34 else x  # no single word alone on the last line  # noqa: E731
        strip = lambda rows: '<div class="s">' + "".join(f"<p{a}><span>{pair(x)}</span></p>" for a, x in rows) + "</div>"  # noqa: E731

        def talk(m):
            groups, rows = [], []
            for x in re.findall(r"<p>(.*?)</p>", m[1], flags=re.DOTALL):
                if rows and (len(rows) > 2 or long("".join(y for _, y in rows)) + long(x) > 72):
                    groups.append(rows)
                    rows = []
                rows.append(("", x))
            return '<div class="dia">' + "".join(strip(g) for g in [*groups, rows]) + "</div>"

        def prose(m):
            attributes, inner = m[1], m[2]
            if attributes or "<" in inner:
                return strip([(attributes, inner)])
            bits = re.split(r"(?<=[.!?…])\s+(?=[A-ZÀ-Ý0-9“„«‘])|(?<=[.!?][”“»’])\s+(?=[A-ZÀ-Ý0-9“„«])|(?<=[。！？])(?=[^”」’])|(?<=[。！？][”」])(?=\S)", inner)
            out, now = [], ""
            for x in bits:
                x = x.strip()
                glue = "" if now and ord(now[-1]) > 0x2e80 else " "
                if now and long(now) + long(x) < 82:
                    now += glue + x
                else:
                    out += [now] if now else []
                    now = x
            return "".join(strip([("", x)]) for x in [*out, now] if x)

        parts = re.split(r'(<div class="dia">.*?</div>)', told, flags=re.DOTALL)
        return "".join(re.sub(r'<div class="dia">(.*?)</div>', talk, x, flags=re.DOTALL) if x.startswith('<div class="dia">') else re.sub(r"<p([^>]*)>(.*?)</p>", prose, x, flags=re.DOTALL) for x in parts)

    def phone(self, text):
        """Track 4: what the phone could tell stands in the phone's own type, and that it is made up stands openly under it. Which paragraph is which, the English text says."""
        cut = lambda x: re.findall(r"<p>.*?</p>", x, flags=re.DOTALL)  # noqa: E731
        p, ref = cut(text), cut(self.paras(self.source["tracks"][3]["note"].strip()))
        k = next((i for i, x in enumerate(ref) if "What your phone could tell" in x), None)
        if k is None or len(p) != len(ref) or k + 2 >= len(p):
            return text
        kind = lambda i: p[i].replace("<p>", '<p class="own">', 1) if "We made these up" in ref[i] else p[i].replace("<p>", '<p class="gap">', 1) if "nothing is known" in ref[i] else p[i]  # noqa: E731
        return "".join(p[:k + 1]) + '<div class="ph">' + "".join(kind(i) for i in range(k + 1, len(p) - 1)) + "</div>" + p[-1]

    def facts(self, lang, n):
        """What is true in a place: the exact bet, its sign, the sources, who says so, what is worth reading."""
        t, w = self.tracks[n - 1], self.ui[lang]
        own = self.own(lang, t["note"], t["exact"], t["imagined"])
        sign, sound, means, why = t["sign"]
        p = t["person"]
        true = " ".join(f'<a href="{esc(u)}" rel="noreferrer">{esc(x)}</a>' if u else esc(x) for x, u in t["true"])
        true = f'<div><h3>{w["true"]}</h3><p{own}>{true}</p></div>' if true else ""
        return f'''<details class="q" id="true-{n}"><summary>{w["is_true"]}</summary><div class="real">{f'<p class="tf"{own}>{esc(self.night["true_first"])}</p>' if self.night["true_first"] else ""}{f'<div><h3>{w["bet"]}</h3><p{own}>{esc(t["exact"] or t["bet"])}</p></div>' if t["exact"] or t["bet_closed"] else ""}<div><h3>{w["sign"]}</h3><p{own}><b lang="zh-Hant">{sign}</b> <b>{esc(sound)}</b>, {esc(means)}. {esc(why)}</p></div>{true}<div><h3>{w["who_says"]}</h3><p{own}><b>{esc(p[0])}</b>, {esc(p[1])}{": " if n == 14 else ", "}{esc(p[2])} <a href="{esc(p[3])}" rel="noreferrer" lang="{w["lang"]}">{w["says"]}</a></p></div>
<div><h3>{w["worth"]}</h3><p{own}><a href="{esc(p[4][2])}" rel="noreferrer">{esc(p[4][0])}</a>, {esc(p[4][1])}</p></div></div></details>'''

    def track(self, lang, n, first=False):
        t, w, b = self.tracks[n - 1], self.ui[lang], self.base(lang)
        place = self.place(t, lang)
        own = self.own(lang, t["note"], t["exact"], t["imagined"])
        sign, sound, means, why = t["sign"]
        told = self.paras(t["note"].strip())
        told = self.phone(told) if n == 4 else told
        filmed = bool(self.content(n).get("wide") or self.content(n).get("tall"))
        if filmed:
            # over a moving picture every line has its own strip of ground
            told = self.strips(told)
        dark = ""
        count = re.findall(r'<div class="s"><p><span>[^<]{1,14}</span></p></div>', told)[-4:] if n == 7 and filmed else []
        if len(count) == 4 and told.endswith("".join(count)):
            # Johannesburg counts: three words on the film, the last one alone on black, and then nothing
            told = told[:-len("".join(count))]
            word = [re.sub(r"<[^>]+>", "", x) for x in count]
            told += "".join(f'<p class="count {css}">{x}</p>' for css, x in zip(("c3", "c2", "c1"), word))
            dark = f'<div class="dark"><div class="nt"{own}><p class="count c0">{word[3]}</p></div></div>'
        story = f'<div class="nt"{own}>{told}</div>'
        film = self.film(lang, n, story)
        shorts = self.shorts(lang, n)
        # the row of what is here, only what is really here
        parts = [(f"film-{n}", w["c_film"], film), (f"ticket-{n}", w["c_ticket"], n < 14), (f"essay-{n}", w["c_essay"], t["essay"]), (f"true-{n}", w["c_true"], True), (f"place-{n}", w["c_place"], True), (f"shorts-{n}", w["c_clips"], shorts)]
        toc = "".join(f'<li><a href="#{i}">{x}</a></li>' for i, x, there in parts if there)
        facts = self.facts(lang, n)
        end = ""
        if n == 14:
            rows = "".join(f'<li data-n="{x["n"]}" hidden><a href="{b}{x["n"]}/"><b>{esc(self.place(x, lang))}</b> <span lang="en">{kept(x["title"])}</span></a></li>' for x in self.tracks)
            end = f'''<section class="loved" hidden><h2>{w["loved_these"]}</h2><ul>{rows}</ul></section><section class="light"><h2>{w["light_h"]}</h2><p>{w["light_text"]}</p><button class="look" type="button" hidden>{w["light_go"]}</button></section><section class="once-more"><h2>{w["after_all"]}</h2>{self.ticket(lang, 0).replace('data-state="whole">', 'data-state="whole" data-uid="last">', 1).replace('decoding="async"', 'loading="lazy" decoding="async"', 1)}</section>'''
        else:
            end = f'''<p class="nx"><a class="next" href="{b}{n + 1}/"{own}>{esc(t["next"]) if t["next"] else w["next"].format(place=esc(self.place(self.tracks[n], lang)))}</a></p><p class="ends"><a href="{b}{n - 1 if n > 1 else "stay-close"}/">← {esc(self.place(self.tracks[n - 2], lang)) if n > 1 else w["start"]}</a><a href="{b}{n + 1}/">{esc(self.place(self.tracks[n], lang))} →</a></p>'''
        return f'''<section class="tr t{n:02} stop{"" if self.wall(n) else " plain"}" id="track-{n}" data-n="{n}" data-stop="{n}">{self.wall(n, first)}<div class="in top">
<div class="hd"><h2 class="ti" lang="en">{self.lettering(n, first)}</h2>
<div class="wh-row"><p class="wh"><span><b>{esc(place)}</b>, <a href="#place-{n}">{esc(t["club"])}</a></span></p>{self.acts(lang, n)}</div>
<p class="by-line">{w["by_line"].format(n=n)}</p>
{self.press(lang, n)}
{self.counter(n)}</div></div>
<nav class="toc" aria-label="{w["on_page"]}"><ul>{toc}</ul></nav>
{film or f'<div class="in told">{story}</div>'}{dark}{self.film_end(lang, n)}<div class="deep"><div class="in mid"><div class="bold-after" data-n="{n}"></div></div></div>
<div class="deep"><div class="in last" id="ticket-{n}">{self.ticket(lang, n)}</div></div><div class="bold" data-n="{n}"></div>
<div class="deep"><div class="in tru">{self.drawer(lang, n, t["essay"], facts)}{self.place_block(lang, n)}
<p class="sign-word"{own}><b lang="zh-Hant">{sign}</b> {esc(means)}. {esc(why)}</p><p class="made-up">{esc(t["imagined"])}</p>
{shorts}{end}</div></div></section>
'''

    def eyes(self, lang):
        """The last picture of the night: a dot to look at, and what stays when the page turns bright (ticket.js, look)."""
        w = self.ui[lang]
        return f'<dialog class="eyes" aria-label="{w["light_h"]}"><img src="/assets/night/eyes.webp" width="760" height="760" loading="lazy" alt=""><i></i><button type="button">{w["close"]}</button></dialog>\n'

    def nights(self, lang):
        """What the window of the Shorts says about each night: where it is, its topics, and the way back to it. 0 is the opening."""
        w, out = self.ui[lang], []
        topics = json.loads((HERE / "topics.json").read_text(encoding="utf-8")) if (HERE / "topics.json").exists() else {}
        for n in range(15):
            t = self.tracks[n - 1] if n else {}
            place = self.place(t, lang) if n else "2027"
            name = "2027" if not n else place if n == 1 else t["club"]
            out.append({"name": name, "where": place if n < 2 else f"{place}, {t['club']}", "place": place,
                        "back": w.get(f"back_{n}", w["back_to"].format(name=name)), "tags": " ".join(topics.get(str(n), {}).get(lang, [])), "shorts": len(self.content(n).get("shorts", []))})
        return out

    def view(self, lang):
        """The window of the Shorts: one night's Shorts below one another, one to a screen, as on Hard Felt (shorts.js and style.css there). night.js fills it."""
        w = self.ui[lang]
        sign = lambda css, name, box, paths, more="": f'<button type="button" class="short-btn {css}" aria-label="{name}"{more}><svg viewBox="{box}" aria-hidden="true">{paths}</svg>'  # noqa: E731
        step = lambda css, path: f'<button class="cv-go {css}" type="button"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="{path}"/></svg></button>'  # noqa: E731
        return (f'<dialog class="clip-view" aria-label="{w["clips"]}" tabindex="-1"><div class="cv-top"><button class="cv-back" type="button"></button><p class="cv-where"><b></b><i></i><span aria-live="polite"></span></p>'
                f'<button class="cv-close" type="button" aria-label="{w["close"]}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M19 5 5 19"/></svg></button></div><div class="cv-stream" tabindex="-1"></div>'
                + step("cv-prev", "M5 15.5 12 8.5l7 7") + step("cv-next", "M5 8.5l7 7 7-7")
                + '<template class="cv-item"><article class="short"><div class="short-frame"><video muted playsinline preload="none"></video>'
                f'<button type="button" class="short-play" aria-label="{w["short_play"]}" hidden><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg></button>'
                f'<div class="short-band"><i class="short-line" aria-hidden="true"></i><p class="short-kicker"></p><div class="short-actions">'
                + sign("short-like", w["short_like"], "0 0.5 24 24", '<path d="M12 20.5s-7.5-4.6-9.2-9.4C1.6 7.6 4 4.5 7.3 4.5c2 0 3.6 1.1 4.7 2.7 1.1-1.6 2.7-2.7 4.7-2.7 3.3 0 5.7 3.1 4.5 6.6-1.7 4.8-9.2 9.4-9.2 9.4z"/>', ' aria-pressed="false"') + '<span class="short-count"></span></button>'
                + '<div class="short-share">' + sign("share-go", w["short_share"], "0 0 24 24", '<path d="M12 3v12M7.5 7.5 12 3l4.5 4.5M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7"/>') + "</button>"
                f'<div class="share-fallback" hidden><button type="button" class="share-copy" data-done="{w["short_copied"]}">{w["short_copy"]}</button><a class="share-mail" href="mailto:">{w["short_mail"]}</a><a class="share-sms" href="sms:">{w["short_sms"]}</a></div></div>'
                + sign("short-sound", w["short_sound"], "0.8 0 24 24", '<path d="M4 9h4l5-4v14l-5-4H4z"/><path class="wave" d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/><path class="mute" d="M16 9l6 6M22 9l-6 6"/>', ' aria-pressed="false"') + "</button>"
                + sign("short-more", w["short_info"], "0 0 24 24", '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/>', ' aria-expanded="false" aria-controls="short-sheet"') + "</button></div></div></div></article></template>"
                f'<template class="cv-last"><article class="short cv-end"><div><h2></h2><button class="cv-on" type="button"></button><button class="cv-back" type="button"></button><a href="{HARD_FELT}{self.base(lang)}shorts/" target="_blank" rel="noopener">{w["short_all"]}</a></div></article></template>'
                f'<div class="short-sheet" id="short-sheet" role="group" tabindex="-1" aria-label="{w["short_info"]}" hidden><button type="button" class="short-sheet-close" aria-label="{w["close"]}"><span aria-hidden="true">×</span></button><div class="short-text"></div></div></dialog>\n')

    def cover(self, lang):
        w, b = self.ui[lang], self.base(lang)
        own = self.own(lang, self.night["intro"])
        # one sentence of the opening essay, and the way to it: the essay itself stands behind the breakfast
        first = re.sub(r"<[^>]+>", "", (re.search(r"<p[^>]*>(.*?)</p>", self.night["intro"], flags=re.DOTALL) or ["", ""])[1])
        ticket = self.ticket(lang, 0)
        # on the cover: what it is, then the music, then the way to tear the ticket
        tear = re.search(r'<p class="admits">.*?</p>', ticket, flags=re.DOTALL)[0]
        ticket = ticket.replace(tear, "")
        tear = re.sub(r'<span class="tk-word">.*?</span>', f'<span class="tk-word">{w["ticket_free"]}</span>', tear)
        return f'''<section class="tr t00 plain stop" id="start" data-n="0" data-stop="stay-close"><div class="in">
<h1 class="sr" lang="en">{TITLE}</h1>
{ticket}
<p class="by-line">{w["cover_line"]}</p>
{self.press(lang, 0)}
<p class="ways-on"><a href="{b}play/">{w["watch"]}</a></p>
<p class="where big">{esc(w["pitch"])}</p>
{tear}
<p class="to-2027"><a href="{b}2027/"{own}>{first}</a></p>
{self.acts(lang, 0)}
</div></section>
'''

    def list(self, lang):
        """All tracks: where on Earth they are, and one line for each."""
        w, b = self.ui[lang], self.base(lang)
        rows = ""
        for t in self.tracks:
            club = t["place"] if t["n"] == 1 else t["club"].replace(" Upstairs", "")
            where = w["pacific"] if t["n"] == 1 else self.place(t, lang)
            rows += (f'<li class="l{t["n"]:02}" data-n="{t["n"]}"><a href="{b}{t["n"]}/"><i>{t["hour"]}</i><span lang="en">{esc(club)}<small>{t["n"]}. {kept(t["title"])}</small></span><em>{esc(where)}</em></a></li>')
        note = (self.night["site"] if not self.own(lang, self.night["site"].get("list", "")) else {}).get("list") or w["lineup_note"]
        return f'''<section class="lu lineup stop" id="list" data-n="0" data-stop="list"><h2>{w["all"]}</h2>{self.globe(lang)}<ol>{rows}</ol><p>{esc(note)}</p></section>
'''

    def drawn(self, name, alt):
        return self.picture(f"{name}-tp.webp", f"{name}-td.webp", "tp", alt) if self.has(f"{name}-tp.webp") else f"<span>{esc(alt)}</span>"

    def above(self, name):
        return self.picture(f"{name}-p.webp", f"{name}-d.webp", "top") if self.has(f"{name}-p.webp") else ""

    def opening(self, lang):
        """2027 will be ten years long: what the whole set stands on."""
        own = self.own(lang, self.night["intro"])
        # the orange field is the short essay; behind it only the whole one, on a press
        whole = re.search(r'<details class="whole">.*</details>', self.essay(lang, 0, self.night["opening"]), flags=re.DOTALL)
        whole = f'<div class="long" id="essay-0">{whole[0]}</div>' if whole else ""
        head = f'<div class="up">{self.above("x1")}<div class="w"><h2 class="ti">{self.drawn("x1", "The year with ten years in it")}</h2></div></div>'.replace(' loading="lazy"', "")  # the first screen
        return f'''<section class="es stop" id="y2027" data-n="0" data-stop="2027">{head}<div class="w col"{own}>{self.night["intro"]}</div>
<div class="w">{whole}</div>{self.film(lang, 0)}{self.shorts(lang, 0)}</section>
'''

    def goat(self, lang):
        w, night = self.ui[lang], self.night
        own = self.own(lang, night["goat"][1])
        sources = ("；" if lang == "zh" else ", ").join(f'<a href="{esc(u)}" rel="noreferrer">{esc(x)}</a>' for x, u in night["goat_sources"])
        return f'''<section class="gt" id="goat"{own}>{self.above("x2")}<div class="w"><h2 class="gh">{esc(night["goat"][0])}</h2><div class="nt">{self.paras(night["goat"][1])}</div><details class="q"><summary>{w["is_true"]}</summary><p>{w["goat_true"]}</p><p>{sources}</p></details></div></section>
'''

    def about(self, lang):
        """How it was made, on blue copier paper: who made this, whether the clubs know, the evening itself, every bet and when it is settled."""
        w, night, b = self.ui[lang], self.night, self.base(lang)
        own = self.own(lang, night["made_foot"], *(x for k, x in night["site"].get("about", []) if isinstance(x, str) and k == "p"))
        made = "".join(f'<li><time>{esc(a)}</time><p class="q0">{esc(q)}</p><p class="a0">{esc(c)}</p></li>' for a, q, c in night["made"])
        making = night.get("making", "").strip()
        out, clubs, skip, heads = "", False, False, 0
        # what a line is, its English original says
        for (_, ref), (kind, x) in zip(self.source["site"].get("about", []), night["site"].get("about", [])):
            if kind == "h":
                clubs, skip = "clubs know" in ref, False
                heads += 1
                out += ("</div></details>" if heads > 3 else "") + (f"<h3>{esc(x)}</h3>" if heads < 3 else f'<details class="q"><summary>{esc(x)}</summary><div class="real">')
            elif kind == "fold":
                if "chat" in ref:
                    out += f'<details class="q"><summary>{esc(x)}</summary><p class="hw">{esc(night["made_head"])}</p><ol class="log">{made}</ol></details>{making}'
            elif kind == "ol":
                out += "<ol>" + "".join(f"<li>{y}</li>" for y in x) + "</ol>"
            else:
                if clubs and night["links"].get("clubs_told"):
                    x = re.sub(r"^\w+[.。]", esc(night["links"]["clubs_told_text"]), x)
                clubs = False
                out += f"<p>{x}</p>"
        # the one who counts, and the small ones
        figures = "".join(f'<img src="/assets/night/art/{f}.webp" width="{size(self.art / (f + ".webp"))[0]}" height="{size(self.art / (f + ".webp"))[1]}" loading="lazy" alt="{a}">'
                          for f, a in (("fig-guardrail", "Guardrail, the bouncer: very large, black coat, tall black hat, a clicker in his hand"), ("fig-broom", ""), ("fig-glass", ""), ("fig-plate", "")) if self.has(f + ".webp"))
        figures = f'<div class="figures">{figures}</div>' if figures else ""
        out += ("</div></details>" if heads > 2 else "") + self.numbers(lang, folded=True)
        # every bet, and by when it is settled
        bets = "".join(f'<li><a href="{b}{t["n"]}/#true-{t["n"]}"><i>{t["n"]}</i><span><b>{esc(t["bet"])}</b> {esc(t["exact"])}</span></a></li>' for t in self.tracks if t["exact"])
        bets = f'<details class="q"><summary>{"All the bets, exactly" if lang == "en" else w["bet"]}</summary><ol class="bets">{bets}</ol></details><p><a target="_blank" href="{b}bets/">{w["bets_h"]}</a></p>'
        if lang in self.press_words:
            bets += f'<p><a target="_blank" href="{b}press/">{self.press_words[lang]["h"]}</a></p>'
        return f'''<section class="md ab stop" id="about" data-n="0" data-stop="about"><div class="w"><p class="aw"{own}>{esc(night["afterword"])}</p><h2>{w["tab_about"]}</h2>{figures}<div class="ab-in"{own}>{out}{bets}<p class="foot-note">{esc(night["made_foot"])}</p></div>
<div class="own"><p>{w["forget_text"]}</p><button class="forget" type="button" hidden>{w["forget"]}</button>{self.turn(lang)}</div>{self.acts(lang, 0)}</div></section>
'''

    def stage(self, lang):
        """The whole set as a film, over the page: one moving picture after the other, the name of each for a few seconds, the controls on a tap.
        Its pictures are those of the page below, borrowed by night.js."""
        w = self.ui[lang]
        ticks = "".join(f'<path d="M{m / self.media["length"] * 1000:.1f} 0v8"/>' for m in self.media["marks"][1:])
        return f'''<section class="stage" aria-label="{w["play_all"]}" hidden><div class="st-pic"></div><button class="st-tap" type="button" aria-label="{w["show_ctl"]}"></button>
<div class="st-first"><p class="door" hidden></p><button type="button" data-play="film" aria-pressed="false"><span><b>{w["play_all"]}</b><small class="more"></small></span></button></div>
<div class="st-ctl"><div class="st-line"><svg viewBox="0 0 1000 8" preserveAspectRatio="none" aria-hidden="true">{ticks}</svg><input type="range" min="0" max="{int(self.media["length"])}" step="1" value="0" aria-label="{w["seek"]}"></div>
<p class="st-say"></p><div><button class="st-prev" type="button">{w["prev_track"]}</button><button class="st-play" type="button">{w["pause"]}</button><button class="st-next" type="button">{w["next_track"]}</button></div>
<div><button class="st-full" type="button" hidden>{w["full_go"]}</button><button class="st-leave" type="button">{w["full_page"]}</button></div></div>
</section>
'''

    HELD = "in ten years like 2025"  # the bet on the ten years themselves waits for Helmut's own odds: links.json, "ten_years": a number

    def bets_shown(self, essay):
        """The bets of an essay that may be shown today."""
        theirs = self.night["links"].get("ten_years")
        his = lambda claim: self.HELD in claim or ("METR" in claim and "AI Futures" in claim and "2028" in claim)  # names and the year are the same in every language
        return [x | ({"helmut": theirs} if his(x["claim"]) else {}) for x in (essay.get("whole") or {}).get("bets", []) if x["claim"] and (theirs or not his(x["claim"]))]

    def bets(self, lang, only=None):
        """The fifteen bets on a page of their own. /bets/8/ is the same page, opened at bet 8 and with its card."""
        self.use(lang)
        w, b = dict(self.ui[lang]), self.base(lang)
        if self.night["links"].get("ten_years"):
            w["bets_h"] = w["bets_h16"]
        sure = lambda x: w["bets_both"].format(p=x["probability"], q=x["helmut"]) if x.get("helmut") else w["bets_sure"].format(p=x["probability"]) + "."  # noqa: E731
        own = self.own(lang, *(x["claim"] for x in (self.tracks[7]["essay"].get("whole") or {"bets": []})["bets"]))
        rows = ""
        # who was sent one bet meets that one first
        for n in ([only] if only is not None else []) + [k for k in range(15) if k != only]:
            essay = self.night["opening"] if not n else self.tracks[n - 1]["essay"]
            whole, short = essay.get("whole"), essay.get("extract")
            if not whole:
                continue
            duel = re.search(r'<div class="duel">.*?</div></div>', self.camps(short)[0], flags=re.DOTALL) if short else None
            if duel:  # two names on one side: "Emily Pfeiffer and Sucharita Kodali"
                duel = [re.sub(r"(?<=<h3>)([^<]*) and ([^<]*)(?=</h3>)", lambda m: m[1] + {"de": " und ", "fr": " et ", "zh": " 和 "}.get(lang, " and ") + m[2], duel[0])]
            theirs = {x["settled_by"]: y["settled_by"] for x, y in zip(whole["bets"], (essay.get(f"whole_{lang}") or whole)["bets"]) if y["settled_by"]}  # who decides, in the words of the translation
            claims = "".join(f'<li><p><b>{sure(x)}</b> <span{own}>{esc(x["claim"])}</span></p>'
                             + (f'<p class="small">{w["bets_judge"]}: <span{own}>{linked(theirs.get(x["settled_by"], x["settled_by"]))}</span>' if x["settled_by"] else '<p class="small">')
                             + (f'<i>{w["bets_none"]}: <span{own}>{esc(x["if_silent"])}</span></i>' if x["if_silent"] else "") + "</p></li>" for x in self.bets_shown(essay))
            where = f"{b}{n}/#essay-{n}" if n else f"{b}2027/#essay-0"
            plain = f'<p class="betl"{own}>{esc(self.tracks[n - 1]["bet"])}</p>' if n and not self.tracks[n - 1]["bet_closed"] else ""
            rows += (f'<li id="bet-{n}" class="t{n:02}"><h2{own}>{esc(whole["title"])}</h2>{plain}<ol>{claims}</ol>'
                     + (f'<h3>{w["bets_two"]}</h3><div{own}>{duel[0]}</div>' if duel else "") + f'<p><a href="{where}">{w["bets_essay"]}</a> <a href="{b}bets/{n}/">#{n}</a></p></li>')
        t = self.night["opening"] if not only else self.tracks[only - 1]["essay"] if only else None
        whole = (t or {}).get("whole") or {}
        title = f'{w["bets_h"]} · {TITLE}' if only is None else f'{whole.get("title", "")} · {w["bets_h"]}'
        line = (f'{w["set_by"]} {w["bets_top"]}' if only is None else " ".join(f'{x["claim"]} {sure(x)}' for x in self.bets_shown(t or {})[:1]))
        path = "bets/" if only is None else f"bets/{only}/"
        head = self.head(lang, path, title, line, f"assets/night/card-{only or 0}.jpg")
        head = re.sub(r'<script src="[^"]+" defer></script>\n?', "", head)
        return "".join([head, "<body>\n", f'''<main id="main" class="bets-page"><p><a href="{b}stay-close/">{w["bets_back"]}: <span lang="en">{TITLE}</span></a></p>
<h1>{w["bets_h"]}</h1><p class="where big">{w["bets_top"]}</p><ol class="bets-list">{rows}</ol><p class="where bets-how">{w["bets_how"]}</p></main>
''', self.foot(lang), "</body>\n</html>\n"])

    def told(self, lang, key):
        """A text its writer has given in English and German; in the other languages from the memory, once all of it is there."""
        given = self.night.get(key, {})
        if lang in given:
            return given[lang]
        lines = [x for x in given.get("en", "").split("\n") if re.search(r"[a-z]{3}", x)]
        return "" if any(x in self.missing for x in lines) else given.get("own", "")

    def numbers(self, lang, folded=False):
        """How it was made, in numbers: one block, taken out by links.json, "numbers": false."""
        text = about.press_numbers(lang)  # the numbers of the page about the making: one source
        if not text or not self.night["links"].get("numbers", True):
            return ""
        title, _, rest = text.partition("\n")
        body, title = blocks(rest), esc(title.strip("* "))
        return f'<details class="q numbers" id="numbers"><summary>{title}</summary><div class="real">{body}</div></details>' if folded else f'<section class="numbers" id="numbers"><h2>{title}</h2>{body}</section>'

    def press_page(self, lang):
        """For people who write about it. English and German."""
        self.use(lang)
        w, ui, b = self.press_words[lang], self.ui[lang], self.base(lang)
        folder = "/assets/night/press"
        files = self.media.get("press", {})
        clock = lambda s: f"{int(s // 60)}:{int(s % 60):02}"  # noqa: E731
        plain = "\n".join(f"{clock(self.media['marks'][t['n'] - 1])} {t['n']}. {t['title']} ({self.place(t, lang)})" for t in self.tracks)
        shots = "".join(f'<li><img src="{folder}/{x["file"]}-s.webp" width="{x["w"]}" height="{x["h"]}" loading="lazy" alt="{esc(x["alt"])}"><p>{esc(x["caption"].get(lang, x["caption"]["en"]))} {w["made"]}</p>'
                        f'<p><a href="{folder}/{x["file"]}.jpg" download>{w["get"]} ({x["size"]})</a></p></li>' for x in files.get("pictures", []))
        clip = files.get("clip", [])
        film = (f'<section><h2>{w["clip_h"]}</h2><video controls playsinline preload="none" poster="{folder}/ten.jpg" src="/media/night/press-{clip[0]}.mp4"></video><p>{w["clip"]}</p><p>'
                + " ".join(f'<a href="/media/night/press-{k}.mp4" download>{w["get"]} ({w[name]})</a>' for k, name in (("ten", "wide"), ("ten-square", "square"), ("ten-tall", "tall")) if k in clip) + "</p></section>") if clip else ""
        stand = len(self.media.get("stand_in", []))
        note = f'<p class="small">{w["list_note"].format(n=stand)}</p>' if stand else ""
        head = self.head(lang, "press/", f'{w["h"]} · {TITLE}', w["sentence"], "assets/night/card-0.jpg")
        head = re.sub(r'<script src="[^"]+" defer></script>\n?', "", head).replace("</head>", '<script src="/press.js" defer></script>\n</head>')
        return "".join([head, "<body>\n", f'''<main id="main" class="bets-page press"><p><a href="{b}stay-close/">{ui["bets_back"]}: <span lang="en">{TITLE}</span></a></p>
<h1>{w["h"]}</h1><p class="where big">{w["sentence"]}</p>{blocks(self.told(lang, "pitch"))}
<section><h2>{w["facts_h"]}</h2><ol class="facts">{"".join(f"<li>{esc(x)}</li>" for x in w["facts"])}</ol></section>
<section><h2>{w["pictures_h"]}</h2><p>{w["use"]}</p><ul class="shots">{shots}</ul></section>
{film}<section><h2>{w["list_h"]}</h2>{note}<pre id="tracks" lang="en">{esc(plain)}</pre><button type="button" class="copy" data-copied="{w["copied"]}" hidden>{w["copy"]}</button></section>
{self.numbers(lang)}<section><p class="where big">{w["write"]} <a href="mailto:hello@latent-heinzels.com">hello@latent-heinzels.com</a></p></section></main>
''', self.foot(lang), "</body>\n</html>\n"])

    def bets_data(self):
        self.use("en")
        out = []
        for n in range(15):
            essay = self.night["opening"] if not n else self.tracks[n - 1]["essay"]
            if whole := essay.get("whole"):
                out.append({"n": n, "question": whole["title"], "bet": self.tracks[n - 1]["bet"] if n else "", "sides": (essay.get("extract") or whole)["sides"], "bets": self.bets_shown(essay),
                            "url": SITE + real(f"/bets/{n}/"), "essay": SITE + real(f"/{n}/#essay-{n}" if n else "/2027/#essay-0")})
        return {"title": self.ui["en"]["bets_h16" if self.night["links"].get("ten_years") else "bets_h"], "from": TITLE, "bets": out}

    def pages(self):
        for lang in LANGS:
            if lang in self.press_words:
                yield f"{self.base(lang)}press/", self.press_page(lang)
            yield f"{self.base(lang)}bets/", self.bets(lang)
            for n in range(15):
                yield f"{self.base(lang)}bets/{n}/", self.bets(lang, n)
            yield f"{self.base(lang)}0/", self.page(lang, "2027")  # the essays call the opening one number 0
            for start in ("stay-close", *(("explore", "list") if SIMPLE else ()), "2027", "about", "play", *map(str, range(1, 15))):
                yield f"{self.base(lang)}{start}/", self.page(lang, start)
            for part in about.PARTS if SIMPLE else ():
                yield f"{self.base(lang)}about/{part}/", about.page(self, lang, part)


PREVIEW = bool(os.environ.get("NIGHT_DRAFTS"))
MIDNIGHT = PREVIEW  # /midnight/ and its line on the start page: only at the private address until Helmut has seen it. Then: True, and "midnight": "midnight/" in addresses.json and home/albums.json
GOOGLE = {"script-src 'self'": "script-src 'self' https://www.googletagmanager.com", "img-src 'self' data:": "img-src 'self' data: https://www.googletagmanager.com https://*.google-analytics.com https://*.analytics.google.com",
          "connect-src 'self'": "connect-src 'self' https://www.googletagmanager.com https://*.google-analytics.com https://*.analytics.google.com"}


class Simple(Night):
    """The calm page (NIGHT_SIMPLE=1): a painted sign, a film with its story, one card, the next place. The same texts, films and music as the long page;
    the essay on the year and About are pages of their own. simple.css and simple.js take the place of the tickets, the globe and the bouncer's games."""

    SENTENCE = re.compile(r"(?<=[.!?…])\s+(?=[A-ZÀ-Ý0-9“„«‘])|(?<=[.!?][”“»’])\s+(?=[A-ZÀ-Ý0-9“„«])|(?<=[。！？])(?=[^”」’])|(?<=[。！？][”」])(?=\S)")
    BILL = ("q 1", "a 1", "q −1", "a 0", "q", "a 1", "q", "a", "q", "a", "q", "a 0")  # who asks stands on the left, who answers on the right; the amounts are people

    def __init__(self, media):
        super().__init__(media)
        for lang, words in json.loads((HERE / "simple.json").read_text(encoding="utf-8")).items():
            self.ui[lang] |= words
        self.topics, self.authors = (json.loads((HERE / f).read_text(encoding="utf-8")) for f in ("topics.json", "authors.json"))

    # "what you do on these pages stays in your own browser", "nothing stored about visitors": not true for whoever says yes to the question of Analytics.
    PROMISE = {"en": (r"(We know nothing about you): what you do on these pages stays in your own browser\.", r", nothing stored about visitors\."), "de": (r"(Wir wissen nichts über dich): [^.]*Browser\.", r", über Besucher wird nichts gespeichert\."),
               "fr": (r"(Nous ne savons rien de toi) ?: [^.]*navigateur\.", r", rien d[’']enregistré sur les visiteurs\."), "zh": (r"(我们对你一无所知)：[^。]*浏览器里。", r"，不保存访客的任何信息。")}

    def use(self, lang):
        super().use(lang)
        note = self.tracks[3]["note"]
        first, second = self.PROMISE[lang]
        stop = "。" if lang == "zh" else "."
        if "own" in self.spoken[lang][0].get("mended", ""):
            return
        self.tracks[3]["note"], k = re.subn(first, r"\1" + stop, note)
        if not k:
            raise SystemExit(f"{lang}: the promise in Shanghai's story reads differently now: {[x for x in note.split(chr(10)) if len(x) > 80][-2:]}")
        self.spoken[lang][0]["mended"] = "own"
        if lang in self.press_words:
            facts = [re.sub(second, stop, x) for x in self.press_words[lang]["facts"]]
            if facts == self.press_words[lang]["facts"]:
                raise SystemExit(f"{lang}: the promise in the press facts reads differently now")
            self.press_words[lang] = self.press_words[lang] | {"facts": facts}

    @staticmethod
    def without(page, *patterns):
        """The parts of the long page that this one does not have. Each has to be there: a change of the long page is noticed here."""
        for pattern in patterns:
            page, found = re.subn(pattern, "", page, flags=re.DOTALL)
            if not found:
                raise SystemExit(f"simple page: nothing to take out for {pattern}")
        return page

    TICKET = {"en": r"\btickets?\b", "de": r"\b(?:Eintritts)?karten?\b", "fr": r"\bbillets?\b", "zh": r"双人票|张票|票就|撕票"}  # the ticket for two is not on this page

    def no_ticket(self, lang, page):
        """About and the press page without the ticket for two: the sentence goes, with it a line of the chat or a question that was only about it."""
        word = re.compile("|".join({self.TICKET["en"], self.TICKET[lang]}), re.IGNORECASE)
        head, main, foot = re.split(r"(<main.*</main>)", page, maxsplit=1, flags=re.DOTALL)
        main = re.sub(r"<p><b>[^<]*</b>((?:(?!</p>).)*)</p>", lambda m: "" if word.search(m[1]) else m[0], main, flags=re.DOTALL)
        join = "" if lang == "zh" else " "
        said = lambda x: x if x.startswith("<") or not word.search(x) else join.join(y for y in self.sentences(x) if not word.search(y))  # noqa: E731
        main = re.sub(r" (?:alone )?with his ticket", " alone", main)
        main = "".join(said(x) for x in re.split(r"(<[^>]+>)", main))
        main = re.sub(r"<li><time>[^<]*</time><p class=\"q0\">[^<]*</p><p class=\"a0\">\s*</p></li>|<li>\s*</li>|<p>\s*</p>", "", main)
        return head + main + foot

    def about(self, lang):
        return self.no_ticket(lang, f"<main>{super().about(lang)}</main>")[6:-7]

    def press_page(self, lang):
        page = self.no_ticket(lang, super().press_page(lang))
        return page.replace(f'<h2>{self.press_words[lang]["facts_h"]}</h2>', f'<h2>{self.ui[lang]["facts"]}</h2>')

    def data(self, lang):
        block = json.loads(super().data(lang))
        for track, t in zip(block["tracks"], self.tracks, strict=True):  # two of the fourteen are in Berlin: on the globe they say which
            track["name"] = f'{track["place"]}, {t["club"]}' if t["n"] in (8, 14) else track["place"]
            track |= {"club": t["club"], "hour": t["hour"], "short": self.ui[lang]["pacific"] if t["n"] == 1 else t["club"].replace(" Upstairs", ""), "tags": self.topics[str(t["n"])][lang], "gaps": self.content(t["n"]).get("gaps", []), "off": re.search(r">([^<]+)</span>", self.offset(lang, t["n"]))[1]}
        block["stops"] |= {f"play/{t['n']}": list(self.preview(lang, f"play/{t['n']}")) for t in self.tracks}
        for k in ("stays", "mine", "yours", "yours_name", "torn", "message", "message_name", "hear_half", "give", "give_to", "to", "who", "given_away", "copied", "copied_still"):
            block["words"].pop(k, None)  # the ticket's own words
        block["words"] |= {k: self.ui[lang][k] for k in ("like_place", "like_set", "share_night", "share_breakfast", "share_set")}
        block["words"] |= {k: self.ui[lang][k] for k in ("now", "in_berlin", "short_sound", "play_set", "set_short", "play_from", "full_on", "full_off")}
        return json.dumps({"simple": 1} | block, ensure_ascii=False, separators=(",", ":")).replace("</", "<\\/")

    def large_globe(self, lang):
        w, b = self.ui[lang], self.base(lang)
        names = "".join(f'<li data-n="{t["n"]}"><a href="{b}{t["n"]}/"><span>{esc(self.place(t, lang))}{", " + esc(t["club"]) if t["n"] in (8, 14) else ""}</span>{self.offset(lang, t["n"])}</a></li>' for t in self.tracks)
        return (f'<dialog class="gl-big" aria-label="{w["menu_globe"]}"><button class="gl-close cross" type="button" aria-label="{w["close"]}">{self.CROSS}</button>'
                f'<div class="globe" data-n="1" data-calm data-large><canvas tabindex="0" role="img" aria-label="{w["globe_say"]}"></canvas></div><ol>{names}</ol></dialog>\n')

    def head(self, *a):
        page = self.without(super().head(*a), r'<script src="/ticket.js[^>]*></script>\n')
        page = re.sub(r'<link rel="stylesheet" href="/bold.css[^>]*>\n|<script src="/bold.js[^>]*></script>\n?', "", page)
        sheet, script, film = (f"{f}{self.v.get(f, '')}" for f in ("simple.css", "simple.js", "watch.js"))
        if re.fullmatch(r"([1-9]|1[0-4])/", a[1]):  # /13/?t=93 is the movie at this second: before anything is drawn, so without defer
            page = page.replace('<meta name="theme-color"', f'<script src="/second.js{self.v.get("second.js", "")}" data-to="{self.base(a[0])}play/{a[1]}"></script>\n<meta name="theme-color"', 1)
        if a[1] == "2027/":
            page = page.replace("</head>", f'<script src="/number.js{self.v.get("number.js", "")}" defer></script>\n</head>')
        page = page.replace("</head>", f'<link rel="stylesheet" href="/nudge.css{self.v.get("nudge.css", "")}">\n<script src="/nudge.js{self.v.get("nudge.js", "")}" defer></script>\n<link rel="stylesheet" href="/scroll.css{self.v.get("scroll.css", "")}">\n<script src="/scroll.js{self.v.get("scroll.js", "")}" defer></script>\n</head>')  # who points to Play
        return page.replace("</head>", f'<link rel="stylesheet" href="/{sheet}">\n<script src="/seek.js{self.v.get("seek.js", "")}" defer></script>\n<script src="/{script}" defer></script>\n<script src="/{film}" defer></script>\n<script src="/roll.js{self.v.get("roll.js", "")}" defer></script>\n<link rel="stylesheet" href="/last.css{self.v.get("last.css", "")}">\n<script src="/last.js{self.v.get("last.js", "")}" defer></script>\n</head>')

    def preview(self, lang, key):
        if key.startswith("play/"):  # the film, from this track on
            title, line = super().preview(lang, key[5:])
            return f'{self.ui[lang]["movie"]}: {title}', line
        w = self.ui[lang]
        space = "" if lang == "zh" else " "
        if key in ("explore", "list"):  # two places of the start with an address of their own, to be shared (the owner, 23 December 2026)
            return (f'{w["year_line"]}{space}{w["close_line_"]}', space.join((w["count_line"], w["art_line"]))) if key == "explore" else (w["list_title"], w["list_line"])
        title, line = super().preview(lang, key)
        return title, space.join((w["year_line"], w["close_line_"], w["count_line"], w["art_line"])) if key == "stay-close" else line

    def bar(self, lang, page, n):
        page_ = self.without(super().bar(lang, page, n), r'<dialog class="share-box".*?</dialog>\n', r'<nav class="m-here".*?</nav>\n', r'<p class="to-globe">.*?</p>\n', r'<button class="show-all".*?</button>',
                            r'<a href="[^"]*play/">[^<]*</a>(?=</nav>)').replace(f'<h3>{self.ui[lang]["all"]}</h3>', f'<h3><a href="{self.base(lang)}list/">{self.ui[lang]["all"]}</a></h3>', 1).replace("</nav>\n</section>", f"</nav>\n{self.hands(lang, n, ' nb-hands', True)}{self.two(lang, n or 1)}\n</section>", 1).replace('<div class="m-more"><button class="share" type="button">' + self.ui[lang]["share"] + "</button>", '<div class="m-more">' + self.hands(lang, n, " m-hands", True), 1).replace(f'<div class="all-top"><h2>{self.ui[lang]["menu"]}</h2><button type="button">{self.ui[lang]["close"]}</button>', f'<div class="all-top"><h2>{self.ui[lang]["menu"]}</h2><button class="cross" type="button" aria-label="{self.ui[lang]["close"]}">{self.CROSS}</button>', 1).replace('<div class="nb-line" aria-hidden="true"><i></i></div>', self.seek(lang, " nb-line"), 1)
        # Three groups: the set and its two ways; this night, on the colour of its card (night.js paints it); the site.
        piece = lambda rx: re.search(rx, page_, flags=re.DOTALL)[0]  # noqa: E731
        w, play, two = self.ui[lang], piece(r'<button class="nb-play".*?</button>'), piece(r'<div class="two".*?</div>')
        away, hands, menu = piece(r'<a class="nb-away".*?</a>'), piece(r'<div class="hands nb-hands">.*?</div>'), piece(r'<a class="nb-menu".*?</a>')
        where = piece(r'<div class="nb-where".*?</div>')
        there = away.replace("></a>", f'><span class="aw-long"></span><span class="aw-short" aria-hidden="true"><span>{w["go_there"]}</span><svg viewBox="0 0 28 16"><path d="M2 8h23M19 2l6 6-6 6"/></svg></span></a>')
        name = f'<b>{esc(self.tracks[n - 1]["club"]) if n in (8, 14) else esc(self.place(self.tracks[n - 1], lang))}</b><small>{w["n_of"].format(n=n)}</small>' if n else "<b></b><small></small>"
        arrow = lambda d: f'<svg viewBox="0 0 28 16" aria-hidden="true"><path d="{d}"/></svg>'  # noqa: E731
        where_ = re.sub(r'(<a class="nb-count"[^>]*>).*?</a>', lambda m: m[1] + name + "</a>", where, flags=re.DOTALL).replace(">←</a>", f'>{arrow("M26 8H3M9 2 3 8l6 6")}</a>')
        where_ = re.sub(r"<span>[^<]*</span>→</a>", lambda m: f'<span hidden></span>{arrow("M2 8h23M19 2l6 6-6 6")}</a>', where_)
        tabs = piece(r'<nav class="nb-tabs".*?</nav>')
        page_ = page_.replace(tabs, tabs.replace("</nav>", self.full(lang, "nb-full") + "</nav>"), 1)
        page_ = page_.replace(away + "\n", "", 1).replace(hands, "", 1).replace(two, "", 1)
        page_ = page_.replace(piece(r'<dialog class="all".*?</dialog>'), self.menu(lang, n, page), 1)
        return page_.replace(play + "\n" + where + menu, f'<div class="nb-set">{play}{there}{two}</div>\n<div class="nb-night">{where_}{hands}</div>{menu}', 1)

    def menu(self, lang, n, page):
        """The phone's menu: the four pages and a cross in one row, the fourteen nights with their topics, the hand, the languages, the switch."""
        w, b = self.ui[lang], self.base(lang)
        here = ' aria-current="page"'
        tab = lambda key, word, extra="": f'<a href="{b}{key}/"{here if page == key and not n else ""}{extra}>{word}</a>'  # noqa: E731
        rows = "".join(f'<li data-n="{t["n"]}"><a href="{b}{t["n"]}/"{here if t["n"] == n else ""}><i>{t["n"]}</i><span class="pl"><b>{esc(self.place(t, lang))}</b><em class="at" hidden></em></span><span class="tt" lang="en">{kept(t["title"])}</span>'
                       f'<i class="heart" hidden></i>{"".join(f"""<span class="tg g{k}">{esc(tag)}</span>""" for k, tag in enumerate(self.topics[str(t["n"])][lang][:2], 1))}</a></li>' for t in self.tracks)
        path = f"{n}/" if n else f"{page}/"
        tongues = "".join(f'<a href="{self.base(o)}{path}" lang="{self.ui[o]["lang"]}" hreflang="{self.ui[o]["lang"]}" aria-label="{self.ui[o]["lang_name"]}"{here if o == lang else ""}><b>{self.ui[o]["short"]}</b></a>' for o in LANGS)
        return f'''<dialog class="all" aria-label="{w["menu"]}"><div class="all-top"><nav class="m-main" aria-label="{w["menu"]}">{tab("stay-close", w["tab_start"])}<a href="{b}list/">{w["tab_all"]}</a>{tab("2027", w["tab_2027"], f' aria-label="{w["tab_2027_say"]}"')}{tab("about", w["tab_about"])}</nav><button class="cross" type="button" aria-label="{w["close"]}">{self.CROSS}</button></div>
{self.ups(lang)}
<ol>{rows}</ol>
<div class="m-more">{self.hands(lang, n, " m-hands", True)}<div class="m-lang" role="group" aria-label="{w["langs"]}">{tongues}</div><button class="turn" type="button" aria-pressed="true"><span>{w["turn_on"]}</span> <b>{w["on"]}</b></button>{self.full(lang, "m-full", True)}</div>
</dialog>'''

    def full(self, lang, css, word=False):
        """Full screen, for the whole page (night.js shows it where the browser can)."""
        name = self.ui[lang]["full_on"]
        return (f'<button class="{css}" type="button" data-full aria-pressed="false" aria-label="{name}" hidden><svg viewBox="0 0 24 24" aria-hidden="true"><path class="go" d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5"/><path class="off" d="M9 4v5H4M20 9h-5V4M15 20v-5h5M4 15h5v5"/></svg>'
                + (f"<span>{name}</span>" if word else "") + "</button>")

    def page(self, lang, start):
        if start == "about":
            return about.page(self, lang)
        self.use(lang)
        n = int(start) if start.isdigit() and int(start) < 15 else 0
        film = start.removeprefix("play/") if start.startswith("play/") else ""
        title, line = self.preview(lang, start)
        beside = start in ("2027", "about")
        only = "" if start == "stay-close" else f' data-track="{film}" data-only="play"' if film else f' data-only="{start}"'
        main = [self.opening(lang)] if start == "2027" else [self.about(lang), self.goat(lang)] if beside else [
            self.cover(lang), self.list(lang), *(self.track(lang, k, k == n) for k in range(1, 15)), self.ways_out(lang)]
        foot = self.foot(lang) if beside else self.without(self.foot(lang), r'<nav class="chan".*?</nav>\n')
        return "".join([self.head(lang, f"{start}/", title, line, f"assets/night/card-{dict(explore='explore', list='nights').get(start, film or n)}.jpg"), f'<body class="calm" data-n="{n}" data-start="{"play" if film else start}"{only}>\n', self.top(lang).replace("#list", "#main" if beside else "#list"),
                        "" if beside else self.stage(lang), '<main id="main">\n', *main, "</main>\n", foot, self.view(lang), "" if beside else self.large_globe(lang), self.bar(lang, start, n), "</body>\n</html>\n"])

    def top(self, lang):
        top = re.sub(r'<p class="n-draft">.*?</p>\n', "", super().top(lang))  # "only the buttons are translated so far": no longer true
        # the way back to the band, where its name stands on the front page (the owner, 23 December 2026: "How does one go back to the band page?")
        return top + f'<a class="up" href="{self.base(lang)}" translate="no">Latent Heinzels</a>\n'

    UP = {"en": ("Albums", "Band", "Merch"), "de": ("Alben", "Band", "Merch"), "fr": ("Albums", "Le groupe", "Boutique"), "zh": ("专辑", "乐队", "周边")}

    def ups(self, lang):
        """In the phone's menu: the band's own pages, the row under the four of the set."""
        b, (albums, band, merch) = self.base(lang), self.UP[lang]
        return f'<nav class="m-up" aria-label="Latent Heinzels"><a class="m-us" href="{b}" translate="no">Latent Heinzels</a><a href="{b}">{albums}</a><a href="{b}band/">{band}</a><a href="{b}merch/">{merch}</a></nav>'

    def pages(self):
        pictures = self.pictures()
        if f'const V = "{pictures}"' not in (ROOT / "choose.js").read_text(encoding="utf-8"):
            raise SystemExit(f'the pictures of assets/choose have changed: const V = "{pictures}" in choose.js')
        last = hashlib.sha256(b"".join(f.read_bytes() for f in sorted((ROOT / "assets/last").iterdir()) if f.suffix in (".webp", ".m4a"))).hexdigest()[:8]
        if f'const V = "{last}"' not in (ROOT / "last.js").read_text(encoding="utf-8"):
            raise SystemExit(f'the files of assets/last have changed: const V = "{last}" in last.js')
        for path, page in super().pages():
            yield path, self.asked(path, page)
        if MIDNIGHT:
            for lang in LANGS:
                yield f"{self.base(lang)}midnight/", self.midnight(lang)
        for lang in LANGS:
            for n in range(1, 15):
                yield f"{self.base(lang)}play/{n}/", self.asked(lang, self.page(lang, f"play/{n}"))

    def midnight(self, lang):
        """One press before midnight, and the set drops on it (midnight.js). A page of its own, without the bar, the menu and Google's question: it asks nothing and counts nothing."""
        self.use(lang)
        all_ = json.loads((HERE / "midnight.json").read_text(encoding="utf-8"))
        w, ui, b = all_[lang], self.ui[lang], self.base(lang)
        page = self.head(lang, "midnight/", f'{w["title"]} · {TITLE}', w["say"], "assets/night/card-7.jpg")
        page = re.sub(r'<link rel="stylesheet"[^>]*>\n?|<script src=[^>]*></script>\n?', "", page).replace("media-src 'self'", "media-src 'self' blob:", 1)
        page = page.replace("</head>", "".join(f'<link rel="stylesheet" href="/{f}{self.v.get(f, "")}">\n' for f in ("place.css", "night.css", "midnight.css")) + f'<script src="/midnight.js{self.v.get("midnight.js", "")}" defer></script>\n</head>', 1)
        films = []
        for t in self.tracks:
            files = dict(re.findall(r' data-((?:long-|poster-)?(?:wide|tall)[a-z-]*)="([^"]*)"', self.film(lang, t["n"])))
            music, c = self.media["music"][str(t["n"])], self.content(t["n"])
            films.append({"at": self.media["marks"][t["n"] - 1], "first": music["first"], "film": c.get("film_from", 0), "long": bool(c.get("long")), "files": files})
        block = {"lang": ui["lang"], "title": TITLE, "set": {"src": self.media["src"], "length": self.media["length"], "at": all_["at"], "quiet": all_["quiet"]}, "films": films, "cities": all_["cities"][lang],
                 "words": {k: w[k] for k in ("until", "until_", "until_time", "until_time_", "when", "press", "go_on")} | {k: ui[k] for k in ("full_on", "full_off")}}
        data = json.dumps(block, ensure_ascii=False, separators=(",", ":")).replace("</", "<\\/")
        say = "".join(f"<span>{esc(x)}</span> " for x in self.sentences(w["say"])).strip()
        return page + f'''<body class="midnight">
<main id="main" class="mn">
<a class="mn-home" href="{b}stay-close/" lang="en">{TITLE}</a>
<div class="mn-in"><h1>{say}</h1>
<p class="mn-when" hidden></p>
<p class="mn-until"></p><b class="mn-clock" role="timer"></b>
<div class="mn-hand"><button class="mn-press" type="button">{w["press"]}</button>
<fieldset><label><input type="radio" name="way" value="movie" checked>{w["movie"]}</label><label><input type="radio" name="way" value="music">{w["music"]}</label></fieldset></div>
<noscript><p>{ui["nojs"]}</p><audio controls preload="none" src="{self.media["src"]}"></audio></noscript></div>
<div class="mn-film" aria-hidden="true"></div>
<div class="mn-over"><b class="mn-clock" aria-hidden="true"></b><button class="mn-full" type="button" hidden></button><button class="mn-stop" type="button">{w["stop"]}</button></div>
<audio preload="none" loop></audio><audio preload="none" loop></audio>
</main>
<script type="application/json" id="midnight">{data}</script>
</body>
</html>
'''

    def asked(self, path, page):
        """The site's own question about Google Analytics, word for word as on its other pages, with its own script. Nothing of Google loads before a yes; the
        private preview shows the question with a script that loads nothing at all."""
        lang = path if path in LANGS else next((x for x in LANGS if path.startswith(f"/{x}/")), "en")
        # "shorts" is an ordinary word in English: a capital only where something begins with it. In German it is a noun, in French small ones are trousers.
        # The lettering of a title has changed under the same name: its address carries the content.
        page = re.sub(r"/assets/night/art/(\d\d-t[pd]\.webp)(?!\?)", lambda m: f"{m[0]}?v={hashlib.sha256((self.art / m[1]).read_bytes()).hexdigest()[:8]}", page)
        page = re.sub(r"(?<=[a-z0-9,;:&’'] )S(?=horts?\b)", "s", page) if lang == "en" else page.replace("judge this Short.", "judge this short.")
        # The first album's page asks it, until the switch the front page does.
        homes = [ROOT / ("" if lang == "en" else lang) / f for f in ("dreaming-of-electric-snow/index.html", "index.html")]
        home = next(text for f in homes if f.exists() and 'class="consent"' in (text := f.read_text(encoding="utf-8")))
        ask = re.search(r'<section class="consent".*?</section>\n?', home, flags=re.DOTALL)[0].replace('href="', 'target="_blank" href="')
        v = lambda f: f"/{f}{self.v.get(f, '')}"  # noqa: E731
        scripts = f'<script src="{v("consent.js")}" defer></script>\n' + ("" if PREVIEW else f'<script src="{v("analytics.js")}" defer></script>\n')
        if not PREVIEW:
            for a, b in GOOGLE.items():
                page = page.replace(a, b, 1)
        if 'class="ways"' in page:  # the start: the bouncer holds out two things
            scripts += f'<link rel="stylesheet" href="{v("choose.css")}">\n<script src="{v("choose.js")}" defer></script>\n'
        return page.replace("</head>", scripts + "</head>", 1).replace("</body>", ask + "</body>", 1)

    def tags(self, lang, n, css=""):
        """What the essay of a place is about, two words with a #; each leads to it."""
        return f'<p class="tags{css}">' + " ".join(f'<a href="{self.base(lang)}{n}/#essay-{n}">{esc(x)}</a>' for x in self.topics[str(n)][lang]) + "</p>"

    def writer(self, n):
        """Who signs an essay: the name it gives itself. His face and what he does come from authors.json, wherever he stands there."""
        name = (self.night["opening"] if not n else self.tracks[n - 1]["essay"])["whole"]["author"]
        return name, next(((k, a) for k, a in self.authors["authors"].items() if a["name"] == name), (None, None))

    @staticmethod
    def face(name, file, size_):
        small = " small" if size_ <= 72 else ""  # round: a person one can go to, with a picture made for the circle
        file = file.replace("author-", "avatar-") if small else file
        return f'<img class="face{small}" src="/assets/night/{file}{FACES.get(file, "")}" width="{size_}" height="{size_}" loading="lazy" decoding="async" alt="{esc(name)}">'

    def team(self, lang, n, inner, css=""):
        """A link to the author's own page on Hard Felt, beside this one."""
        w, (name, (k, a)) = self.ui[lang], self.writer(n)
        if not a:
            return inner
        there = HARD_FELT + self.base(lang) + f'team/{a["slug"]}/'
        return f'<a{f" class={chr(34)}{css}{chr(34)}" if css else ""} href="{there}" target="_blank" rel="noopener" aria-label="{esc(w["team"].format(name=name))}">{inner}</a>'

    def author(self, lang, n):
        """Who wrote the essay: a face, a name, what he does, and that he is made up."""
        w, (name, (k, a)) = self.ui[lang], self.writer(n)
        picture = self.team(lang, n, self.face("", f"author-{k}.webp", 112), "au-face").replace("<a ", '<a tabindex="-1" aria-hidden="true" ', 1) if a else ""
        return (f'<div class="author">{picture}<div><p class="au-name"><span>{w["by_"]}</span> {self.team(lang, n, f"<b>{esc(name)}</b><span aria-hidden={chr(34)}true{chr(34)}> ↗</span>")}</p>{f"<p class={chr(34)}au-role{chr(34)}>{esc(a['role'][lang])}</p>" if a else ""}'
                f'<p class="au-note">{esc(self.authors["note"][lang])}</p></div></div>')

    def signed(self, lang, n, text):
        """The last line of an essay names its author, his face beside it."""
        w, (name, (k, a)) = self.ui[lang], self.writer(n)
        last = list(re.finditer(r"<p>\s*<em>.*?</em>\s*</p>", text, flags=re.DOTALL))[-1]
        line, found = re.subn(w["own_from"], lambda m: w["own_to"].format(name=name, own=m[1] if m.lastindex else ""), last[0], count=1)
        if n == 0:  # the one bet that is not the author's has a name
            line, found = re.subn(w["else_from"], w["else_to"], line, count=1)
        if not found:
            raise SystemExit(f"essay {n} {lang}: the last line does not say whose the bets are: {last[0][:160]}")
        return text[:last.start()] + f'<div class="closing">{self.team(lang, n, self.face(name, f"author-{k}.webp", 56), "au-face") if a else ""}{line}</div>' + (self.also(lang, n) if n else "") + text[last.end():]

    def also(self, lang, n):
        """Below the last line of a night's essay: where it stands on Hard Felt, and the night's whole film on YouTube."""
        w = self.ui[lang]
        out = lambda there, say: f'<a href="{there}" target="_blank" rel="noopener" aria-label="{say}{w["new_tab"]}">{say}<span aria-hidden="true"> ↗</span></a>'  # noqa: E731
        return (f'<p class="also">{out(f"{HARD_FELT}{self.base(lang)}{self.night["links"]["essays"][str(n)]}/", w["also_essay"])} '
                f'{out(f"https://www.youtube.com/watch?v={self.films[str(n)]["id"]}&amp;list={PLAYLIST}", w["also_film"])}</p>')

    def letter(self, lang, n=None):
        """The way on to Hard Felt's newsletter, quiet: under a night's essay (simple.js shows one on a page) and, with n None, beside "Your number", where the bet is the reason to stay."""
        w = self.ui[lang]
        head, line = (w["nl_bet"], w["nl_until"]) if n is None else (w["nl_night"], w["nl_who"])
        return (f'<div class="hfl"{"" if n is None else f" data-night={chr(34)}{n}{chr(34)}"} hidden><p class="hfl-say">{head}</p><p>{line}</p>'
                f'<p><a class="hfl-go" href="{LETTER}" target="_blank" rel="noopener" aria-label="{w["nl_go"]}{w["new_tab"]}">{w["nl_go"]}<span aria-hidden="true"> ↗</span></a></p><p class="hfl-how">{w["nl_how"]}</p></div>')

    def his(self, lang, text):
        """The one bet that is Helmut's own, with his face."""
        return f'<div class="his"><a href="{self.base(lang)}about/">{self.face("Helmut", "helmut.jpg", 48)}</a>{text}</div>'

    def bets(self, lang, only=None):
        page = super().bets(lang, only)
        w, b = self.ui[lang], self.base(lang)
        titles = re.findall(r'<li id="bet-(\d+)" class="t\d\d"><h2([^>]*)>(.*?)</h2>', page)
        choose = "".join(f'<li><a href="#bet-{n}"{own}>{title}</a></li>' for n, own, title in sorted(titles, key=lambda x: int(x[0])))
        page = page.replace('<ol class="bets-list">', f'<ol class="bets-choose">{choose}</ol><ol class="bets-list">', 1)
        page = re.sub(r'<p><a href="([^"]*)#essay-(\d+)">[^<]*</a> <a href="[^"]*bets/\d+/">#\d+</a></p>', lambda m: self.credit(lang, int(m[2]), f"{m[1]}#essay-{m[2]}"), page)
        page = re.sub(r'(<main id="main" class="bets-page">)<p><a href="[^"]*">.*?</a></p>', lambda m: f'{m[1]}<p class="to-set"><a href="{b}stay-close/">← {w["bets_back"]}</a></p>', page, count=1, flags=re.DOTALL)
        return re.sub(r"(<li>)(<p><b>[^<]*Helmut[^<]*</b>.*?)(</li>)", lambda m: m[1] + self.his(lang, f"<div>{m[2]}</div>") + m[3], page, flags=re.DOTALL)

    def credit(self, lang, n, essay):
        """Who wrote an essay, in a card or a list: the round face, "Essay by ...", what he does."""
        w, (name, (k, a)) = self.ui[lang], self.writer(n)
        by = re.sub(r"\[(.*?)\]", lambda m: f'<a href="{essay}">{m[1]}</a>', w["essay_by"]).format(name=self.team(lang, n, esc(name) + '<span aria-hidden="true"> ↗</span>'))
        face = self.team(lang, n, self.face("", f"author-{k}.webp", 56)).replace("<a ", '<a tabindex="-1" aria-hidden="true" ', 1)
        return f'<div class="credit">{face}<div><p>{by}</p><p class="au-role">{esc(a["role"][lang])}</p></div></div>'

    @staticmethod
    def pictures():
        return hashlib.sha256(b"".join(f.read_bytes() for f in sorted((ROOT / "assets/choose").glob("*.webp")))).hexdigest()[:8]

    def two(self, lang, n, film=False):
        """The two ways through the night, equal: over at the same place and the same second."""
        w, b = self.ui[lang], self.base(lang)
        on = ' aria-current="true"'
        plug = lambda c: f'<img class="plug" src="/assets/choose/plug-{c}.webp?v={self.pictures()}" width="460" height="{431 if c == "blue" else 450}" alt="">'  # noqa: E731  # the earplug somebody has chosen (choose.js)
        return f'<div class="two" role="group" aria-label="{w["movie_go"]}, {w["explore_go"]}"><a href="{b}play/{n}/"{on if film else ""}>{plug("blue")}{w["movie"]}</a><a href="{b}{n}/"{"" if film else on}>{plug("red")}{w["explore"]}</a></div>'

    def foot(self, lang, n=0):
        w, b = self.ui[lang], self.base(lang)
        press = f'<a target="_blank" href="{b}press/">{w["press"]}</a>' if lang in self.press_words else ""
        return (f'<footer class="n-foot">{self.elsewhere(lang, n)}<div class="ft"><p class="ft-links">{press}<a target="_blank" href="{b}imprint/">{w["imprint"]}</a><a target="_blank" href="{b}privacy/">{w["privacy"]}</a></p>'
                f'<p>{w["credit"]}</p><p>© <span class="yr">2026</span> Helmut Hoffer von Ankershoffen</p></div></footer>\n<script src="/year.js{self.v.get("year.js", "")}" defer></script>\n')

    CROSS = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>'
    ARROW = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v12M7.5 7.5 12 3l4.5 4.5M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7"/></svg>'

    def hands(self, lang, n, css="", word=False):
        """The heart with its shared count, and Share, for one place or (0) the whole set. night.js names the place in their labels."""
        w = self.ui[lang]
        return (f'<div class="hands{css}"><button class="love" type="button" aria-pressed="false" data-n="{n}" data-named hidden><i class="heart" aria-hidden="true"></i><b class="short-count"></b></button>'
                f'<button class="share" type="button" data-n="{n}" data-named aria-label="{w["share"]}" hidden>{self.ARROW}{f"<span>{w['share']}</span>" if word else ""}</button></div>')

    def seek(self, lang, css=""):
        """The line of the whole set, to seek in (seek.js)."""
        return (f'<div class="wt-line{css}" role="slider" tabindex="0" aria-label="{self.ui[lang]["seek"]}" aria-valuemin="0" aria-valuemax="{int(self.media["length"])}" aria-valuenow="0">'
                + "<i><u></u></i>" * len(self.tracks) + '<b class="wt-knob"></b><span class="wt-tip" aria-hidden="true"></span></div>')

    def credits(self, lang):
        """The closing credits of the movie: a black window with a picture that roll.js draws and watch.js starts; the lines come in a file of their own (roll-en.json ...)."""
        w = self.ui[lang]
        return f'''<section class="wt-end" aria-label="{w["end_h"]}" data-roll="/roll-{lang}.json?v={self.rolled(lang)[1]}" hidden><canvas></canvas><div class="we-list"></div><button class="we-skip" type="button">{w["end_skip"]}</button></section>
'''

    def rolled(self, lang):
        """The file for one language: lines, outtakes, sizes of nothing. Without the counted numbers (NIGHT_NUMBERS) there are no credits to roll."""
        if lang not in self.__dict__.setdefault("rolls", {}):
            folder, clips = os.environ.get("NIGHT_NUMBERS"), self.media["content"].get("roll", {})
            authors = [(a["name"], "") for _, a in sorted(self.authors["authors"].items(), key=lambda x: int(x[0]))]
            lines = roll.items(lang, [(t["title"], self.place(t, lang)) for t in self.tracks], authors, roll.counted(Path(folder))) if folder else []
            face = f"/assets/night/helmut-end-l.webp{FACES.get('helmut-end-l.webp', '')}"
            text = json.dumps({"items": lines, "photo": face, "figures": "/assets/night/roll/", "v": clips.get("v", ""), "clips": [{"src": c["file"], "seconds": c["seconds"], "shape": c["shape"], "line": c["line"][lang], **({"sound": c["sound"]} if "sound" in c else {})} for c in clips.get("clips", [])]}, ensure_ascii=False, separators=(",", ":"))
            self.rolls[lang] = (text, hashlib.sha256(text.encode()).hexdigest()[:8])
        return self.rolls[lang]

    def stage(self, lang):
        """The whole set as a film. Over it only a small round sign and a line as thin as a hair; a press opens a low drawer, and from there the card of the place."""
        w = self.ui[lang]
        sign = lambda css, name, paths, more="": f'<button type="button" class="short-btn {css}" aria-label="{name}"{more}><svg viewBox="0 0 24 24" aria-hidden="true">{paths}</svg>'  # noqa: E731
        return f'''<section class="stage watch" aria-label="{w["tab_play"]}" hidden><div class="st-pic"></div><button class="st-tap" type="button" aria-label="{w["show_ctl"]}"></button>
<div class="st-first"><p class="door" hidden></p><button type="button" data-play="film" aria-pressed="false"><span><b>{w["play_all"]}</b><small class="more"></small></span></button></div>
{self.credits(lang)}<a class="wt-day" href="{self.base(lang)}dreaming-of-electric-snow/" hidden><small>{w["good_morning"]}</small><b>{w["stay_day"]}</b></a>
<div class="wt-foot">
<div class="wt-bar"><span class="wt-t0" aria-hidden="true"></span>{self.seek(lang)}<span class="wt-t1" aria-hidden="true"></span></div>
<div class="wt-drawer" id="wt-drawer" inert><div class="wt-1"><p><b lang="en"></b><span></span></p>{sign("wt-back", w["prev_track"], '<path d="M18 6v12l-9-6zM6 6v12"/>')}</button>{sign("wt-play", w["pause"], '<path class="go" d="M8 5v14l11-7z"/><path class="rest" d="M8 5v14M16 5v14"/>')}</button>{sign("wt-on", w["next_track"], '<path d="M6 6v12l9-6zM18 6v12"/>')}</button></div>
<button type="button" class="short-btn wt-fan" aria-expanded="false"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.5s-7.5-4.6-9.2-9.4C1.6 7.6 4 4.5 7.3 4.5c2 0 3.6 1.1 4.7 2.7 1.1-1.6 2.7-2.7 4.7-2.7 3.3 0 5.7 3.1 4.5 6.6-1.7 4.8-9.2 9.4-9.2 9.4z"/></svg><b>{w["fan"]}</b></button>
<div class="wt-2">{sign("wt-love", w["love"], '<path d="M12 20.5s-7.5-4.6-9.2-9.4C1.6 7.6 4 4.5 7.3 4.5c2 0 3.6 1.1 4.7 2.7 1.1-1.6 2.7-2.7 4.7-2.7 3.3 0 5.7 3.1 4.5 6.6-1.7 4.8-9.2 9.4-9.2 9.4z"/>', ' aria-pressed="false"')}<span class="short-count"></span></button>{sign("wt-share", w["share"], '<path d="M12 3v12M7.5 7.5 12 3l4.5 4.5M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7"/>')}</button>{sign("wt-photo", w["photo"], '<path d="M4 8h3l1.7-2.5h6.6L17 8h3a1.5 1.5 0 0 1 1.5 1.5v8A1.5 1.5 0 0 1 20 19H4a1.5 1.5 0 0 1-1.5-1.5v-8A1.5 1.5 0 0 1 4 8z"/><circle cx="12" cy="13.2" r="3.6"/>', " data-photo")}</button>{sign("wt-info", w["info"], '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/>', ' aria-expanded="false" aria-controls="wt-sheet"')}</button>{sign("wt-full", w["full_go"], '<path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5"/>', " hidden")}</button>{self.two(lang, 1, film=True)}</div></div></div>
<a class="wt-home" href="{self.base(lang)}" translate="no">Latent Heinzels</a>{self.full(lang, "wt-big")}<button class="wt-sign" type="button" aria-label="{w["show_ctl"]}" aria-expanded="false" aria-controls="wt-drawer"><span class="wt-word" aria-hidden="true">{w["menu"]}</span><span class="wt-disc"><img src="/assets/night/lock-1.jpg" width="40" height="40" alt=""><i class="wt-ring"></i></span><svg class="wt-dots" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h.01M12 12h.01M19 12h.01"/></svg><svg class="wt-x" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button>
<section class="wt-sheet" id="wt-sheet" role="dialog" aria-label="{w["info"]}" hidden><div class="wt-top"><p><b lang="en"></b><span></span></p><button class="short-btn wt-close" type="button" aria-label="{w["close"]}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button></div><button class="wt-now" type="button" hidden></button>
<div class="wt-body" tabindex="-1"></div><template><details class="row wt-story"><summary>{w["story"]}</summary><div></div></details><details class="row wt-essay"><summary>{w["bets_essay"]}</summary><div class="body"></div></details><details class="row wt-shorts"><summary>Shorts</summary><div class="clips"><ul></ul></div></details></template></section>
</section>
'''

    def cover(self, lang):
        w, b = self.ui[lang], self.base(lang)
        link = lambda text: re.sub(r"\[([^|]+)\|([^\]]+)\]", lambda m: f'<a href="{m[1] if m[1].startswith("http") else b + m[1]}">{m[2]}</a>', text)  # noqa: E731
        ask, soft = link(w["ask_line"]), link(w["made_line"])
        a = size(self.art / "00-front.webp")
        human = w["by_human"].format(name=f'<a href="{b}about/">Helmut Hoffer von Ankershoffen</a>')  # his full name: here and in the copyright line, nowhere else
        return f'''<section class="tr t00 plain stop" id="start" data-n="0" data-stop="stay-close"><div class="in">
<div class="ways"><h1 class="cover" lang="en"><img src="/assets/night/art/00-front.webp" width="{a[0]}" height="{a[1]}" alt="{TITLE}"></h1>
<a class="half" href="{b}play/" tabindex="-1" aria-hidden="true"></a><a class="half" href="{b}explore/" tabindex="-1" aria-hidden="true"></a>
<a class="way" href="{b}play/"><b>{w["movie_go"]}</b><small>{w["movie_more"].format(m=self.minutes(0))}</small></a><a class="way" href="{b}explore/"><b>{w["explore_go"]}</b><small>{w["explore_more"]}</small></a></div>
<div class="cv-text" id="explore" data-n="0" data-stop="explore"><noscript><p>{w["nojs"]}</p><audio controls preload="none" src="{self.media["src"]}"></audio></noscript>
{f'<p class="cv-tonight" hidden><a href="{b}midnight/">{json.loads((HERE / "midnight.json").read_text(encoding="utf-8"))[lang]["tonight"]}</a></p>' if MIDNIGHT else ""}<p class="cv-big"><a href="{b}2027/">{w["year_line"]}</a> <span>{w["close_line_"]}</span></p>
<a class="cv-tease" href="{b}2027/">{self.face("", "author-0.webp", 56)}<span><b>{w["tease"]}</b> <span>{w["tease_more"]}</span></span><svg viewBox="0 0 28 16" aria-hidden="true"><path d="M2 8h23M19 2l6 6-6 6"/></svg></a>
<div class="cv-two"><p><b>{w["count_line"]}</b></p><p>{ask}</p></div>
<p class="cv-soft">{soft}</p>
<p class="cv-by"><b>{w["by_house"]}</b><br>{human}</p></div>
</div></section>
'''

    def list(self, lang):
        w, b = self.ui[lang], self.base(lang)
        rows = ""
        for t in self.tracks:
            city, club = self.place(t, lang), w["pacific"] if t["n"] == 1 else t["club"].replace(" Upstairs", "")
            day = {1: w["eve"], 8: w["new_year"]}.get(t["n"])  # 11:00 stands in the list twice: on the last day and on the first
            rows += f'<li class="day">{day}</li>' if day else ""
            rows += (f'<li data-n="{t["n"]}"><a href="{b}{t["n"]}/"><i>{t["hour"]}</i><span class="ls-where"><b>{esc(city)}</b>, {esc(club)}</span>{self.offset(lang, t["n"])}<small lang="en">{kept(t["title"])}</small></a>{self.tags(lang, t["n"])}</li>')
        return f'''<section class="ls stop" id="list" data-n="0" data-stop="list"><h2>{w["all"]}</h2><p>{w["travels"]}</p><div class="ls-globe"><div class="globe" data-n="0" data-calm data-live><canvas tabindex="0" role="img" aria-label="{w["globe_say"]}"></canvas></div><button class="to-big" type="button" hidden>{w["follow"]}</button></div><ol>{rows}</ol></section>
'''

    def offset(self, lang, n):
        """How far a place's clock is from Berlin's in that night, computed from its zone: CET+4:30."""
        w, d = self.ui[lang], self.names["spot"][n - 1][2] - 1
        h = f"{int(abs(d))}" + (":30" if d % 1 else "")
        way = "ahead" if d > 0 else "behind"
        say = f'<span class="sr">{w[way + "1"] if h == "1" else w[way].format(h=h)}</span>' if d else ""
        say = re.sub(r"(\d+):(\d\d) heures", r"\1 h \2", say)  # French
        say = re.sub(r"(\d+):30小时", r"\1个半小时", say)  # Chinese
        return f'<em class="tz"><span{" aria-hidden=" + chr(34) + "true" + chr(34) if d else ""}>{w["cet"]}{("+" if d > 0 else "−") + h if d else ""}</span>{say}</em>'

    def ways_out(self, lang):
        w, b = self.ui[lang], self.base(lang)
        return (f'<section class="out"><p><a href="{b}2027/">{w["year"]}</a></p><p><a href="{b}about/">{w["tab_about"]}</a></p>'
                f'<details><summary>{w["channels"]}</summary>{self.elsewhere(lang)}</details></section>\n')

    def sentences(self, text):
        return [x.strip() for x in self.SENTENCE.split(text) if x.strip()]

    def reading(self, lang, n):
        """The whole essay, open. It is cut into parts as high as a Short with its line, so that on a wide window one stands beside each and on a phone one between
        two; the best comes first, and what finds no part follows after the essay. Then what is true, folded, and the ways on."""
        w, b, t = self.ui[lang], self.base(lang), self.tracks[n - 1]
        essay = t["essay"]
        whole = essay.get(f"whole_{lang}") or essay["whole"]
        far = ' lang="en"' if lang != "en" and whole is essay["whole"] else ""
        row = self.shorts(lang, n)
        films = re.findall(r'<li id="short-.*?</li>(?=<li |</ul>)', row, flags=re.DOTALL)
        films = [x for x in re.split(r'(?=<li id="short-|<li class="hf")', re.search(r"<ul>(.*)</ul>", row, flags=re.DOTALL)[1]) if x.startswith('<li id="short-')] if row else []
        every = re.search(r'<li class="hf">.*?</li>', row, flags=re.DOTALL)
        # how high a paragraph stands in a column of 620 pixels, in lines of 32 with 72 letters
        wide = lambda x: sum(2 if ord(c) > 0x2e80 else 1 for c in html.unescape(re.sub(r"<[^>]+>", "", x)))  # noqa: E731
        high = lambda k, x: 560 if k == "fig" else 80 if k == "h" else sum(-(-wide(y) // 72) * 32 + 8 for y in x) + 16 if k == "ul" else -(-wide(x) // 72) * 32 + 16  # noqa: E731
        blocks_ = charts.into(whole["parts"], CHARTS.get(str(n)), "en" if far else lang, n, b)
        # Six at most stand with the text.
        # What is more forms a block of its own after the essay, in full rows of five, four or three: a night may carry as many as it likes.
        rows = lambda r: next((c for c in (5, 4, 3) if r % c == 0), 0)  # noqa: E731
        beside = films[:len(films) if len(films) <= 6 else next(m for m in range(6, 2, -1) if rows(len(films) - m))]
        # Where to cut: before a paragraph, never after a heading nor before a chart. A part lower than its Short leaves a hole in the text: that costs most (at the very end, under
        # the author's line, half as much); then the parts are as even as they can be. The Shorts are as large as leaves no hole worth speaking of.
        sums = [0]
        for k, x in blocks_:
            sums.append(sums[-1] + high(k, x))
        may = [i for i in range(1, len(blocks_)) if blocks_[i - 1][0] != "h" and blocks_[i][0] != "fig"]
        count = min(max(1, len(beside)), len(may) + 1)

        def cut(tall):
            hole = lambda a, z: max(0, tall * 16 / 9 + 125 - (sums[z] - sums[a])) if z < len(blocks_) else max(0, tall * 16 / 9 + 35 - (sums[z] - sums[a])) / 2  # noqa: E731
            cost = lambda a, z: hole(a, z) ** 2 + .02 * (sums[z] - sums[a] - sums[-1] / count) ** 2  # noqa: E731
            best = {0: (0, [0])}  # up to which block: what it costs, where was cut
            for turn in range(1, count + 1):
                best = {z: min((c + cost(a, z), [*cuts, z]) for a, (c, cuts) in best.items() if a < z) for z in (may if turn < count else [len(blocks_)]) if any(a < z for a in best)}
            cuts = best[len(blocks_)][1]
            return max(hole(a, z) for a, z in itertools.pairwise(cuts)), -tall, cuts
        tried = [cut(x) for x in (300, 270, 240, 210, 180)]
        _, tall, cuts = next((x for x in tried if x[0] <= 70), min(tried))
        tall = -tall
        parts = [blocks_[a:z] for a, z in itertools.pairwise(cuts)]
        link = lambda x: re.sub(r'href="/(?=[\d])', f'href="{b}', x)  # noqa: E731
        out = ""
        for i, part in enumerate(parts):
            side = f'<div class="clips side"{f" id={chr(34)}shorts-{n}{chr(34)}" if not i else ""}><ul>{films[i]}</ul></div>' if i < len(beside) else ""
            text = link(self.flow(part))
            text = self.signed(lang, n, text) if i == len(parts) - 1 else text
            out += f'<div class="part p{i + 1}"><div class="body"{far}>{text}</div>{side}</div>'
        out = f'<div class="text s{tall}">{out}</div>'
        rest = films[len(parts):]
        every = re.search(r"<a .*?</a>", every[0], flags=re.DOTALL)[0] if every else ""
        name = w["more_shorts_8"] if n == 8 else w["more_shorts"].format(club=t["club"], place=self.place(t, lang))
        block = f'<div class="clips block c{rows(len(rest)) or 3}"><h3>{esc(name)}</h3><ul>{"".join(rest)}</ul><p class="shorts-more">{every}</p></div>' if rest else ""
        rest = f'<div class="part"><p class="shorts-more">{every}</p></div>' if every and not block else ""
        way = lambda k: esc(self.place(self.tracks[k - 1], lang)) if k else w["start"]  # noqa: E731
        if n < 14:
            on = f'<a class="next" href="{b}{n + 1}/"><small>{w["next_mid"] if n < 13 else w["next_breakfast"]}</small><span>{way(n + 1)}, {esc(self.tracks[n]["club"])} →</span></a>'
        else:
            on = f'<a class="next" href="{b}dreaming-of-electric-snow/"><small>{w["good_morning"]}</small><span>{w["stay_day"]} →</span></a><a class="next" href="{b}play/1/"><small>{w["movie"]}</small><span>{w["as_movie"]} →</span></a>'
        ends = f'{on}<p class="on"><a href="{b}{n - 1 if n > 1 else "stay-close"}/">← {way(n - 1)}</a></p>'
        return (f'<section class="read" id="essay-{n}"><div class="top"><h3{far}>{esc(whole["title"])}</h3>{self.author(lang, n)}</div>{out}'
                f'<div class="part">{self.facts(lang, n)}{self.letter(lang, n)}</div>{block}{rest}<div class="part">{ends}</div></section>')

    def opening(self, lang):
        """The essay on 2027 stands open, with its author, and beside the bet that is his, Helmut."""
        page = super().opening(lang)
        whole = re.search(r'<details class="whole">.*?</summary>.*?(<div class="body"[^>]*>)(.*?)(</div>)<p><button class="fold".*?</details>', page, flags=re.DOTALL)
        if not whole:
            raise SystemExit("2027: the whole essay is not there")
        essay = self.night["opening"]
        title = (essay.get(f"whole_{lang}") or essay["whole"])["title"]
        text, k = re.subn(r"<p>(?:(?!</p>).)*METR(?:(?!</p>).)*AI Futures Project(?:(?!</p>).)*</p>", lambda m: self.his(lang, m[0]) if "2028" in m[0] and re.search(rf"(?<!\d){self.night['links'].get('ten_years')}(?: |\xa0|\u202f|%)", m[0]) else m[0], whole[2], flags=re.DOTALL)
        if 'class="his"' not in text:
            raise SystemExit(f"2027 {lang}: Helmut's bet is not there")
        return page[:whole.start()] + self.number(lang) + f'<div class="open"><h3>{esc(title)}</h3>{self.author(lang, 0)}{whole[1]}{self.signed(lang, 0, text)}{whole[3]}</div>' + page[whole.end():]

    def number(self, lang):
        """"Your number": how sure is somebody of the bet on the ten years themselves? Beside it Helmut's number and his AIs', both from the essay (number.js)."""
        w, essay = self.ui[lang], self.night["opening"]
        whole = essay.get(f"whole_{lang}") or essay["whole"]
        bet = next((x for x in whole["bets"] if "AI Futures Project" in x["claim"] and "2025" in x["claim"]), None)
        his = self.night["links"].get("ten_years")
        if not bet or not his:
            raise SystemExit(f"2027 {lang}: the bet of \"Your number\" is not there")
        numbers = {"his": his, "ais": bet["probability"]}
        ask, join = whole["title"], "" if lang == "zh" else " "
        fill = lambda key: re.sub(r"\{(his|ais|ask)\}", lambda m: str({**numbers, "ask": ask}[m[1]]), w[key])  # noqa: E731
        words = {**numbers, "ask": ask, "first": w["yn_first"], "mine": w["yn_mine"], "ours": self.sentences(fill("yn_ours")), "say": w["yn_mine"] + join + fill("yn_ours"), "unit": "{n}\u202f%" if lang == "fr" else "{n}\u00a0%" if lang == "de" else "{n}%", "text": fill("yn_text"),
                 "foot": f'{w["yn_foot"]} {SITE.removeprefix("https://")}{self.base(lang)}2027', "url": real(f"{self.base(lang)}2027/#your-number"), "none": w["yn_none"], "save": w["yn_save"], "copied": w["yn_copied"],
                 **{k: w[f"yn_{k}"] for k in ("same_his", "same_ais", "over", "under", "near_his", "near_ais")}}
        wide = size(self.art / "x1-d.webp")
        art = lambda css: f'<img class="{css}" src="/assets/night/art/x1-d.webp" width="{wide[0]}" height="{wide[1]}" loading="lazy" decoding="async" alt="">'  # noqa: E731
        ours = f'<li class="yn-ai">{self.face("", "author-0.webp", 48)}<span>{w["yn_ai"]}</span><b>{numbers["ais"]}</b></li><li class="yn-his">{self.face("", "helmut.jpg", 48)}<span>Helmut</span><b>{his}</b></li>'
        return (f'<div class="yn" id="your-number" role="group" aria-labelledby="yn-h" hidden><h3 id="yn-h">{w["yn_h"]}</h3><p class="yn-ask">{esc(ask)} <span>{w["yn_how"]}</span></p>'
                f'<div class="yn-year">{art("yn-dim")}{art("yn-lit")}<i></i><b class="yn-n" aria-hidden="true">?</b><input type="range" min="0" max="100" step="1" value="50" aria-labelledby="yn-h"></div>'
                f'<ul class="yn-ours" hidden>{ours}</ul><p class="yn-say" aria-live="polite">{w["yn_first"]}</p><p class="yn-line"></p>'
                f'<div class="yn-do" hidden><button class="yn-share" type="button">{w["yn_share"]}</button><button class="yn-copy" type="button">{w["yn_copy"]}</button></div>'
                f'<p class="yn-keep" hidden>{w["yn_keep"]} <button class="yn-forget" type="button">{w["yn_forget"]}</button></p>'
                f'{self.letter(lang)}<details class="q"><summary>{w["yn_bet"]}</summary><p>{esc(bet["claim"])} {esc(bet["if_silent"])}</p></details>'
                f'<script type="application/json">{json.dumps(words, ensure_ascii=False).replace("</", "<" + chr(92) + "/")}</script></div>')

    def pieces(self, lang, n):
        """What every card holds; its form is the place's own."""
        w, t = self.ui[lang], self.tracks[n - 1]
        claim, sure = re.match(r"(.*?)\s*[:：]\s*(\d+)\s*(?:percent|Prozent|%)\s*[.。]?$", self.night["bars"][lang][n]).groups()
        whole = t["essay"].get(f"whole_{lang}") or t["essay"]["whole"]
        far = ' lang="en"' if lang != "en" and whole is t["essay"]["whole"] else ""
        told = self.night["places"][str(n)]
        lines = self.sentences(re.sub(r"<[^>]+>", "", told["parts"][0]))
        line = ("" if lang == "zh" else " ").join(lines[:2 if n == 14 else 1])  # "It is gone." alone says too little
        own = self.own(lang, *told["parts"])
        # whose paragraph this is, for somebody who opens only this card
        name = self.place(t, lang) if n == 1 else t["club"]
        what = w["real_island" if n == 1 else "real_beach" if n == 13 else "real_in"].format(place=self.place(t, lang)) + (w["closed"] if self.source["tracks"][n - 1]["imagined"].startswith(f"{self.source['tracks'][n - 1]['club']} is closed for good") else "")
        utc = self.names["spot"][n - 1][2]
        ahead = (1 - utc) % 24
        midnight = w["zone_same"] if utc == 1 else w["zone"].format(time=f"{int(ahead)}:{'30' if ahead % 1 else '00'}" if lang != "fr" else f"{int(ahead)}\u00a0h" + ("\u00a030" if ahead % 1 else ""))
        sign, _, means, why = t["sign"]
        return {
            "bet": self.tags(lang, n) + f'<p class="cd-ask"{far}>{esc(whole["title"])}</p><div class="bt"><small>{w.get(f"bet_{n}", w["bet_end"])}</small><b>{esc(claim)}</b><i>{w["sure"].format(p=sure)}</i></div>',
            "read": self.credit(lang, n, f"#essay-{n}"),
            "real": f'<div class="cd-real"><h3>{esc(name)}<small>{esc(what)}</small></h3><p{own}>{line} <a href="{esc(told.get("site") or t["source"])}" rel="noreferrer">{esc(w["see"].format(name=name))}</a></p><div class="cd-where"><div class="globe small" data-n="{n}" data-calm>'
                    f'<canvas tabindex="0" role="button" aria-label="{w["menu_globe"]}: {esc(self.place(t, lang))}"></canvas></div><p>{midnight} {self.offset(lang, n)}</p></div></div>',
            "sign": f'<p class="cd-sign"{self.own(lang, t["imagined"])}><b lang="zh-Hant">{sign}</b><span>{re.sub(r"(?<![^ ])([^\W\d_]) ", "\\1\u00a0", f"{esc(means)}. {esc(why)}")}</span></p>',
            "made": f'<p class="made-up">{esc(t["imagined"])}</p>',
        }

    def card(self, lang, n):
        x = self.pieces(lang, n)
        return f'''<section class="card e{n:02}" id="place-{n}" aria-label="{esc(self.place(self.tracks[n - 1], lang))}"><div class="sheet">
<div class="bet">{x["bet"]}</div>{x["real"]}{x["sign"]}{x["read"]}{x["made"]}</div></section>
'''

    def bill(self, lang):
        """Melbourne: the night and its card are one bill."""
        w, t, x = self.ui[lang], self.tracks[1], self.pieces(lang, 2)
        own = self.own(lang, t["note"])
        first, talk, *rest = t["note"].strip().split("\n\n")
        said = [line.removeprefix("– ") for line in talk.split("\n")]
        row = lambda kind, text, n="": f'<div class="r {kind}"><p>{esc(text)}</p>{f"<i>{n}</i>" if n else ""}</div>'  # noqa: E731
        rows = "".join(row(k.split()[0], y, k.partition(" ")[2]) for k, y in zip(self.BILL, said, strict=True))
        glass, left, insists = (self.sentences(y) for y in rest)
        join = "" if lang == "zh" else " "
        rows2 = row("q", glass[0], "2") + row("a", glass[1]) + row("q", glass[2], "0") + row("q", left[0]) + row("a", left[1]) + row("a", join.join(insists))
        club = t["club"]
        return f'''<div class="run"><div class="paper">
<div class="ph"><p><b>{esc(club)}</b></p><p>Chapel Street, Prahran, {esc(self.place(t, lang))}</p></div>
<div class="nt"{own}>{"".join(f'<p class="say">{esc(y)}</p>' for y in self.sentences(first))}<div class="r h"><p>{w["guests"]}</p></div>{rows}<hr>{rows2}<hr><div class="r sum"><p>{w["total"]}</p><i>4</i></div></div>
<section class="card e02" id="place-2" aria-label="{esc(self.place(t, lang))}"><div class="bet">{x["bet"]}</div>{x["real"]}{x["sign"]}{x["read"]}{x["made"]}</section>
</div><div class="slot" aria-hidden="true"></div></div>
'''

    def knees(self, lang):
        """Tokyo: the thumb dances. The back of the photograph is the card."""
        w, t, x = self.ui[lang], self.tracks[2], self.pieces(lang, 3)
        own = self.own(lang, t["note"])
        join = "" if lang == "zh" else " "
        first, show, late, ball = (self.sentences(y) for y in t["note"].strip().split("\n\n"))
        steps = [[join.join(first)], [join.join(show[:2])], [show[2]], [show[3]], [join.join(late[:2])], [late[2]], [join.join(ball[:2])], [join.join(ball[2:4]), ball[4]], [ball[5]]]
        film = re.search(r'<div class="stick">.*?</div>', self.film(lang, 3), flags=re.DOTALL)[0]
        k = "".join(f'<div class="k" data-k="{i}"{" id=" + chr(34) + "film-3" + chr(34) if i == 6 else ""}><div>{"".join(f"<p>{esc(y)}</p>" for y in step)}{f"<div class={chr(34)}ball{chr(34)}>{film}</div>" if i == 6 else ""}</div></div>' for i, step in enumerate(steps))
        turn = f'<button class="po-turn" type="button">{w["turn"]}</button>'
        return f'''<div class="kn"><div class="nt"{own}>{k}</div><div class="floor" aria-hidden="true"><canvas></canvas></div></div>
<div class="pola"><div class="po po-front"><canvas aria-hidden="true"></canvas>{turn}</div>
<section class="po po-back card e03" id="place-3" aria-label="{esc(self.place(t, lang))}"><div class="bet">{x["bet"]}</div>{x["real"]}{x["sign"]}{x["read"]}{x["made"]}{turn}</section></div>
'''

    def track(self, lang, n, first=False):
        t, w = self.tracks[n - 1], self.ui[lang]
        own = self.own(lang, t["note"], t["exact"], t["imagined"])
        told = self.paras(t["note"].strip())
        told = self.phone(told) if n == 4 else told
        if n == 2:
            night = self.film(lang, n, "x").replace('<div class="over">x</div>', self.bill(lang))
        elif n == 3:
            night = self.knees(lang)
        else:
            story = f'<div class="nt"{own}>{self.strips(told)}</div>'
            night = (self.film(lang, n, story) or f'<div class="in told">{story}</div>') + self.card(lang, n)
        form = {2: " bill", 3: " knees"}.get(n, "")
        return f'''<section class="tr t{n:02}{form} stop{"" if self.wall(n) else " plain"}" id="track-{n}" data-n="{n}" data-stop="{n}">{self.wall(n, first)}<div class="in top">
<div class="hd"><h2 class="ti" lang="en">{self.lettering(n, first)}</h2>
<div class="wh-row"><p class="wh"><span><b>{esc(self.place(t, lang))}</b>, {esc(t["club"]) if n > 1 or lang == "en" else w["pacific"]}</span></p>{self.hands(lang, n)}</div>
{self.tags(lang, n)}
{self.press(lang, n)}</div></div>
{night}{self.reading(lang, n)}</section>
'''


def club(n: int, out: Path, track: Path) -> None:
    """A page a club can look at before anything is public. It never enters this public repository: it goes to the media store under an address nobody
    can guess (/media/for/NAME-RANDOM/index.html) and is deleted there after New Year. Everything it needs lies in its own folder."""
    night = Night({"marks": [0] * 14, "length": 0, "content": {}, "music": {}})
    t, w = night.tracks[n - 1], night.ui["en"]
    k = f"{n:02}"
    art = out / "art"
    art.mkdir(parents=True, exist_ok=True)
    for f in (*night.art.glob(f"{k}-*.webp"), *night.art.glob("play*.webp"), *night.art.glob("pause*.webp")):
        shutil.copy(f, art / f.name)
    shutil.copytree(ROOT / "fonts", out / "fonts", dirs_exist_ok=True)
    sheets = ("place.css", "night.css")
    for f in sheets:
        (out / f).write_text((ROOT / f).read_text(encoding="utf-8").replace("assets/night/art/", "art/"), encoding="utf-8")
    scripts = [f for f in ("place.js", f"{k}.js") if (ROOT / f"{k}.js").exists() and (ROOT / f).exists()]
    for f in scripts:
        shutil.copy(ROOT / f, out / f)
    shutil.copy(track, out / "track.mp3")
    own = lambda text: text.replace("/assets/night/art/", "art/")  # noqa: E731
    essay = t["essay"].get("extract")
    said = f'<section class="essay"><h2>{esc(essay["title"])}</h2><div class="body">{night.camps(essay)[0]}</div></section>' if essay else ""
    facts = " ".join(f'<a href="{esc(u)}" rel="noreferrer">{esc(x)}</a>' if u else esc(x) for x, u in t["true"])
    size_ = size(night.art / f"{k}-front.webp")
    page = f'''<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta http-equiv="Content-Security-Policy" content="{CSP}">
<meta name="robots" content="noindex, nofollow, noarchive">
<meta name="referrer" content="no-referrer">
<title>{esc(t["title"])}</title>
{"".join(f'<link rel="stylesheet" href="{f}">' for f in sheets)}
{"".join(f'<script src="{f}" defer></script>' for f in scripts)}
</head>
<body data-n="{n}">
<main><section class="tr t{k}" id="track-{n}">{own(night.picture(f"{k}-p.webp", f"{k}-d.webp", "wall", eager=True))}<div class="in">
<div class="hd"><h1 class="ti">{own(night.picture(f"{k}-tp.webp", f"{k}-td.webp", "tp", t["title"], eager=True))}</h1>
<p class="wh"><span><b>{esc(t["place"])}</b>, {esc(t["club"])}</span></p>
<audio controls preload="none" src="track.mp3" data-track="{n}"></audio>
<p class="where">{esc(t["imagined"])}</p></div>
<div class="nt">{night.paras(t["note"])}</div>
<p class="betl">{esc(t["bet"])}</p>
<p><img src="art/{k}-front.webp" width="{size_[0]}" height="{size_[1]}" alt="The ticket of this page" loading="lazy"></p>
{said}
<details class="q" id="true"><summary>{w["is_true"]}</summary><div class="real"><p>{facts}</p></div></details>
<p class="where">Not public. This page is for you alone, and no other page leads here. {w["credit"]} <a href="{SITE}/imprint/">{w["imprint"]}</a></p>
</div></section></main>
</body>
</html>
'''
    (out / "index.html").write_text(aside(page), encoding="utf-8")
    print(out, sum(f.stat().st_size for f in out.rglob("*") if f.is_file()) // 1024, "KB")


def media_of(folder: Path) -> dict:
    marks = json.loads((folder / "marks.json").read_text())
    return {"src": "/media/night/set.mp3", "light": "/media/night/set-light.mp3", "content": json.loads((folder / "content.json").read_text()), "press": json.loads((folder / "press.json").read_text()) if (folder / "press.json").exists() else {}} | marks


WORKSHOP = re.compile(r"\((?:once|small|on the preview)[^)]*\)|Vorschau|aperçu privé|预览|TODO|FIXME|Stand-in music|noindex", re.IGNORECASE)


def ready(path: str, page: str) -> None:
    """A page for the public site carries no note of the workshop. NIGHT_DRAFTS=1, for the private address, lets them stand."""
    words = html.unescape(re.sub(r"<script.*?</script>|<[^>]+>", " ", page, flags=re.DOTALL))
    if not os.environ.get("NIGHT_DRAFTS") and (found := WORKSHOP.search(words)):
        raise SystemExit(f"{path}: a note of the workshop stands on the page: {words[max(0, found.start() - 60):found.end() + 60].strip()!r}")


def curly(page: str) -> str:
    """One kind of apostrophe in what is read; in French no line begins with a mark. Tags, scripts and data stay as they are."""
    french = '<html lang="fr"' in page[:400]
    keep = re.split(r"(<script.*?</script>|<[^>]+>)", page, flags=re.DOTALL)
    def said(x):
        x = re.sub(r"(?<=\w)(?:'|&#x27;)(?=\w)", "’", x)
        x = re.sub(r'(?:"|&quot;|&#34;)(?=[\w‘’(])', "“", x)
        x = re.sub(r'(?<=[\s(])(?:"|&quot;|&#34;)$', "“", x)  # the last sign before a link or another tag: after a space it opens
        x = re.sub(r'"|&quot;|&#34;', "”", x)
        return re.sub(r" (?=[?!:;»%€])", "\u202f", x).replace("« ", "«\u202f") if french else x
    return "".join(x if x.startswith("<") else said(x) for x in keep)


def chinese(page: str) -> str:
    """In Chinese the stop, the comma, the colon and the brackets are full-width, and no space follows them. Only lines with Chinese in them: names, titles and English stay as they are."""
    if '<html lang="zh' not in page[:400]:
        return page
    han = "[\u3400-\u9fff]"

    def said(x):
        if len(re.findall(han, x)) * 20 <= len(re.findall("[A-Za-z]", x)):  # no Chinese, or one sign in an English line
            return x
        x = re.sub(r"(?<=[\u3400-\u9fff”）])\.(?=\s|$)", "。", x)
        x = re.sub(rf"(?<=[\u3400-\u9fff”）》]), +|^, +|, +(?={han})", "，", x)
        x = re.sub(rf"(?<={han}): +", "：", x)
        x = re.sub(rf"(?<={han}) ?\(([^()]*)\)| ?\(([^()]*{han}[^()]*)\)", lambda m: f"（{m[1] or m[2]}）", x)
        return re.sub(rf"(?<=[。，：；！？、]) +(?=\S)|(?<={han}) (?={han})", "", x)

    page = re.sub(rf"({han}</(?:a|b|i|span)>), ", r"\1，", page)
    keep = re.split(r"(<script.*?</script>|<[^>]+>)", page, flags=re.DOTALL)
    for i, x in enumerate(keep):
        if x.startswith("<script"):  # the words that the scripts say
            keep[i] = re.sub(r'(?<=")(?:[^"\\]|\\.)+(?=")', lambda m: said(m[0]), x) if 'type="application/json"' in x[:200] else x
        elif x.startswith("<"):
            keep[i] = re.sub(r'((?:aria-label|alt|title|content|data-[a-z]+)=")([^"]+)(?=")', lambda m: m[1] + said(m[2]), x)
        else:
            keep[i] = said(x)
    return re.sub(r"([。，：！？]</(?:a|b|i|span|strong)>) +(?=(?:<[^>]+>)*[\u3400-\u9fff“\d])", r"\1", "".join(keep))


def aside(page: str) -> str:
    """Links to other sites open beside the night: in its place they would stop the music."""
    return re.sub(r'<a (?=[^>]*href="https?://)(?![^>]*target=)', '<a target="_blank" ', page)


def write(kind: str, out: Path, media: Path) -> None:
    import hashlib
    night = (Simple if SIMPLE else Night)(media_of(media))
    about.CLIPS_IN_FILMS = bool(night.content(12).get("long"))  # the long film of San Francisco has eighteen generated clips: the making-of says so as soon as it is in
    files = ("place.css", *sorted(f.name for f in ROOT.glob("[0-9][0-9].js")), "place.js", "land.js", "bold.js", "bold.css", "night.css", "night-bar.css", "night.js", "ticket.js", "globe.js", "press.js", "nav.js", "year.js",
             "photo.js", "photo.css", "charts.js", "charts.css", "forward.js")
    if SIMPLE:
        files = (*(f for f in files if f not in ("land.js", "bold.js", "bold.css", "ticket.js")), "simple.css", "seek.js", "simple.js", "number.js", "watch.js", "roll.js", "second.js", "nudge.js", "nudge.css", "scroll.js", "scroll.css", *(("midnight.js", "midnight.css") if MIDNIGHT else ()), "consent.js", "choose.css", "choose.js", "last.js", "last.css", *(() if PREVIEW else ("analytics.js",)))
    if SIMPLE and MIDNIGHT and "midnight.js" not in files:
        raise SystemExit("/midnight/ is built, but midnight.js is not in the list of files")
    files = tuple(f for f in files if (ROOT / f).exists())
    if kind == "site":  # the only kind there is
        night.v = {f: "?v=" + hashlib.sha256((ROOT / f).read_bytes()).hexdigest()[:8] for f in files}
        known()
        for path, text in night.pages():
            ready(path, text)
            named = re.sub(r"^(/(?:de/|fr/|zh/)?)(\d+/)$", r"\1stay-close/\2", path)  # /stay-close/8/: the short address we post, with the album in it (/8/ stays for what is out already)
            for where, what in ((real(path), placed(chinese(curly(aside(text))))), (path, forward(path)), (named, forward(path))):
                page = out / where.strip("/") / "index.html"
                page.parent.mkdir(parents=True, exist_ok=True)
                page.write_text(what, encoding="utf-8")
        if SIMPLE:
            for lang in LANGS:
                (out / f"roll-{lang}.json").write_text(night.rolled(lang)[0], encoding="utf-8")
        (out / "bets.json").write_text(json.dumps(night.bets_data(), ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
        # what a heart may count for: the fourteen places and the short films that are out (the counter reads this list, infra/shorts of heinzel-hard-felt)
        films = [a["key"] for n in range(15) for a in night.content(n).get("about") or [] if a.get("key")]
        (out / "night-keys.json").write_text(json.dumps([*(f"night/{n}" for n in range(0 if SIMPLE else 1, 15)), *films]) + "\n", encoding="utf-8")
        if out.resolve() != ROOT.resolve():
            for f in (*files, "favicon.ico"):
                shutil.copy(ROOT / f, out / f)
            shutil.copytree(ROOT / "fonts", out / "fonts", dirs_exist_ok=True)
            if SIMPLE:
                about.install(out)
        return


if __name__ == "__main__":
    what = sys.argv[1]
    if what == "import":
        import_texts(Path(sys.argv[2]), Path(sys.argv[3]))
    elif what == "languages":
        # how much of a page speaks its language: words outside and inside of what is marked as English
        LANGS = ORDER
        night, n = Night(media_of(Path(sys.argv[3]))), int(sys.argv[2])
        for o in ORDER:
            body = re.search(r"<main.*</main>", night.page(o, str(n)), flags=re.DOTALL)[0]
            body = re.sub(r"<script.*?</script>|<noscript>.*?</noscript>", " ", body, flags=re.DOTALL)
            from html.parser import HTMLParser

            class Count(HTMLParser):
                void = {"img", "br", "input", "source", "path", "use", "track"}

                def __init__(self):
                    super().__init__()
                    self.stack, self.words = [], {}

                def handle_starttag(self, tag, attrs):
                    if tag not in self.void:
                        self.stack.append(dict(attrs).get("lang") or (self.stack[-1] if self.stack else night.ui[o]["lang"]))

                def handle_endtag(self, tag):
                    if tag not in self.void and self.stack:
                        self.stack.pop()

                def handle_data(self, data):
                    if self.stack:
                        self.words[self.stack[-1]] = self.words.get(self.stack[-1], 0) + len(re.findall(r"[^\W\d_]+|[\u4e00-\u9fff]", data))

            count = Count()
            count.feed(body)
            print(o, count.words)
    elif what == "strings":
        # everything a translator needs, once each, and what is missing in a language
        night, seen = Night({}), {}
        walk(copy.deepcopy(night.source), lambda x: seen.setdefault(x, x))
        for o in ORDER[1:]:
            words = Night.memory(o)
            print(o, "missing", sum(x not in words for x in seen), "of", len(seen))
        Path(sys.argv[2]).write_text(json.dumps(list(seen), ensure_ascii=False, indent=1), encoding="utf-8")
    elif what == "club":
        club(int(sys.argv[2]), Path(sys.argv[3]), Path(sys.argv[4]))
    else:
        write(what, Path(sys.argv[2]), Path(sys.argv[3]))
