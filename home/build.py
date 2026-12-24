"""The band's front page (all albums, newest first), /band/, /artwork/ and /merch/, in four languages.

    NIGHT_SIMPLE=1 python3 -I home/build.py OUT MEDIA     MEDIA: the folder with marks.json and content.json of the set (night/build.py)

One album is one entry in home/albums.json; all of them go through the same template (Pages.album). The first fills the first screen, the next two are
a little lower, from the fourth on two stand beside each other. Titles and places of the nights come from the set's own data (night/build.py), the cast
from home/cast.json (home/split.py), products from shop.json, every address from home/addresses.py. These pages are light: no player of the set, no
question about Analytics: who has said yes on another page is counted here, too. Looks: front.css and the colours of each album in albums.css (written here); movement: front.js.
"""

import argparse
import hashlib
import html
import importlib.util
import json
import os
import re
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent
sys.path[:0] = [str(HERE), str(ROOT / "i18n")]
sys.dont_write_bytecode = True
import merch  # noqa: E402
from addresses import SITE, TABLE, at, path  # noqa: E402

SETS = Path(os.environ.get("NIGHT_ROOT", ROOT))  # a preview takes the set's texts from where they are being made
ORDER = ("en", "zh", "fr", "de")
VERIFY = '<meta name="google-site-verification" content="Z-TWp9RoM1yikdGE8LuN8B3k8p0YO4BKSMAORk6xDyg">\n'
CHANNELS = (("SoundCloud", "https://soundcloud.com/latentheinzels"), ("YouTube Music", "https://music.youtube.com/@latentheinzels"),
            ("YouTube", "https://www.youtube.com/@latentheinzels"), ("Instagram", "https://www.instagram.com/latent_heinzels_ai/"))
# what a slim piece of each night's picture shows best, from the left edge (0) to the right (100)
EYE = {1: 0, 2: 41, 3: 33, 4: 66, 5: 50, 6: 11, 7: 80, 8: 94, 9: 52, 10: 48, 11: 49, 12: 52, 13: 77, 14: 50}

spec = importlib.util.spec_from_file_location("night_build", SETS / "night/build.py")
nb = importlib.util.module_from_spec(spec)
spec.loader.exec_module(nb)
esc = nb.esc
WORDS, CAST, FILMS, ART = (json.loads((HERE / f).read_text(encoding="utf-8")) for f in ("words.json", "cast.json", "films.json", "artwork.json"))
ALBUMS = TABLE["albums"]


def policy():
    """The security policy of the set's pages, to the letter: front.js puts the movie into the front page without leaving it, and the policy of the first
    page stays in force. It names Google because the set's pages ask about Analytics; these pages load nothing of it."""
    page = f'<meta http-equiv="Content-Security-Policy" content="{nb.CSP}">'
    for a, b in {}.items() if nb.PREVIEW else nb.GOOGLE.items():
        page = page.replace(a, b, 1)
    return page
for mine, its in (("set", "stay-close/"), ("night", "8/"), ("movie", "play/"), ("explore", "explore/"), ("nights", "list/"), ("essay", "2027/"), ("bets", "bets/"), ("making", "about/"), ("press", "press/")):
    if "/" + path(mine, n=8) != nb.real("/" + its):
        raise SystemExit(f'home/albums.json says /{path(mine, n=8)}, the set says {nb.real("/" + its)} (night/addresses.json)')


# What a messenger shows for the front page: Guardrail behind the newest cover, a plug in each hand (the owner, 24 December 2026). A new album gets a new one.
CARD = "assets/home/card-stay-close.jpg"


def mark(name, folder=ROOT):
    return "?v=" + hashlib.sha256((folder / name).read_bytes()).hexdigest()[:8]


def img(src, alt="", css="", eager=False):
    """A picture of assets/home with its size, its content in its address."""
    w, h = nb.size(ROOT / "assets/home" / src)
    return (f'<img{f" class={chr(34)}{css}{chr(34)}" if css else ""} src="/assets/home/{src}{mark("assets/home/" + src)}" width="{w}" height="{h}"'
            f'{" fetchpriority=" + chr(34) + "high" + chr(34) if eager else " loading=" + chr(34) + "lazy" + chr(34)} decoding="async" alt="{esc(alt)}">')


def twofold(small, large, alt="", eager=False):
    w, h = nb.size(ROOT / "assets/home" / large)
    return f'<picture><source media="(min-width:760px)" srcset="/assets/home/{large}{mark("assets/home/" + large)}" width="{w}" height="{h}">{img(small, alt, eager=eager)}</picture>'


