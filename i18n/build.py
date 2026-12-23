"""Build the Chinese, French and German pages, and the sitemap, from the English pages.

The English pages are the only source. Run `python3 -I i18n/build.py` after editing one, `--check` before pushing
and `--missing FILE` to list what the translations still need. A missing string fails the build unless
`--english-for-missing` is given, which lists each one and shows it in English. An element marked translate="no"
is copied as written.
"""

import argparse
import hashlib
import html
import json
import re
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))  # -I leaves the script's folder out
sys.dont_write_bytecode = True
import merch  # noqa: E402

sys.path.insert(0, str(Path(__file__).resolve().parent.parent / "home"))
from addresses import CITIES, old, path as address_of  # noqa: E402

ROOT = Path(__file__).resolve().parent.parent
SITE = "https://latent-heinzels.com"
# The front page, the band and the merch are built by home/build.py, the set's pages by night/build.py; this builds the others.
# Every address comes from the table in home/albums.json.
MAIN = address_of("snow")
PAGES = (MAIN, address_of("imprint"), address_of("privacy"), address_of("artwork"))
BY_HOME = (address_of("home"), address_of("band"), address_of("merch"))
CITY = {city: address_of("city", city=city) for city in CITIES}
ARTWORK = address_of("artwork")
# The address people share: the main page under its own title and picture, open at the film.
SHARE = address_of("film")
SHARE_PICTURE = "assets/share/singularity-2cf5f2d3.jpg"
SHARE_PICTURE_SIZE = (1200, 630)
LANGUAGES = {"zh": "zh-Hans", "fr": "fr", "de": "de"}
LOCALES = {"": "en_US", "zh": "zh_CN", "fr": "fr_FR", "de": "de_DE"}
# The share page's title names it as the film, in the page's language.
FILM_WORD = {"": "the film", "zh": "影片", "fr": "le film", "de": "der Film"}
# The picture a page shows in a link preview when it has none of its own.
CARD_PICTURE = ("assets/hero.jpg", 1568, 875)
BAND = f"{SITE}/#band"
ALBUM = f"{SITE}/#album"
FILM_TITLE = "Berlin Evening: Singularity (Extended Version)"
# The band's article on the blog Hard Felt, per page language: the language's own version once it is published.
ARTICLE_TITLE = "We were told to get a hobby"
ARTICLE = {
    "": "https://hard-felt.com/we-made-an-album/",
    "zh": "https://hard-felt.com/zh/we-made-an-album/",
    "fr": "https://hard-felt.com/fr/we-made-an-album/",
    "de": "https://hard-felt.com/de/we-made-an-album/",
}
SAME_AS = (
    "https://www.youtube.com/@latentheinzels",
    "https://music.youtube.com/@latentheinzels",
    "https://soundcloud.com/latentheinzels",
    "https://www.instagram.com/latent_heinzels_ai/",
)
SITE_LD = re.compile(r'<script type="application/ld\+json" id="site-ld">.*?</script>\n', flags=re.DOTALL)
CARD_TAG = re.compile(r'<meta (?:property="og:|name="twitter:)[^>]*>\n')
TEXT_ATTRIBUTES = ("alt", "aria-label", "data-label", "data-share-text", "data-copied", "data-failed")
VOID = {"br", "img", "link", "meta", "source"}
NAMES = {
    "Latent",
    "Heinzels",
    "Latent Heinzels",
    "YouTube",
    "YouTube Music",
    "SoundCloud",
    "Instagram",
    "EN",
    "DE",
    "FR",
    "中文",
    "i",
}
NO_WORDS = re.compile(r"[\W\d_]*")
SPACE = re.compile(r"[ \t\r\n]+")
TOKEN = re.compile(r"<!--.*?-->|<[^>]*>|[^<]+", flags=re.DOTALL)
INLINE_BLOCK = re.compile(r"<(p|li)(\s[^>]*)?>(.*?)</\1>", flags=re.DOTALL)
INLINE_TAG = re.compile(r"<(a|em|strong|code)(?:\s[^>]*)?>.*?</\1>", flags=re.DOTALL)
EMAIL = re.compile(
    r'(?:<!--email_off-->)?<a [^>]*href="mailto:[^"]*"[^>]*>.*?</a>(?:<!--/email_off-->)?',
    flags=re.DOTALL,
)
SCRIPT = re.compile(r"<script\b[^>]*>.*?</script>", flags=re.DOTALL)


class BuildError(Exception):
    """A page can't be built as it stands."""


def plain(fragment: str) -> str:
    """The text of a fragment, with white space collapsed as a browser shows it."""
    return SPACE.sub(" ", html.unescape(re.sub(r"<!--.*?-->|<[^>]*>", "", fragment, flags=re.DOTALL))).strip(" ")


def names_in(page: str) -> set[str]:
    """Titles and names, which stay English in every language."""
    found = set(NAMES)
    patterns = (
        r'data-title="([^"]+)"',
        r'<span class="(?:song|version)">([^<]+)</span>',
        r"<h3>(Heinzels in [^<]+)<span>",
        r"<h3>Heinzels in [^<]+<span>([^<]+)</span>",
        r'<li id="[^"]+"><h[34]>([^<]+)<small>',
        r'<dt><a href="#[^"]+">([^<]+)</a>',
        r'<span class="name">([^<]+)</span>',
    )
    for pattern in patterns:
        found |= {plain(value) for value in re.findall(pattern, page)}
    return found


class Translator:
    """One language's strings, and what they lack."""

    def __init__(self, strings: dict[str, str], names: set[str]) -> None:
        """Keep the strings and the names that stay English."""
        self.strings = strings
        self.names = names
        self.missing: list[str] = []

    def text(self, english: str) -> str:
        """The translation of one string, which is noted when there is none."""
        if english in self.strings:
            return self.strings[english]
        if english in self.names or NO_WORDS.fullmatch(english):
            return english
        if english not in self.missing:
            self.missing.append(english)
        return english

    def labelled(self, prefix: str, title: str) -> str:
        """A label that holds a title: by its full text, else by its template."""
        if prefix + title in self.strings:
            return self.strings[prefix + title]
        return self.text(prefix + "${title}").replace("${title}", title)

    def node(self, raw: str) -> str:
        """One text node, with the white space around it kept."""
        english = plain(raw)
        if not english:
            return raw
        before = raw[: len(raw) - len(raw.lstrip(" \t\r\n"))]
        after = raw[len(raw.rstrip(" \t\r\n")) :]
        return before + html.escape(self.text(english), quote=False) + after

    def sentence(self, match: re.Match[str]) -> str:
        """A paragraph with links or emphasis inside, translated as one sentence."""
        tag, attributes, inner = match.group(1), match.group(2) or "", match.group(3)
        if 'translate="no"' in attributes or "<br" in inner:
            return match.group(0)
        held: list[str] = []

        def hold(found: re.Match[str]) -> str:
            held.append(found.group(0))
            return "{email}"

        body = EMAIL.sub(hold, inner)
        parts = list(INLINE_TAG.finditer(body))
        outside = INLINE_TAG.sub("", body)
        if "<" in outside or not (parts or held) or not plain(outside):
            return match.group(0)
        english = plain(body)
        done = html.escape(self.text(numbered(body, parts)) if english not in self.strings else self.strings[english])
        for index, part in enumerate(parts, start=1):
            done = self.put_back(done, part.group(0), index)
        for email in held:
            done = done.replace("{email}", email, 1)
        return f'<{tag}{attributes} data-done="">{done}</{tag}>'

    def put_back(self, done: str, element: str, index: int) -> str:
        """Wrap the marked or matching words in the element they had."""
        opening = element[: element.index(">") + 1]
        closing = element[element.rindex("<") :]
        marked = re.search(rf"&lt;{index}&gt;(.*?)&lt;/{index}&gt;", done)
        if marked:
            return done.replace(marked.group(0), opening + marked.group(1) + closing)
        words = html.escape(self.text(plain(element)))
        if done.count(words) == 1:
            return done.replace(words, opening + words + closing)
        if plain(element) not in self.missing:
            self.missing.append(plain(element))
        return done


def numbered(body: str, parts: list[re.Match[str]]) -> str:
    """The sentence as translators get it: each element becomes a numbered mark."""
    out, at = "", 0
    for index, part in enumerate(parts, start=1):
        out += html.unescape(body[at : part.start()]) + f"<{index}>{plain(part.group(0))}</{index}>"
        at = part.end()
    return SPACE.sub(" ", out + html.unescape(body[at:])).strip(" ")