class Pages:
    def __init__(self, night, albums):
        self.night, self.albums = night, albums

    # ----- what stands on every page -----
    def head(self, lang, key, title, line, card, graph):
        ui = self.night.ui
        tag = lambda o: ui[o]["lang"]  # noqa: E731
        others = "".join(f'<link rel="alternate" hreflang="{tag(o)}" href="{SITE}{at(o, key)}">\n' for o in ORDER) + f'<link rel="alternate" hreflang="x-default" href="{SITE}{at("en", key)}">\n'
        data = json.dumps({"@context": "https://schema.org", "@graph": graph}, ensure_ascii=False).replace("</", "<\\/")
        w, h = nb.size(SETS / card if (SETS / card).exists() else ROOT / card) if card.endswith(".webp") else (1200, 630) if card == CARD else (1568, 1568)
        return f'''<!doctype html>
<html lang="{tag(lang)}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
{policy()}
{'<meta name="robots" content="noindex, nofollow">' + chr(10) if nb.PREVIEW else ""}<meta name="referrer" content="strict-origin-when-cross-origin">
{VERIFY if key == "home" and lang == "en" else ""}<meta name="color-scheme" content="dark">
<meta name="theme-color" content="#0b0a0a">
<title>{esc(title)}</title>
<meta name="description" content="{esc(line)}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Latent Heinzels">
<meta property="og:url" content="{SITE}{at(lang, key)}">
<meta property="og:title" content="{esc(title)}">
<meta property="og:description" content="{esc(line)}">
<meta property="og:image" content="{SITE}/{card}">
<meta property="og:image:width" content="{w}">
<meta property="og:image:height" content="{h}">
<meta name="twitter:card" content="summary_large_image">
<link rel="canonical" href="{SITE}{at(lang, key)}">
{others}<link rel="icon" href="/favicon.ico" sizes="16x16 32x32 48x48">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="preload" href="/fonts/archivo-latin.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/front.css{mark("front.css")}">
<link rel="stylesheet" href="/albums.css{self.colours}">
<script src="/front.js{mark("front.js")}" defer></script>
<script src="/year.js{mark("year.js")}" defer></script>
{"" if nb.PREVIEW else f'<script src="/analytics.js{mark("analytics.js")}" defer></script>' + chr(10)}<script type="application/ld+json" id="site-ld">{data}</script>
</head>
'''

    def top(self, lang, key):
        w, ui = WORDS[lang], self.night.ui
        here = lambda k: ' aria-current="page"' if k == key else ""  # noqa: E731
        tongues = "".join(f'<a href="{at(o, key)}" lang="{ui[o]["lang"]}" hreflang="{ui[o]["lang"]}"{" aria-current=" + chr(34) + "true" + chr(34) if o == lang else ""}>{ui[o]["short"]}</a>' for o in ORDER)
        return f'''<header class="top"><nav aria-label="{w["main_nav"]}"><a class="us" href="{at(lang, "home")}" translate="no">Latent Heinzels</a><span class="words"><a href="{at(lang, "home")}"{here("home")}>{w["albums"]}</a><a href="{at(lang, "band")}"{here("band")}>{w["band"]}</a><a href="{at(lang, "artwork")}"{here("artwork")}>{w["artwork"]}</a><a href="{at(lang, "merch")}"{here("merch")}>{w["merch"]}</a></span></nav>
<nav class="tongues" aria-label="{w["langs"]}">{tongues}</nav>
<details class="tongue"><summary aria-label="{w["langs"]}">{ui[lang]["short"]}</summary><div>{tongues}</div></details></header>
'''

    def foot(self, lang):
        w, ui = WORDS[lang], self.night.ui[lang]
        blog = "https://hard-felt.com/" + ("" if lang == "en" else f"{lang}/")
        links = "".join(f'<a href="{u}">{n}</a>' for n, u in CHANNELS)
        return f'''<footer class="foot"><h2 class="sr">{w["foot"]}</h2>
<p class="big"><a href="{at(lang, "band")}">{w["band"]}</a><a href="{at(lang, "artwork")}">{w["artwork"]}</a><a href="{at(lang, "merch")}">{w["merch"]}</a><a href="{blog}" lang="en">Hard Felt</a></p>
<p class="chan">{links}</p>
<p class="small"><a href="{at(lang, "imprint")}">{ui["imprint"]}</a><a href="{at(lang, "privacy")}">{ui["privacy"]}</a></p>
<p class="end"><span>{ui["credit"]}</span> <span>© <span class="yr">2026</span> Helmut Hoffer von Ankershoffen</span></p></footer>
'''

    def page(self, lang, key, title, line, card, graph, css, main):
        sound = "" if key != "home" else f' data-set="{esc(self.night.media["src"])}" data-light="{esc(self.night.media["light"])}"'
        text = "".join([self.head(lang, key, title, line, card, graph), f'<body class="{css}"{sound}>\n<a class="skip" href="#main">{WORDS[lang]["skip"]}</a>\n', self.top(lang, key), f'<main id="main">\n{main}</main>\n', self.foot(lang), "</body>\n</html>\n"])
        return nb.aside(text)

    # ----- the template of an album -----
    def line(self, album, lang):
        """A line of its own, or the set's own words by their names."""
        if isinstance(album["line"], list):
            return "".join(f"<span>{esc(self.night.ui[lang][k])}</span>{'' if lang == 'zh' else ' '}" for k in album["line"]).strip()
        join = r"(?<=。)" if lang == "zh" else r"(?<=\.) "
        return ("" if lang == "zh" else " ").join(f"<span>{esc(x)}</span>" for x in re.split(join, album["line"][lang]) if x)

    def picture(self, album, lang, eager):
        """The key picture; what it does on hover is its own: Guardrail leans out, a film begins."""
        if album["picture"] == "guardrail":
            c = lambda name, w, h, css: f'<img class="{css}" src="/assets/choose/{name}.webp{mark(f"assets/choose/{name}.webp", SETS)}" width="{w}" height="{h}" decoding="async" alt="">'  # noqa: E731
            a = nb.size(self.night.art / "00-front.webp")
            return "gate", (f'<span class="gate">{c("head", 520, 736, "g-head")}{c("hand-blue", 780, 549, "g-blue")}{c("hand-red", 780, 571, "g-red")}'
                            f'<img class="g-cover" src="{album["cover"]}" width="{a[0]}" height="{a[1]}" fetchpriority="high" decoding="async" alt=""></span>')
        if album["picture"] == "film-extended":
            return "screen", f'<span class="screen">{twofold("extended-p.webp", "extended-d.webp", eager=eager)}</span>'
        w, h = nb.size(ROOT / album["picture"].lstrip("/"))
        return "screen", f'<span class="screen still"><img src="{album["picture"]}" width="{w}" height="{h}" loading="lazy" decoding="async" alt=""></span>'

    def places(self, album, lang):
        """The slim strip: the nights with their films, or the cities."""
        w = WORDS[lang]
        if album.get("places") == "nights":
            rows = [(at(lang, "movie") + f'{t["n"]}/', f'night-{t["n"]:02}.webp', self.night.place(t, lang), t["title"], f' data-film="/media/home/night-{t["n"]:02}.mp4?v={FILMS[f"night-{t["n"]:02}.mp4"]}"{self.movie(t["n"])}', f' class="e{t["n"]}{" on" if t["n"] == 8 else ""}"') for t in self.night.tracks]
        elif album.get("places") == "cities":
            names = {"berlin": "柏林", "paris": "巴黎", "san-francisco": "旧金山", "shenzhen": "深圳"}
            rows = [(at(lang, "city", city=c), f"city-{c}.webp", names[c] if lang == "zh" else c.replace("-", " ").title(), "", "", "") for c in names]
        else:
            return ""
        cells = "".join(f'<li{css}><a href="{to}"{film}><span class="pic">{img(pic)}</span><b>{esc(name)}</b>{f"<small lang={chr(34)}en{chr(34)}>{nb.kept(title)}</small>" if title else ""}</a></li>' for to, pic, name, title, film, css in rows)
        return f'<div class="places"><h3>{w[album["places_word"]].format(n=len(rows))}</h3><ol class="strip {album["places"]}">{cells}</ol></div>\n'

    def movie(self, n=0):
        """What front.js needs to begin the movie inside the press: the second of the set, and that this link is one."""
        return f' data-movie="{self.night.media["marks"][n - 1] if n else 0:g}"'

    def ways(self, album, lang):
        """The two buttons, in the words and the look of the set's own start page."""
        w, out = WORDS[lang], ""
        here = at(lang, album["address"]) if album["address"] in TABLE["addresses"] else at(lang, "home") + album["address"]
        for way in album.get("ways", [{"go": "album", "word": "open"}]):
            word, more = w[way["word"]]
            text = f'<b>{esc(word)}</b><small>{esc(more.format(m=self.night.minutes(0)))}</small>'
            if way["go"] == "film":
                out += f'<button class="way play" type="button" data-loud="{esc(album["play"]["film"])}" data-pause="{w["pause"]}" aria-pressed="false" hidden>{text}</button>'
            else:
                to, more_ = {"movie": (at(lang, "movie"), self.movie()), "nights": (at(lang, "explore"), ""), "album": (here, "")}[way["go"]]
                out += f'<a class="way" href="{to}"{more_}>{text}</a>'
        return f'<div class="ways">{out}</div>'

    def newest(self, lang):
        """On the band's page: the newest album and where it is out."""
        a = next((a for a in self.albums if any(a.get("out", {}).values())), None)
        return self.out_now(a, lang).replace('<p class="out">', f'<p class="out"><a href="{at(lang, a["address"])}" lang="en">{esc(a["name"])}</a><br>').strip() if a else ""

    def out_now(self, album, lang):
        """Where the album is out; a channel without an address is not named (home/albums.json)."""
        w = WORDS[lang]
        links = [f'<a href="{esc(u)}">{n}</a>' for n, u in album.get("out", {}).items() if u]
        return f'<p class="out">{w["out"].format(w["out_and"].join([w.get("out_comma", ", ").join(links[:-1]), links[-1]] if len(links) > 1 else links))}</p>\n' if links else ""

    def follow(self, lang):
        """Under the newest album: the two channels where the band can be followed (the owner, 24 December 2026). front.js counts the press."""
        w, of = WORDS[lang], dict(CHANNELS)
        links = [f'<a href="{esc(url)}" data-follow="{name.lower()}" target="_blank" rel="noopener">{name}</a>' for name, url in (("YouTube", of["YouTube"] + "?sub_confirmation=1"), ("Instagram", of["Instagram"]))]
        return f'<p class="out follow">{w["follow"].format(w["out_and"].join(links))}</p>\n'

    def album(self, album, lang, k):
        w, to = WORDS[lang], at(lang, album["address"]) if album["address"] in TABLE["addresses"] else at(lang, "home") + album["address"]
        size = "first" if k == 0 else "large" if k < 3 else "less"
        kind, picture = self.picture(album, lang, k == 0)
        quiet = album.get("play", {}).get("quiet")
        film = f' data-film="{quiet}" data-from="{album["play"]["from"]}"' if quiet else ""
        snow = '<canvas class="snow" aria-hidden="true"></canvas>\n' if album.get("moves") == "snow" else ""
        return f'''<section class="al {size} {album["look"]["type"]} has-{kind}" id="{album["id"]}"><a class="beside" href="{to}" tabindex="-1" aria-hidden="true"></a>{snow}<a class="key" href="{to}" tabindex="-1" aria-hidden="true"{film}>{picture}</a>
<div class="say"><p class="when">{esc(album["kind"][lang])}</p>
<h2 lang="en"><a href="{to}">{nb.kept(album["name"])}</a></h2>
<p class="line">{self.line(album, lang)}</p>
{self.ways(album, lang)}
{self.out_now(album, lang)}{self.follow(lang) if k == 0 else ""}</div>
{self.places(album, lang) if k < 3 else ""}</section>
'''

    def home(self, lang):
        w, albums = WORDS[lang], self.albums
        many = [self.album(a, lang, k) for k, a in enumerate(albums)]
        rest = f'<div class="more">{"".join(many[3:])}</div>\n' if len(many) > 3 else ""
        four = "".join(f'<li>{self.product(p, lang, "h3", False)}</li>' for p in self.shown())
        main = f'''<h1 class="sr">Latent Heinzels</h1>
{"".join(many[:3])}{rest}<section class="bnd" id="the-band"><a class="four" href="{at(lang, "band")}" tabindex="-1" aria-hidden="true">{twofold("band-p.webp", "band-d.webp", w["four_alt"])}</a>
<div><h2>{CAST[lang]["groups"][0]["title"]}</h2><p>{w["tale"]}</p><p class="do"><a class="open" href="{at(lang, "band")}">{w["meet"]}</a></p></div></section>
''' + (f'''<section class="shop" id="things"><h2>{w["merch"]}</h2><ul class="goods row">{four}</ul><p class="do"><a class="open" href="{at(lang, "merch")}">{w["all_merch"]}</a></p></section>
''' if four else "")
        return self.page(lang, "home", w["title"], w["line"], CARD, self.graph(lang, "home", w["line"], True), "home", main)

    # ----- the band -----
    def person(self, p, tag="h4"):
        motto = f'<p class="motto">{p["motto"]}</p>' if p["motto"] else ""
        return f'<{tag}>{p["name"]} <small>{p["role"]}</small></{tag}>{motto}' + "".join(f"<p>{x}</p>" for x in p["text"])

    def band(self, lang):
        w, c = WORDS[lang], CAST[lang]
        first, *others = c["groups"]
        four = ""
        for p, plays in zip(first["people"], c["plays"], strict=True):
            name = p["id"].removeprefix("cast-")
            motto = f'<p class="motto">{p["motto"]}</p>' if p["motto"] else ""
            four += f'<li id="{p["id"]}">{img(name + ".webp", p["name"], eager=name == "helmi")}<div><h3>{p["name"]}</h3><p class="plays">{plays}</p>{motto}{"".join(f"<p>{x}</p>" for x in p["text"])}</div></li>'
        groups = "".join(f'<details class="group"><summary><h3 id="{g["id"]}">{g["title"]}<i>{len(g["people"])}</i></h3></summary>{f"<p class={chr(34)}intro{chr(34)}>{g["intro"]}</p>" if g["intro"] else ""}<ul class="cast">'
                         + "".join(f'<li id="{p["id"]}">{self.person(p)}</li>' for p in g["people"]) + "</ul></details>\n" for g in others)
        h, pair = c["helmi"], ""
        his = re.search(r'<a [^>]+>', c["pair"][0]["caption"])[0]
        for face, person, link in (("helmut-0205d232", c["pair"][0], his), ("helmi-5bd79bd4", c["pair"][1], '<a href="#helmi">')):
            words = re.sub(r"<[^>]+>", "", person["caption"])
            pair += (f'<figure>{link}<picture><source type="image/webp" srcset="/assets/about/{face}.webp"><img src="/assets/about/{face}.jpg" width="400" height="400" loading="lazy" decoding="async" alt="{person["alt"]}"></picture></a>'
                     f'<figcaption>{link}{words}</a></figcaption></figure>')
        main = f'''<section class="four-of-us" id="band"><h1 id="cast-band">{first["title"]}</h1><p class="felt">{w["felt"]}</p>{self.newest(lang)}<ul class="faces">{four}</ul></section>
<section class="story" id="helmi"><h2>{h["title"]}</h2><p class="motto">{h["motto"]}</p><div>{"".join(f"<p>{x}</p>" for x in h["text"])}<p class="hobby">{c["hobby"]}</p></div></section>
<section class="everybody" id="crew"><h2 id="cast">{c["cast"]}</h2>{groups}</section>
<section class="who" id="about"><h2>{w["who_h"]}</h2><div class="pair">{pair}</div><div class="said"><p id="saga">{w["tale"]}</p><p>{c["who"]}</p><p class="quiet"><a href="{at(lang, "making")}">{w["making"]}</a></p></div></section>
'''
        return self.page(lang, "band", w["band_title"], w["band_line"], "assets/band.jpg", self.graph(lang, "band", w["band_line"]), "band", main)

    # ----- artwork -----
    def pictures(self, album, lang):
        """The pictures of one album, in groups that each have a grid of their own: (class, [picture])."""
        w = WORDS[lang]
        if album["id"] == "stay-close":
            press = lambda f: f"/assets/night/press/{f}"  # noqa: E731
            own = lambda f: f"/assets/artwork/{f}{mark(f'assets/artwork/{f}')}"  # noqa: E731
            big = [{"id": "stay-close-cover", "small": own("stay-close-cover-720.webp"), "large": own("stay-close-cover-1568.webp"), "size": (1568, 1568), "kind": w["cover"], "title": album["name"], "alt": f'{album["name"]}, {w["cover"]}', "own": True}]
            big += [{"id": p["id"], "small": press(p["press"] + "-s.webp"), "large": press(p["press"] + ".jpg"), "size": p["size"], "kind": album["name"], "title": p["title"][lang], "alt": p["alt"][lang]} for p in ART["stay-close"]]
            shots = {x["n"]: x["shots"] for x in ART["stay-close-films"]}
            nights = []
            for t in self.night.tracks:
                n, place = t["n"], self.night.place(t, lang)
                if len(shots.get(n, [])) < 2:
                    raise SystemExit(f"home/artwork.json: night {n} has fewer than two shots")
                kind = w["track_at"].format(n=n, place=place)
                poster = {"id": f"stay-close-{n}", "small": own(f"stay-close-{n:02}-390.webp"), "large": own(f"stay-close-{n:02}-780.webp"), "size": (780, 1000), "kind": kind, "title": t["title"], "alt": f'{t["title"]}, {place}', "own": True}
                its = [{"id": f'night-{n}-{s["id"]}', "file": s["file"], "small": own(f'{s["file"]}-960.webp'), "large": own(f'{s["file"]}-1920.jpg'), "size": (1920, 1080), "kind": f'{t["title"]}, {place}', "title": s["title"][lang], "alt": s["alt"][lang]} for s in shots[n]]
                nights.append(("a-night", [poster, *its], {"n": n, "title": t["title"], "place": place, "address": at(lang, "night", n=n)}))
            return [("a-big", big), *nights]
        at_ = lambda p, w_, kind: f'/assets/artwork/{p["file"]}-{w_}.{kind}'  # noqa: E731
        return [("a-squares", [{"id": p["id"], "small": at_(p, 480, "webp"), "large": at_(p, 1568, "webp"), "size": (1568, 1568), "kind": p["kind"][lang], "title": p["title"], "alt": p["alt"][lang], "own": True} for p in ART.get(album["id"], [])])]

    def artwork(self, lang):
        w, says = WORDS[lang], {k: v[lang] if isinstance(v, dict) else v for k, v in ART["stay-close-page"].items()}
        shown = [(a, self.pictures(a, lang)) for a in self.albums if a["id"] in ART]
        chips = "".join(f'<li><a href="#{a["id"]}" lang="en">{nb.kept(a["name"])}</a></li>' for a, _ in shown)
        own = lambda f: f"/assets/artwork/{f}{mark(f'assets/artwork/{f}')}"  # noqa: E731
        shelves, first = "", True
        for a, groups in shown:
            inner = ""
            for css, its, *night in groups:
                cells = ""
                for p in its:
                    x, y = p["size"]
                    picture = f'<img src="{esc(p["small"])}" width="{x}" height="{y}" {"fetchpriority=" + chr(34) + "high" + chr(34) if first else "" if css == "a-big" and its.index(p) < 3 and a is shown[0][0] else "loading=" + chr(34) + "lazy" + chr(34)} decoding="async" alt="{esc(p["alt"])}">'
                    say = ""
                    if p.get("file"):  # a shot from a film: three sizes, three formats, and its words below it
                        sizes = 'sizes="(min-width: 1000px) 32vw, 50vw"'
                        row = lambda kind: ", ".join(f'{own(f"{p['file']}-{k}.{kind}")} {k}w' for k in (480, 960, 1920))  # noqa: B023, E731
                        picture = (f'<picture><source type="image/avif" srcset="{row("avif")}" {sizes}><source type="image/webp" srcset="{row("webp")}" {sizes}>'
                                   f'<img src="{own(p["file"] + "-960.jpg")}" srcset="{row("jpg")}" {sizes} width="{x}" height="{y}" loading="lazy" decoding="async" alt="{esc(p["alt"])}"></picture>')
                        say = f'<p><b>{nb.kept(p["title"])}</b> <span>{esc(p["kind"])}</span></p>'
                    cells += (f'<li id="{p["id"]}"><a href="{esc(p["large"])}" data-w="{x}" data-h="{y}" data-kind="{esc(p["kind"])}" data-title="{esc(p["title"])}"{" data-en" if p.get("own") else ""}>'
                              f'{picture}</a>{say}</li>')
                    first = False
                if night:
                    n = night[0]
                    inner += f'<section class="a-night" id="night-{n["n"]}"><h3><a href="{n["address"]}"><b lang="en">{nb.kept(n["title"])}</b> <span>{esc(n["place"])}</span></a></h3><ul>{cells}</ul></section>'
                else:
                    inner += f'<ul class="{css}">{cells}</ul>'
            line = f'<p class="a-say">{says["say"]}</p>' if a["id"] == "stay-close" else ""
            shelves += f'<section class="wall" id="{a["id"]}"><h2 lang="en">{nb.kept(a["name"])}</h2>{line}{inner}</section>\n'
        arrow = lambda d: f'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="{d}"/></svg>'  # noqa: E731
        box = f'''<dialog class="large-one" aria-label="{w["artwork"]}"><img alt=""><p class="l-say" aria-live="polite"><b></b><span></span></p>
<button class="l-prev" type="button" aria-label="{w["prev"]}">{arrow("M15 5l-7 7 7 7")}</button><button class="l-next" type="button" aria-label="{w["next"]}">{arrow("M9 5l7 7-7 7")}</button><button class="l-close" type="button" aria-label="{w["close"]}">{arrow("M6 6l12 12M18 6 6 18")}</button></dialog>
'''
        main = f'<section class="opening"><h1>{w["artwork"]}</h1><p class="felt">{w["art_line"]}</p></section>\n<nav class="chips" aria-label="{w["albums"]}"><ul>{chips}</ul></nav>\n{shelves}{box}'
        gallery = self.gallery(lang, [(a, [group[:2] for group in groups]) for a, groups in shown])
        album = {"@type": "MusicAlbum", "name": "Stay Close Until We See the Light", "url": f'{SITE}{at(lang, "set")}'}
        for thing, p in zip(gallery["associatedMedia"], [p for _, groups in shown for group in groups for p in group[1]], strict=True):
            if p.get("file"):
                thing |= {"caption": p["alt"], "creditText": says["credit"], "encodingFormat": "image/jpeg", "isPartOf": album, "representativeOfPage": p["file"] == says["card"]}
        card = f'assets/artwork/{says["card"]}-1920.webp'
        page = self.page(lang, "artwork", says["title"], says["line"], card, [*self.graph(lang, "artwork", ""), gallery], "art", main)
        page = page.replace(f'content="{SITE}/{card}"', f'content="{SITE}/{card[:-5]}.jpg"', 1)  # a card is read by more places as jpg
        return page if nb.PREVIEW else page.replace('<meta name="referrer"', '<meta name="robots" content="max-image-preview:large">\n<meta name="referrer"', 1)

    def gallery(self, lang, shown):
        holder = {"@type": "Person", "@id": "https://helmut.hoffer-von-ankershoffen.me/#person", "name": "Helmut Hoffer von Ankershoffen", "url": "https://helmut.hoffer-von-ankershoffen.me/"}
        band = {"@type": "MusicGroup", "@id": f"{SITE}/#band", "name": "Latent Heinzels", "url": f"{SITE}/"}
        return {"@type": "ImageGallery", "url": f"{SITE}{at(lang, 'artwork')}", "copyrightHolder": holder, "copyrightYear": 2026, "associatedMedia": [
            {"@type": "ImageObject", "@id": f"{SITE}{at(lang, 'artwork')}#{p['id']}", "name": p["title"], "contentUrl": SITE + p["large"], "thumbnailUrl": SITE + p["small"], "width": p["size"][0], "height": p["size"][1], "creator": band, "creditText": "Latent Heinzels",
             "copyrightHolder": holder, "copyrightNotice": "© 2026 Helmut Hoffer von Ankershoffen", "license": f"{SITE}/LICENSE", "acquireLicensePage": f"{SITE}{at(lang, 'imprint')}"} for _, groups in shown for _, its in groups for p in its]}

    # ----- merch -----
    def shown(self):
        """Four things for the front page, of different kinds."""
        kinds, four = set(), []
        for p in merch.products():
            if p["product"] not in kinds:
                kinds.add(p["product"])
                four.append(p)
        return four[:4]

    def product(self, p, lang, tag, price=True):
        t = self.t[lang]
        cost = f'<span class="price">{"<span>" + t("from") + "</span> " if p.get("from") else ""}<span>{t("about")}</span> <span class="eur">€{html.escape(p["eur"])}</span></span>' if price else ""
        return merch.localised(f'<a href="{merch.SHOP}{p["id"]}/"><img src="/assets/merch/{p["image"]["src"]}" width="{p["image"]["width"]}" height="{p["image"]["height"]}" loading="lazy" decoding="async" alt=""><{tag} lang="en">{html.escape(p["title"])}</{tag}>{cost}</a>', lang)

    def merch(self, lang):
        w, t, left = WORDS[lang], self.t[lang], merch.products()
        groups = []
        for a in self.albums:
            its = [p for p in left if a.get("merch") and p["id"].endswith(a["merch"])]
            left = [p for p in left if p not in its]
            groups += [(a["name"], ' lang="en"', its)] if its else []
        groups += [(w["of_band"], "", left)] if left else []
        shelves = "".join(f'<section class="shelf"><h2{own}>{esc(name)}</h2><ul class="goods n{len(its)}">{"".join(f"<li>{self.product(p, lang, "h3")}</li>" for p in its)}</ul></section>\n' for name, own, its in groups)
        note = t("Prices in euros include 19% German VAT; shipping is extra. Other countries’ VAT differs; the total at the checkout counts.")
        main = (f'<section class="opening"><h1>{w["merch"]}</h1><p class="felt">{t("Souvenirs from our journey to the singularity.")}</p></section>\n{shelves}'
                + (f'<section class="after"><p>{note}</p>' if groups else '<section class="after">') + merch.localised(f'<p class="do"><a class="open" href="{merch.SHOP}#latent-heinzels">{w["all_shop"]}</a></p></section>\n', lang))
        return self.page(lang, "merch", w["merch_title"], t("Souvenirs from our journey to the singularity."), "assets/band.jpg", self.graph(lang, "merch", ""), "merch", main)

    # ----- for search engines -----
    def graph(self, lang, key, line, albums=False):
        band = {"@type": "MusicGroup", "@id": f"{SITE}/#band", "name": "Latent Heinzels", "url": f"{SITE}/"}
        out = [{"@type": "WebSite", "@id": f"{SITE}{at(lang, 'home')}#website", "url": f"{SITE}{at(lang, 'home')}", "name": "Latent Heinzels", "inLanguage": self.night.ui[lang]["lang"], "publisher": {"@id": band["@id"]}}]
        if albums:
            band |= {"description": line, "image": f"{SITE}/assets/band.jpg", "logo": f"{SITE}/icon-512.png", "sameAs": [u for _, u in CHANNELS]}
        out.append(band)
        for a in self.albums if albums else ():
            out.append({"@type": "MusicAlbum", "@id": f"{SITE}/#album" if a["id"] == "electric-snow" else f"{SITE}/#{a['id']}", "name": a["name"], "url": f"{SITE}{at(lang, a['address']) if a['address'] in TABLE['addresses'] else '/'}", "byArtist": {"@id": band["@id"]},
                        "datePublished": a["date"], "image": SITE + a["cover"], "numTracks": len(self.night.tracks) if a["tracks"] == "nights" else a["tracks"]})
        return out