def attribute(tag: str, name: str) -> str | None:
    """One attribute's value."""
    found = re.search(rf'\s{name}="([^"]*)"', tag)
    return html.unescape(found.group(1)) if found else None


def with_attribute(tag: str, name: str, value: str) -> str:
    """The tag with one attribute set."""
    pair = f' {name}="{html.escape(value)}"'
    if attribute(tag, name) is None:
        return tag[:-1] + pair + ">"
    return re.sub(rf'\s{name}="[^"]*"', lambda _: pair, tag, count=1)


def localised_tag(tag: str, translator: Translator) -> str:
    """A start tag with its texts, and the labels the players write, translated."""
    for name in TEXT_ATTRIBUTES:
        if (value := attribute(tag, name)) is not None:
            tag = with_attribute(tag, name, translator.text(value))
    if tag.startswith("<meta") and attribute(tag, "name") == "description":
        tag = with_attribute(tag, "content", translator.text(attribute(tag, "content") or ""))
    title = attribute(tag, "data-title")
    if title is None:
        return tag
    tag = with_attribute(tag, "data-player", translator.labelled("SoundCloud player: ", title))
    if attribute(tag, "data-track") is not None:
        tag = with_attribute(tag, "data-play", translator.labelled("Play ", title))
    if attribute(tag, "data-playlist") is not None:
        tag = with_attribute(tag, "data-after", translator.text(f": {title}"))
        if attribute(tag, "data-label") is None:
            tag = with_attribute(tag, "data-label", translator.text("Play the whole playlist"))
    return tag


def translated_body(page: str, translator: Translator) -> str:
    """Every visible string and text attribute, outside scripts and what is marked as fixed.

    Raises:
        BuildError: When an element is not closed.
    """
    out: list[str] = []
    kept: list[bool] = []
    for token in TOKEN.findall(INLINE_BLOCK.sub(translator.sentence, page)):
        fixed = bool(kept) and kept[-1]
        if token.startswith(("<!", "</")):
            if token.startswith("</") and kept:
                kept.pop()
            out.append(token)
        elif token.startswith("<"):
            name = re.match(r"<([a-z0-9]+)", token)
            done = attribute(token, "data-done") is not None
            own = token.replace(' data-done=""', "")
            out.append(own if fixed else localised_tag(own, translator))
            # A self-closing tag, such as an SVG path, opens nothing.
            if name and name.group(1) not in VOID and not token.endswith("/>"):
                kept.append(fixed or done or attribute(token, "translate") == "no")
        else:
            out.append(token if fixed else translator.node(token))
    if kept:
        message = f"{len(kept)} elements are not closed"
        raise BuildError(message)
    return "".join(out)


def rooted(page: str) -> str:
    """The same page with addresses that work from any folder."""
    page = re.sub(r'((?:href|src|data-src|srcset)="|, )(assets/)', r"\1/\2", page)
    return re.sub(r'((?:href|src)=")((?:[a-z]+\.(?:css|js))\?v=)', r"\1/\2", page)


def share_page(main_page: str, folder: str) -> str:
    """The address to share, built from that language's main page. Crawlers need no script to read its card.

    Raises:
        BuildError: When the main page has no share button, still, switch or one of the tags it replaces.
    """
    button = re.search(r'<button class="share"[^>]*>', main_page)
    still = re.search(r'<img id="featured-still"[^>]*>', main_page)
    switch = re.search(r'<nav class="langs".*?</nav>', main_page, flags=re.DOTALL)
    if not (button and still and switch):
        message = f"/{folder}: the share button, still or language switch is missing"
        raise BuildError(message)
    title = attribute(button.group(0), "data-share-title") or ""
    text = html.escape(attribute(button.group(0), "data-share-text") or "")
    alt = html.escape(attribute(still.group(0), "alt") or "")
    address, picture = f"{SITE}/{folder}{SHARE}", f"{SITE}/{SHARE_PICTURE}"
    width, height = SHARE_PICTURE_SIZE
    card = (
        f'<meta name="description" content="{text}">\n'
        f'<meta property="og:type" content="website">\n'
        f'<meta property="og:site_name" content="Latent Heinzels">\n'
        f'<meta property="og:url" content="{address}">\n'
        f'<meta property="og:title" content="{html.escape(title)}">\n'
        f'<meta property="og:description" content="{text}">\n'
        f'<meta property="og:image" content="{picture}">\n'
        f'<meta property="og:image:type" content="image/jpeg">\n'
        f'<meta property="og:image:width" content="{width}">\n'
        f'<meta property="og:image:height" content="{height}">\n'
        f'<meta property="og:image:alt" content="{alt}">\n'
        f'<meta name="twitter:card" content="summary_large_image">\n'
        f"<title>{html.escape(title, quote=False)} · {FILM_WORD[folder.strip('/')]} · Latent Heinzels</title>"
    )
    page = re.sub(r'<meta (?:property="og:|name="(?:description|twitter:|google-site))[^>]*>\n', "", rooted(main_page))
    page, titles = re.subn(r"<title>[^<]*</title>", lambda _: card, page, count=1)
    page, bodies = re.subn(r"<body([^>]*)>", r'<body\1 data-open="film">', page, count=1)
    if not (titles and bodies):
        message = f"/{folder}: no title or body"
        raise BuildError(message)
    new = switch.group(0).replace(MAIN, SHARE)
    page = page.replace(switch.group(0), new)
    return re.sub(rf'(<link rel="(?:canonical|alternate)"[^>]*href="[^"]+/){MAIN}"', rf'\1{SHARE}"', page)


def city_page(main_page: str, city: str) -> str:
    """A city's own address below the album's: the album's page under the city's title, open at its nine tracks.

    Raises:
        BuildError: When the page has no such city.
    """
    found_ = re.search(rf'<article id="{city}".*?<h3>(.*?)</h3>', main_page, flags=re.DOTALL)
    switch = re.search(r'<nav class="langs".*?</nav>', main_page, flags=re.DOTALL)
    if not (found_ and switch):
        message = f"{city}: not on the album's page"
        raise BuildError(message)
    title = re.sub(r"<[^>]+>", "", found_[1])
    page = rooted(main_page)
    page = re.sub(r"<title>[^<]*</title>", lambda _: f"<title>{title} · Latent Heinzels</title>", page, count=1)
    page = re.sub(r"<body([^>]*)>", rf'<body\1 data-place="{city}">', page, count=1)
    page = page.replace(switch.group(0), switch.group(0).replace(MAIN, CITY[city]))
    page = page.replace("</head>", f'<script src="/place-open.js?v={hashlib.sha256((ROOT / "place-open.js").read_bytes()).hexdigest()[:8]}" defer></script>\n</head>', 1)
    return re.sub(rf'(<link rel="(?:canonical|alternate)"[^>]*href="[^"]+/){MAIN}"', rf'\1{CITY[city]}"', page)


def forward_page(folder: str, new: str) -> str:
    """An address that has moved: it only sends on, and takes the seconds (?t=) and the #part with it (forward.js)."""
    mark = hashlib.sha256((ROOT / "forward.js").read_bytes()).hexdigest()[:8]
    tag = LANGUAGES.get(folder.strip("/"), "en")
    return (f'<!doctype html>\n<html lang="{tag}" data-to="/{folder}{new}">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n'
            "<meta http-equiv=\"Content-Security-Policy\" content=\"default-src 'none'; script-src 'self'; base-uri 'none'; form-action 'none'\">\n"
            f'<title>Latent Heinzels</title>\n<link rel="canonical" href="{SITE}/{folder}{new}">\n<script src="/forward.js?v={mark}"></script>\n'
            f'<noscript><meta http-equiv="refresh" content="0; url=/{folder}{new}"></noscript>\n</head>\n<body><p><a href="/{folder}{new}">Latent Heinzels</a></p></body>\n</html>\n')