def colours(albums):
    rules = ["/* Written by home/build.py from home/albums.json: each album's own colours. */"]
    rules += [f'#{a["id"]} {{ ' + " ".join(f'--{k}: {a["look"][k]};' for k in ("ground", "deep", "ink", "soft", "accent")) + " }" for a in albums]
    rules += [f".strip .e{n} img, .strip .e{n} video {{ object-position: {x}% 50%; }}" for n, x in EYE.items()]
    return "\n".join(rules) + "\n"


def main():
    a = argparse.ArgumentParser(description=__doc__)
    a.add_argument("out", type=Path)
    a.add_argument("media", type=Path)
    a.add_argument("--also", type=Path, help="a file with further invented albums, to try the template; never for the site")
    o = a.parse_args()
    night = nb.Simple(nb.media_of(o.media))
    albums = ALBUMS + (json.loads(o.also.read_text(encoding="utf-8")) if o.also else [])
    pages = Pages(night, albums)
    css = colours(albums)
    pages.colours = "?v=" + hashlib.sha256(css.encode()).hexdigest()[:8]
    pages.t = {"en": lambda x: x} | {lang: json.loads((ROOT / f"i18n/{lang}.merch.json").read_text(encoding="utf-8")).__getitem__ for lang in ORDER[1:]}
    o.out.mkdir(parents=True, exist_ok=True)
    (o.out / "albums.css").write_text(css, encoding="utf-8")
    for lang in ORDER:
        night.use(lang)
        for key, page in (("home", pages.home), ("band", pages.band), ("artwork", pages.artwork), ("merch", pages.merch)):
            file = o.out / at(lang, key).strip("/") / "index.html"
            file.parent.mkdir(parents=True, exist_ok=True)
            file.write_text(page(lang), encoding="utf-8")
    print("front page,", path("band"), path("artwork"), path("merch"), "in", len(ORDER), "languages;", len(albums), "albums")


if __name__ == "__main__":
    main()