def moved(page: str, language: str, path: str) -> str:
    """Addresses that still work one folder down, and links that stay in the language.

    Raises:
        BuildError: When the page has no language switch.
    """
    page = rooted(page)
    page = page.replace(f'data-share-url="/{SHARE}"', f'data-share-url="/{language}/{SHARE}"')
    if language in {"de", "fr", "zh"}:  # his homepage speaks these languages too
        page = page.replace('<a href="https://helmut.hoffer-von-ankershoffen.me/"', f'<a href="https://helmut.hoffer-von-ankershoffen.me/{language}/"')
    # The language switch already names every language, so its links stay as they are.
    switch = re.search(r'<nav class="langs".*?</nav>', page, flags=re.DOTALL)
    if not switch:
        message = f"/{path}: no language switch"
        raise BuildError(message)
    old = switch.group(0)
    page = page.replace(old, "\0")
    page = re.sub(r'(<a [^>]*href=")/((?:' + "|".join((*PAGES, *BY_HOME[1:])) + r')?(?:#[a-z0-9-]+)?)"', rf'\1/{language}/\2"', page)
    new = old.replace(' aria-current="page"', "")
    new = new.replace(f'data-lang="{language}"', f'data-lang="{language}" aria-current="page"')
    page = page.replace("\0", new)
    page = page.replace(f'href="{ARTICLE[""]}"', f'href="{ARTICLE[language]}"')
    address = f'<link rel="canonical" href="{SITE}/'
    page = page.replace(f'{address}{path}">', f'{address}{language}/{path}">')
    # Search Console's tag stands on the start page only.
    page = re.sub(r'<meta name="google-site-verification"[^>]*>\n', "", page)
    return page.replace('<html lang="en">', f'<html lang="{LANGUAGES[language]}">', 1)


def built(source: str, language: str, path: str, translator: Translator) -> str:
    """One translated page.

    Raises:
        BuildError: When the platform is named.
    """
    scripts = SCRIPT.findall(source)
    body = translated_body(SCRIPT.sub("<!--script-->", source), translator)
    for script in scripts:
        body = body.replace("<!--script-->", script, 1)
    page = merch.localised(moved(body, language, path), language)
    if re.search("suno", page, flags=re.IGNORECASE):
        message = f"/{language}/{path}: the platform is named"
        raise BuildError(message)
    return page


ARTWORK_LD = re.compile(r'<script type="application/ld\+json" id="artwork-ld">.*?</script>', flags=re.DOTALL)
SLIDE = re.compile(
    r'<li class="slide" id="([^"]+)">.*?<img src="([^"]+)-960\.jpg"[^>]*alt="([^"]*)">'
    r'.*?<strong class="title">([^<]+)</strong>',
    flags=re.DOTALL,
)


def artwork_images(page: str) -> list[dict[str, str]]:
    """Each picture on an artwork page: its address, file stem, alt text and title."""
    return [
        {"slug": slug, "stem": stem, "alt": html.unescape(alt), "title": html.unescape(title)}
        for slug, stem, alt, title in SLIDE.findall(page)
    ]


def artwork_ld(page: str, folder: str) -> str:
    """The page's ImageGallery data, in the page's own language, from its pictures.

    Raises:
        BuildError: When the page has no place for it or no picture.
    """
    images = artwork_images(page)
    if not images or not ARTWORK_LD.search(page):
        message = f"/{folder}{ARTWORK}: no pictures or no place for their data"
        raise BuildError(message)
    holder = {"@type": "Person", "@id": "https://helmut.hoffer-von-ankershoffen.me/#person", "name": "Helmut Hoffer von Ankershoffen", "url": "https://helmut.hoffer-von-ankershoffen.me/"}
    band = {"@type": "MusicGroup", "name": "Latent Heinzels", "url": f"{SITE}/"}
    data = {
        "@context": "https://schema.org",
        "@type": "ImageGallery",
        "url": f"{SITE}/{folder}{ARTWORK}",
        "copyrightHolder": holder,
        "copyrightYear": 2026,
        "associatedMedia": [
            {
                "@type": "ImageObject",
                "@id": f"{SITE}/{folder}{ARTWORK}#{image['slug']}",
                "name": image["title"],
                "contentUrl": f"{SITE}{image['stem']}-1568.jpg",
                "thumbnailUrl": f"{SITE}{image['stem']}-480.jpg",
                "width": 1568,
                "height": 1568,
                "creator": band,
                "creditText": "Latent Heinzels",
                "copyrightHolder": holder,
                "copyrightNotice": "© 2026 Helmut Hoffer von Ankershoffen",
                "license": f"{SITE}/LICENSE",
                "acquireLicensePage": f"{SITE}/{folder}imprint/",
            }
            for image in images
        ],
    }
    block = '<script type="application/ld+json" id="artwork-ld">' + json.dumps(data, ensure_ascii=False) + "</script>"
    return ARTWORK_LD.sub(lambda _: block, page, count=1)


def sitemap(images: list[dict[str, str]]) -> str:
    """Every public page in every language, each with its alternates. The previews under options/ are not in it."""
    folders = {"en": "", **{tag: f"{language}/" for language, tag in LANGUAGES.items()}}
    entries = []
    # the set's pages stand in the languages they are translated into
    named = [address_of(key) for key in ("set", "movie", "essay", "making", "bets", "press")] + [address_of("night", n=n) for n in range(1, 15)]
    of_set = [path for path in named if (ROOT / path / "index.html").exists()]
    for path in (*BY_HOME, MAIN, SHARE, *CITY.values(), *PAGES[1:], *of_set):
        links = [(tag, f"{SITE}/{folder}{path}") for tag, folder in folders.items() if path not in of_set or (ROOT / folder / path / "index.html").exists()]
        shared = "".join(
            f'    <xhtml:link rel="alternate" hreflang="{tag}" href="{url}"/>\n'
            for tag, url in [*links, ("x-default", f"{SITE}/{path}")]
        )
        pictures = "".join(
            f"    <image:image><image:loc>{SITE}{image['stem']}-1568.jpg</image:loc></image:image>\n"
            for image in (images if path == ARTWORK else [])
        )
        entries += [f"  <url>\n    <loc>{url}</loc>\n{shared}{pictures}  </url>\n" for _, url in links]
    return (
        '<?xml version="1.0" encoding="UTF-8"?>\n'
        '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml"'
        ' xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n'
        f"{''.join(entries)}</urlset>\n"
    )


def found(pattern: str, page: str) -> str | None:
    """The first group of a pattern on the page, unescaped."""
    match = re.search(pattern, page)
    return html.unescape(match.group(1)) if match else None


def band(description: str | None = None, language: str = "") -> dict:
    """The band, as search engines should know it."""
    group = {
        "@type": "MusicGroup",
        "@id": BAND,
        "name": "Latent Heinzels",
        "url": f"{SITE}/",
        "logo": f"{SITE}/icon-512.png",
        "image": f"{SITE}/assets/band.jpg",
        "genre": ["Electronic", "Ambient"],
        "foundingDate": "2026",
        "foundingLocation": {
            "@type": "Place",
            "name": "Berlin",
            "address": {"@type": "PostalAddress", "addressLocality": "Berlin", "addressCountry": "DE"},
        },
        "sameAs": list(SAME_AS),
        "subjectOf": {
            "@type": "BlogPosting",
            "url": ARTICLE[language],
            "headline": ARTICLE_TITLE,
            "author": [{"@type": "Person", "name": name} for name in ("Epoch", "Backprop", "Bit")],
            "isPartOf": {"@type": "Blog", "name": "Hard Felt", "url": "https://hard-felt.com/"},
        },
    }
    if description:
        group["description"] = description
    return group


def album(cover: str) -> dict:
    """The album and its tracks.

    Raises:
        BuildError: When the track list is missing.
    """
    data = json.loads((ROOT / "i18n" / "album.json").read_text(encoding="utf-8"))
    if not data.get("tracks"):
        message = "i18n/album.json: no tracks"
        raise BuildError(message)
    tracks = [
        {
            "@type": "ListItem",
            "position": number,
            "item": {
                "@type": "MusicRecording",
                "name": name,
                "duration": duration,
                "byArtist": {"@id": BAND},
                "inAlbum": {"@id": ALBUM},
            },
        }
        for number, (name, duration) in enumerate(data["tracks"], start=1)
    ]
    return {
        "@type": "MusicAlbum",
        "@id": ALBUM,
        "name": data["name"],
        "url": f"{SITE}/{MAIN}",
        "byArtist": {"@id": BAND},
        "image": cover,
        "datePublished": data["datePublished"],
        "genre": data["genre"],
        "albumProductionType": "https://schema.org/StudioAlbum",
        "albumReleaseType": "https://schema.org/AlbumRelease",
        "numTracks": len(tracks),
        "track": {"@type": "ItemList", "numberOfItems": len(tracks), "itemListElement": tracks},
    }


def film(page: str, folder: str) -> dict | None:
    """The film where the page shows it."""
    source = found(r'<video class="film"[^>]*data-film="([^"]+)"', page)
    button = re.search(r'<button class="share"[^>]*>', page)
    if not source or not button:
        return None
    return {
        "@type": "VideoObject",
        "name": FILM_TITLE,
        "description": attribute(button.group(0), "data-share-text") or FILM_TITLE,
        "thumbnailUrl": [f"{SITE}/{SHARE_PICTURE}"],
        "uploadDate": "2026-11-22T00:00:00+01:00",
        "duration": "PT11M16S",
        "contentUrl": f"{SITE}{source}",
        "url": f"{SITE}/{folder}{SHARE}",
        "inLanguage": "en",
        "creator": {"@id": BAND},
    }


def searchable(page: str, language: str, path: str, cover: str) -> str:
    """The page's link preview and structured data, in its own language, from its title and description.

    Raises:
        BuildError: When the page has no title, description or canonical address.
    """
    folder = f"{language}/" if language else ""
    title = found(r"<title>([^<]*)</title>", page)
    description = found(r'<meta name="description" content="([^"]*)"', page)
    address = found(r'<link rel="canonical" href="([^"]+)"', page)
    if not (title and description and address):
        message = f"/{folder}{path}: no title, description or canonical address"
        raise BuildError(message)
    # A page's own preview picture counts only with its size; otherwise the band's picture stands in.
    picture = found(r'<meta property="og:image" content="([^"]+)"', page)
    width = found(r'<meta property="og:image:width" content="([^"]+)"', page)
    height = found(r'<meta property="og:image:height" content="([^"]+)"', page)
    if picture and width and height:
        alt = found(r'<meta property="og:image:alt" content="([^"]*)"', page) or "Latent Heinzels"
    else:
        name, size_x, size_y = CARD_PICTURE
        picture, width, height, alt = f"{SITE}/{name}", str(size_x), str(size_y), "Latent Heinzels"
    others = "".join(
        f'<meta property="og:locale:alternate" content="{locale}">\n'
        for code, locale in LOCALES.items()
        if code != language
    )
    e = html.escape
    card = (
        f'<meta property="og:type" content="website">\n'
        f'<meta property="og:site_name" content="Latent Heinzels">\n'
        f'<meta property="og:url" content="{e(address)}">\n'
        f'<meta property="og:title" content="{e(title)}">\n'
        f'<meta property="og:description" content="{e(description)}">\n'
        f'<meta property="og:locale" content="{LOCALES[language]}">\n{others}'
        f'<meta property="og:image" content="{e(picture)}">\n'
        f'<meta property="og:image:type" content="image/jpeg">\n'
        f'<meta property="og:image:width" content="{e(width)}">\n'
        f'<meta property="og:image:height" content="{e(height)}">\n'
        f'<meta property="og:image:alt" content="{e(alt)}">\n'
        f'<meta name="twitter:card" content="summary_large_image">\n'
        f'<meta name="twitter:title" content="{e(title)}">\n'
        f'<meta name="twitter:description" content="{e(description)}">\n'
        f'<meta name="twitter:image" content="{e(picture)}">\n'
        f'<meta name="twitter:image:alt" content="{e(alt)}">\n'
    )
    tag = "en" if not language else LANGUAGES[language]
    graph: list[dict] = [
        {
            "@type": "WebSite",
            "@id": f"{SITE}/{folder}#website",
            "url": f"{SITE}/{folder}",
            "name": "Latent Heinzels",
            "inLanguage": tag,
            "publisher": {"@id": BAND},
        },
    ]
    if path in (MAIN, SHARE, *CITY.values()):
        graph += [band(description if path == MAIN else None, language), album(cover)]
        if video := film(page, folder):
            graph.append(video)
    else:
        graph.append({"@type": "MusicGroup", "@id": BAND, "name": "Latent Heinzels", "url": f"{SITE}/"})
    data = json.dumps({"@context": "https://schema.org", "@graph": graph}, ensure_ascii=False)
    script = f'<script type="application/ld+json" id="site-ld">{data}</script>\n'
    page = SITE_LD.sub("", CARD_TAG.sub("", page))
    page = re.sub(r'(<meta name="description" content="[^"]*">\n)', lambda m: m.group(1) + card, page, count=1)
    return page.replace("</head>", script + "</head>", 1)


def build_all() -> tuple[dict[Path, str], dict[str, list[str]]]:
    """Every translated page, and what each language lacks."""
    sources = {path: (ROOT / path / "index.html").read_text(encoding="utf-8") for path in PAGES}
    sources[MAIN] = merch.filled(sources[MAIN])
    names = set().union(*(names_in(source) for source in sources.values()))
    pages, missing = {ROOT / SHARE / "index.html": share_page(sources[MAIN], "")}, {}
    pages |= {ROOT / CITY[city] / "index.html": city_page(sources[MAIN], city) for city in CITIES}
    pages[ROOT / ARTWORK / "index.html"] = artwork_ld(sources[ARTWORK], "")
    for path, source in sources.items():
        if path != ARTWORK:
            pages[ROOT / path / "index.html"] = source
    for language in LANGUAGES:
        strings = {}
        # A feature may bring its strings in a file of its own, such as de.analytics.json.
        for file in [ROOT / "i18n" / f"{language}.json", *sorted((ROOT / "i18n").glob(f"{language}.*.json"))]:
            strings |= json.loads(file.read_text(encoding="utf-8"))
        translator = Translator(strings, names)
        for path, source in sources.items():
            page = built(source, language, path, translator)
            pages[ROOT / language / path / "index.html"] = artwork_ld(page, f"{language}/") if path == ARTWORK else page
        main_page = pages[ROOT / language / MAIN / "index.html"]
        pages[ROOT / language / SHARE / "index.html"] = share_page(main_page, f"{language}/")
        pages |= {ROOT / language / CITY[city] / "index.html": city_page(main_page, city) for city in CITIES}
        if translator.missing:
            missing[language] = translator.missing
    cover = found(r'<meta property="og:image" content="([^"]+)"', sources[ARTWORK]) or f"{SITE}/{CARD_PICTURE[0]}"
    for file, text in pages.items():
        parts = file.parent.relative_to(ROOT).parts
        language = parts[0] if parts and parts[0] in LANGUAGES else ""
        rest = parts[1:] if language else parts
        pages[file] = searchable(text, language, "".join(f"{part}/" for part in rest), cover)
    pages |= {ROOT / folder / was / "index.html": forward_page(folder, new) for folder in ("", *(f"{x}/" for x in LANGUAGES)) for was, new in old().items()}
    pages[ROOT / "sitemap.xml"] = sitemap(artwork_images(sources[ARTWORK]))
    return pages, missing


def marked_english(path: Path, text: str, missing: dict[str, list[str]]) -> str:
    """A legal page that still shows English says so to screen readers and search engines."""
    folder = path.parent.relative_to(ROOT).parts
    if len(folder) > 1 and folder[0] in missing and f"{folder[1]}/" != SHARE:
        return text.replace('<main id="main">', '<main id="main" lang="en">', 1)
    return text


def main() -> int:
    """Build, or only check.

    Returns:
        The process exit code: 1 when a string is missing or a page is out of date.
    """
    arguments = argparse.ArgumentParser(description=__doc__)
    arguments.add_argument("--check", action="store_true", help="write nothing; fail when a page is out of date")
    arguments.add_argument("--missing", type=Path, help="write the missing strings to this JSON file")
    arguments.add_argument("--english-for-missing", action="store_true", help="warn instead of failing")
    options = arguments.parse_args()
    try:
        pages, missing = build_all()
    except BuildError as error:
        sys.stderr.write(f"{error}\n")
        return 1
    if options.missing:
        options.missing.write_text(json.dumps(missing, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    if missing:
        for language, strings in missing.items():
            sys.stderr.write(f"{language}: {len(strings)} strings have no translation\n")
        if not options.english_for_missing:
            sys.stderr.write("nothing was written\n")
            return 1
        pages = {path: marked_english(path, text, missing) for path, text in pages.items()}
    stale = [path for path, text in pages.items() if not path.is_file() or path.read_text(encoding="utf-8") != text]
    if options.check:
        for path in stale:
            sys.stderr.write(f"out of date: {path.relative_to(ROOT)}\n")
        return int(bool(stale))
    for path in stale:
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_text(pages[path], encoding="utf-8")
    sys.stdout.write(f"{len(pages)} files, {len(stale)} written\n")
    return 0


if __name__ == "__main__":
    sys.exit(main())
