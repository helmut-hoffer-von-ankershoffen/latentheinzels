"""Charts and tables of the essays: from charts.json to plain HTML and SVG that needs no script and no style attribute (the pages forbid both).

    charts.gather(CONTENT, FILE)              set-content/NN/charts.json of all essays -> one file {"0": [...], "1": [...]}
    charts.into(parts, charts, lang, n, base) the parts of an essay ([kind, text]) with each chart behind its paragraph, as ["fig", html]
    charts.figure(chart, lang)                one chart alone

What is counted is drawn solid, what others expect pale with an edge, and our own bet dashed and empty. Everything has the ink of its place (currentColor).
A chart is as wide as its column: places across are percentages, heights and letters are pixels, so no letter shrinks on a phone.
"""

import html
import json
import math
import re
import sys
from pathlib import Path

esc = lambda text: html.escape(str(text), quote=True)  # noqa: E731
SAY = {
    "en": {"numbers": "Show the numbers", "source": "Source", "sources": "Sources", "bet": "our bet, {p} percent", "forecast": "forecast", "range": "{a} to {b}", "what": "What", "value": "How much",
           "hint": "Tap a point to read it", "and": "and"},
    "de": {"numbers": "Die Zahlen zeigen", "source": "Quelle", "sources": "Quellen", "bet": "unsere Wette, {p} Prozent", "forecast": "Prognose", "range": "{a} bis {b}", "what": "Was", "value": "Wie viel",
           "hint": "Tippe auf einen Punkt", "and": "und"},
    "fr": {"numbers": "Voir les chiffres", "source": "Source", "sources": "Sources", "bet": "notre pari, {p} %", "forecast": "prévision", "range": "{a} à {b}", "what": "Quoi", "value": "Combien",
           "hint": "Touche un point pour le lire", "and": "et"},
    "zh": {"numbers": "看数字", "source": "来源", "sources": "来源", "bet": "我们的赌，{p}%", "forecast": "预测", "range": "{a}至{b}", "what": "项目", "value": "数值",
           "hint": "点一下圆点，看它的数字", "and": "和"},
}
MONTHS = {"en": "January February March April May June July August September October November December".split(),
          "de": "Januar Februar März April Mai Juni Juli August September Oktober November Dezember".split(),
          "fr": "janvier février mars avril mai juin juillet août septembre octobre novembre décembre".split()}


def told(x, lang):
    """A text in the reader's language; what is the same in all of them is written once."""
    return x.get(lang) or x["en"] if isinstance(x, dict) else "" if x is None else str(x)


COLON = {"fr": " : ", "zh": "："}


def named(p, lang):
    """Who says it, with the colon of the language."""
    who = told(p.get("who"), lang).rstrip(" :：")
    return who + COLON.get(lang, ": ").rstrip() if who else ""


def number(v, lang):
    text = f"{v:,.10f}".rstrip("0").rstrip(".") if isinstance(v, float) else f"{v:,}"
    return {"de": text.replace(",", "_").replace(".", ",").replace("_", "."), "fr": text.replace(",", "\u202f").replace(".", ",")}.get(lang, text)


def day(date, lang):
    """2026-11-20, 2026-11 or 2026, as one says it."""
    y, m, d = (*(int(x) for x in str(date).split("-")), 0, 0)[:3]
    if lang == "zh":
        return f"{y}年" + (f"{m}月" if m else "") + (f"{d}日" if d else "")
    month = MONTHS[lang][m - 1] if m else ""
    first = f"{d}. " if d and lang == "de" else ("1er " if d == 1 else f"{d} ") if d and lang == "fr" else f"{d} " if d else ""
    return f"{first}{month} {y}".strip()


def when(date):
    """A date as a number of years. A bare year or month stands at its middle."""
    p = [int(x) for x in str(date).split("-")]
    return p[0] + (.5 if len(p) == 1 else (p[1] - .5) / 12 if len(p) == 2 else (p[1] - 1 + (p[2] - 1) / 31) / 12)


def value(chart, p, lang):
    """What a point says: its own words, or its number in the chart's own phrase."""
    if p.get("text"):
        return told(p["text"], lang)
    phrase = told(chart.get("phrase") or "{v}", lang)
    if p.get("value") is None:
        return phrase.format(v=SAY[lang]["range"].format(a=number(p["low"], lang), b=number(p["high"], lang)))
    return phrase.format(v=number(p["value"], lang))


def kind(p, lang):
    w = SAY[lang]
    if p["kind"] == "bet" and not p.get("sure"):
        return ""
    return w["bet"].format(p=p["sure"]) if p["kind"] == "bet" else w["forecast"] if p["kind"] == "forecast" else ""


def short(x):
    """An amount stays in one line as long as it is short."""
    return x.replace(" ", "\u00a0") if len(x) <= 16 else x


def pc(x):
    return f"{x:.2f}%"


# ---- the forms ---------------------------------------------------------------------------------------------------

def line(chart, lang):
    """Points in time. Upwards the amount, linear or in multiples."""
    x0, x1 = (when(x) for x in chart["x"])
    y0, y1 = chart["y"]
    high = chart.get("height", 300)
    top, low = 10, high - 26
    log = chart.get("scale") == "log"
    f = math.log if log else float
    left, wide = 3.0, 93.0
    px = lambda d: left + wide * (when(d) - x0) / (x1 - x0)  # noqa: E731
    py = lambda v: low - (low - top) * (f(max(v, y0)) - f(y0)) / (f(y1) - f(y0))  # noqa: E731
    out = []
    for r in chart.get("rows", []):
        y = py(r["value"])
        side = r.get("side", "left")
        x = 'x="0"' if side == "left" else 'x="100%" text-anchor="end"'
        out.append(f'<line class="x-g" x1="0" x2="100%" y1="{y:.1f}" y2="{y:.1f}"/><text class="x-s" {x} y="{y - 5:.1f}">{esc(told(r["label"], lang))}</text>')
    out.append(f'<line class="x-b" x1="0" x2="100%" y1="{low}" y2="{low}"/>')
    for t in chart.get("ticks", []):
        x = px(t["date"])
        at = "end" if x > 88 else "start" if x < 6 else "middle"
        out.append(f'<line class="x-b" x1="{pc(x)}" x2="{pc(x)}" y1="{low}" y2="{low + 5}"/><text class="x-s" x="{pc(x)}" y="{low + 20}" text-anchor="{at}">{esc(told(t.get("label"), lang) or day(t["date"], lang))}</text>')
    for m in chart.get("marks", []):
        x = px(m["date"])
        out.append(f'<line class="x-m" x1="{pc(x)}" x2="{pc(x)}" y1="{m.get("y", 20) + 6}" y2="{low}"/>' + label(m["lines"], pc(x), m.get("y", 20), m.get("anchor", "middle"), lang, 0, "s"))
    dots = []
    for name in dict.fromkeys(p.get("series", "") for p in chart["points"]):
        row = [p for p in chart["points"] if p.get("series", "") == name]
        before = None
        for p in row:
            x = px(p["date"])
            if p.get("value") is None:  # only a range is known: a block from its low to its high end, no middle of ours
                a, b = py(p["high"]), py(p["low"])
                dots.append(dot(chart, p, lang, f'<rect class="x-r" x="{pc(x)}" y="{a:.1f}" width="10" height="{max(b - a, 4):.1f}" transform="translate(-5 0)"/>', x, (a + b) / 2))
            else:
                y = py(p["value"])
                if before and p["kind"] != "alone" and not p.get("gap"):
                    # a line ends at the edge of an empty ring: the ring is filled with the ground
                    out.append(f'<line class="{"x-d" if p["kind"] != "measured" else "x-l"}" x1="{pc(before[0])}" y1="{before[1]:.1f}" x2="{pc(x)}" y2="{y:.1f}"/>')
                if p.get("low") is not None:
                    out.append(f'<line class="x-w" x1="{pc(x)}" x2="{pc(x)}" y1="{py(p["high"]):.1f}" y2="{py(p["low"]):.1f}"/>')
                r = 7 if p["kind"] != "measured" else 5
                way = ""
                if p.get("dir"):  # "at least" and "less than": the bet is won on this side of the ring
                    s = -1 if p["dir"] == "up" else 1
                    way = f'<path class="x-a" transform="translate(0 {y:.1f})" d="M0 {s * 9}V{s * 25}M-5 {s * 20}L0 {s * 26}L5 {s * 20}"/>'
                    way = f'<svg x="{pc(x)}" y="0" overflow="visible">{way}</svg>'
                dots.append(way + dot(chart, p, lang, f'<circle class="x-{p["kind"]}" cx="{pc(x)}" cy="{y:.1f}" r="{r}"/>', x, y))
                if p["kind"] == "measured" or not before:
                    before = (x, y)
            if p.get("show"):
                s = p["show"]
                words = told(s["lines"], lang) if isinstance(s.get("lines"), dict) else s.get("lines")
                words = words or [value(chart, p, lang), kind(p, lang) or day(p["date"], lang)]
                at = s.get("anchor", "middle")
                y = py(p["value"] if p.get("value") is not None else p["high"])
                dots.append(label(words, pc(x), y + s.get("dy", -14), at, lang, s.get("dx", 0)))
    for t in chart.get("words", []):
        dots.append(label(t["lines"], pc(px(t["date"])), py(t["value"]) + t.get("dy", 0), t.get("anchor", "start"), lang, t.get("dx", 0), t.get("class", "v")))
    return (f'<div class="ch-plot" data-hint="{esc(SAY[lang]["hint"])}"><svg width="100%" height="{high}" role="img" aria-label="{esc(told(chart["title"], lang))}">{"".join(out)}{"".join(dots)}</svg></div>')


def dot(chart, p, lang, mark, x, y):
    """A point, with what it says for the script and for a mouse at rest."""
    known = told(p.get("range"), lang) or (SAY[lang]["range"].format(a=number(p["low"], lang), b=number(p["high"], lang)) if p.get("low") is not None and p.get("value") is not None else "")
    name = told(p.get("name"), lang)
    say = (f'{day(p["date"], lang) if not p.get("day") else told(p["day"], lang)}{COLON.get(lang, ": ")}' + value(chart, p, lang) + (f" ({known})" if known else "") + (f". {name}" if name else "") + (f', {kind(p, lang)}' if kind(p, lang) else ""))
    if lang == "zh":
        say = say.replace(" (", "（").replace(")", "）").replace(". ", "。").replace(", ", "，")
    return f'<g class="x-pt" data-x="{x:.2f}" data-y="{y:.1f}" data-say="{esc(say)}">{mark}<title>{esc(say)}</title></g>'


def label(lines, x, y, anchor, lang, dx=0, cls="v"):
    """Lines of words at a point. The last line stands at y, the others above it when they go up."""
    lines = told(lines, lang) if isinstance(lines, dict) else [told(t, lang) for t in lines]
    if y < 0 or not lines:
        return ""
    return "".join(f'<text class="x-{cls if not i else "s"}" x="{x}" dx="{dx}" y="{y + 17 * i:.1f}" text-anchor="{anchor}">{esc(t)}</text>' for i, t in enumerate(lines))


def bars(chart, lang):
    """One amount under the other, each with its name and its number in words above it."""
    top = chart["max"]
    least = chart.get("min", 0)
    at = lambda v: 100 * (v - least) / (top - least)  # noqa: E731
    out, group = [], None
    for p in chart["points"]:
        if told(p.get("group"), lang) != (group or ""):
            group = told(p.get("group"), lang)
            out.append(f'<li class="ch-g">{esc(group)}</li>')
        v, zero = p.get("value"), at(0)
        if v is None:
            body = f'<rect class="x-measured" x="{pc(zero)}" y="1" width="{pc(at(p["low"]) - zero)}" height="16"/><rect class="x-forecast" x="{pc(at(p["low"]))}" y="1" width="{pc(at(p["high"]) - at(p["low"]))}" height="16"/>'
        elif v == 0 and p.get("dir"):  # "more than nothing": an arrow, no length of ours
            body = f'<svg x="{pc(zero)}" y="0" overflow="visible"><path class="x-a" d="M2 9H44M37 3L45 9L37 15"/></svg>'
        else:
            a, b = sorted((zero, at(v)))
            body = f'<rect class="x-{p["kind"]}" x="{pc(a)}" y="1" width="{pc(max(b - a, .4))}" height="16"/>'
        if least < 0:
            body += f'<line class="x-b" x1="{pc(zero)}" x2="{pc(zero)}" y1="0" y2="18"/>'
        more = kind(p, lang)
        if p["kind"] == "forecast" and p.get("plain"):
            more = ""
        out.append(f'<li><p><span>{esc(told(p["label"], lang))}{f"<i>{esc(more)}</i>" if more else ""}</span><b>{esc(short(value(chart, p, lang)))}</b></p><svg width="100%" height="18" aria-hidden="true">{body}</svg></li>')
    return f'<ul class="ch-list">{"".join(out)}</ul>'


def dates(chart, lang):
    """Who expects or plans what by when. Every line begins on New Year's Eve 2027; the longer it is, the further away the date."""
    x0, x1 = (when(x) for x in chart["x"])
    at = lambda d: 1.5 + 96.5 * (when(d) - x0) / (x1 - x0)  # noqa: E731
    base = at("2027-12-31")
    top = "".join(f'<text class="x-s" x="{pc(at(t["date"]))}" y="13" text-anchor="{"start" if at(t["date"]) < 12 else "end" if at(t["date"]) > 92 else "middle"}">{esc(told(t.get("label"), lang) or t["date"][:4])}</text>'
                  f'<line class="x-b" x1="{pc(at(t["date"]))}" x2="{pc(at(t["date"]))}" y1="19" y2="26"/>' for t in chart["ticks"])
    out = [f'<li class="ch-axis" aria-hidden="true"><svg width="100%" height="26">{top}<line class="x-b" x1="0" x2="100%" y1="26" y2="26"/></svg></li>']
    for p in chart["points"]:
        a, b = at(p["date"]), at(p.get("until", p["date"]))
        body = f'<line class="x-b" x1="{pc(base)}" x2="{pc(base)}" y1="0" y2="20"/>'
        if p["kind"] == "bet":
            body += f'<circle class="x-bet" cx="{pc(a)}" cy="10" r="7"/>'
        elif p.get("came"):  # expected for later, and it came before
            c = at(p["came"])
            body += f'<line class="x-d" x1="{pc(c)}" x2="{pc(a)}" y1="10" y2="10"/><circle class="x-forecast" cx="{pc(a)}" cy="10" r="6"/><circle class="x-measured" cx="{pc(c)}" cy="10" r="6"/>'
        else:
            body += f'<line class="x-l" x1="{pc(base)}" x2="{pc(a)}" y1="10" y2="10"/>'
            if p.get("until"):
                body += f'<rect class="x-measured" x="{pc(a)}" y="4" width="{pc(b - a)}" height="12"/>'
            elif p.get("open"):  # from then on, or later
                body += f'<circle class="x-measured" cx="{pc(a)}" cy="10" r="6"/><line class="x-d" x1="{pc(a)}" x2="98.5%" y1="10" y2="10"/><svg x="98.5%" y="0" overflow="visible"><path class="x-a2" d="M-7 4L0 10L-7 16"/></svg>'
            else:
                body += f'<circle class="x-measured" cx="{pc(a)}" cy="10" r="6"/>'
        more = told(p.get("more"), lang) or (kind(p, lang) if p.get("sure") else "")
        out.append(f'<li><p><span>{f"<strong>{esc(named(p, lang))}</strong> " if p.get("who") else ""}{esc(told(p["label"], lang))}{f"<i>{esc(more)}</i>" if more else ""}</span><b>{esc(short(told(p["text"], lang)))}</b></p>'
                   f'<svg width="100%" height="20" aria-hidden="true">{body}</svg></li>')
    return f'<ul class="ch-list ch-when">{"".join(out)}</ul>'


def squares(chart, lang):
    """One square for each: how many of all."""
    out = []
    for s in chart["sets"]:
        cols, marks, i = chart["columns"], [], 0
        for g in s["groups"]:
            for _ in range(g["value"]):
                x, y = i % cols * 12 + 1, i // cols * 12 + 1
                marks.append(f'<rect class="x-{g["kind"]}" x="{x}" y="{y}" width="10" height="10"/>')
                i += 1
        rows = -(-i // cols)
        said = "".join(f'<li><svg width="16" height="16" aria-hidden="true"><rect class="x-{g["kind"]}" x="2" y="2" width="12" height="12"/></svg><span>{esc(told(g["label"], lang))}{f"<i>{esc(kind(g, lang))}</i>" if kind(g, lang) and not g.get("plain") else ""}</span></li>' for g in s["groups"] if g.get("label"))
        head = f'<p class="ch-g">{esc(told(s["label"], lang))}</p>' if s.get("label") else ""
        out.append(f'{head}<svg class="ch-sq" viewBox="0 0 {cols * 12} {rows * 12}" role="img" aria-label="{esc(told(chart["title"], lang))}">{"".join(marks)}</svg><ul class="ch-key">{said}</ul>')
    return "".join(out)


def table(head, rows, lang):
    cell = lambda x: linked(x, lang)  # noqa: E731
    top = "".join(f'<th scope="col">{esc(told(h, lang))}</th>' for h in head)
    body = "".join("<tr>" + "".join(f'<th scope="row">{cell(c)}</th>' if not i else f"<td>{cell(c)}</td>" for i, c in enumerate(r)) + "</tr>" for r in rows)
    return f'<div class="ch-tab"><table><thead><tr>{top}</tr></thead><tbody>{body}</tbody></table></div>'


def linked(x, lang):
    """A cell: words, or words with their source, or several of them one below the other."""
    if isinstance(x, list):
        return "<br>".join(linked(y, lang) for y in x if y)
    if isinstance(x, dict) and "url" in x:
        return f'<a href="{esc(x["url"])}">{esc(told(x["name"], lang))}</a>'
    return esc(told(x, lang))


def numbers(chart, lang):
    """The same as a table: what, how much, from where."""
    w = SAY[lang]
    rows = []
    if chart["type"] == "squares":
        points = [g | {"label": g.get("label") or s.get("label"), "group": s.get("label")} for s in chart["sets"] for g in s["groups"] if g.get("label")]
    else:
        points = chart["points"]
    for p in points:
        name = [told(p.get("group") if chart["type"] != "line" else None, lang), " ".join(x for x in (named(p, lang), told(p.get("label") or p.get("name"), lang)) if x)]
        if chart["type"] == "line":
            series = told(next((s["label"] for s in chart.get("series", []) if s["id"] == p.get("series")), None), lang)
            name = [series, told(p.get("day"), lang) or day(p["date"], lang), told(p.get("name"), lang)]
        much = [value(chart, p, lang) if chart["type"] != "squares" else number(p["value"], lang)]
        if p.get("low") is not None and p.get("value") is not None:
            much.append("(" + (told(p.get("range"), lang) or w["range"].format(a=number(p["low"], lang), b=number(p["high"], lang))) + ")")
        if kind(p, lang) and not p.get("plain") and not p.get("sure"):
            much.append(kind(p, lang))
        if p.get("more"):
            much.append(told(p["more"], lang))
        src = {"name": kind(p, lang), "url": chart["bets"]} if p["kind"] == "bet" and p.get("sure") else chart["sources"][p["source"]] if isinstance(p.get("source"), int) else None
        rows.append([[x for x in name if x], much, src])
    # two columns, on a phone too: the source stands small below its number
    head = "".join(f'<th scope="col">{x}</th>' for x in (w["what"], w["value"]))
    body = "".join(f'<tr><th scope="row">{linked(a, lang)}</th><td>{linked(b, lang)}{f"<small>{linked(s, lang)}</small>" if s else ""}</td></tr>' for a, b, s in rows)
    return f'<div class="ch-tab"><table><thead><tr>{head}</tr></thead><tbody>{body}</tbody></table></div>'


# ---- one figure, and all of them in their essay ---------------------------------------------------------------------

def figure(chart, lang):
    w, chart = SAY[lang], {"bets": "/bets/"} | chart
    form = {"line": line, "bars": bars, "dates": dates, "squares": squares}.get(chart["type"])
    body = form(chart, lang) if form else table(chart["head"], chart["cells"], lang)
    unit = f'<span>{esc(told(chart["unit"], lang))}</span>' if chart.get("unit") else ""
    note = f'<p class="ch-note">{esc(told(chart["note"], lang))}</p>' if chart.get("note") else ""
    links = [f'<a href="{esc(s["url"])}">{esc(told(s["name"], lang))}</a>' for s in chart["sources"]]
    colon, comma = COLON.get(lang, ": "), "、" if lang == "zh" else ", "
    source = f'<p class="ch-src">{w["source"] if len(links) == 1 else w["sources"]}{colon}{comma.join(links)}</p>'
    more = "" if chart["type"] == "table" else f'<details class="ch-num"><summary>{w["numbers"]}</summary>{numbers(chart, lang)}</details>'
    return f'<figure class="ch ch-{chart["type"]}" id="chart-{esc(chart["id"])}"><figcaption><b>{esc(told(chart["title"], lang))}</b>{unit}</figcaption>{body}{note}{source}{more}</figure>'


def bare(x):
    return html.unescape(re.sub(r"<[^>]+>", "", x)) if isinstance(x, str) else ""


def into(parts, charts, lang, n=0, base="/"):
    """Each chart behind the paragraph that begins with the words of its "after", or as many paragraphs further as its "skip" says. A chart that does not find its words is left
    out, with a warning: an essay may be rewritten at any time, and the page is built all the same."""
    lang = lang if lang in SAY else "en"
    behind = {}
    plain = lambda x: re.sub(r"[\s'\"‘’‚‛“”„«»?？!！:：.。,，]+", "", x).casefold()  # noqa: E731  (no spaces, quotes or stops: they differ from hand to hand)
    for c in charts or []:
        head = plain(told(c["after"], lang))
        i = next((i for i, (_, x) in enumerate(parts) if plain(bare(x)).startswith(head)), None)
        if i is None:
            print(f'warning: chart {c["id"]} of essay {n} ({lang}) left out, no paragraph begins with {told(c["after"], lang)!r}', file=sys.stderr)
            continue
        try:
            made = figure(c | {"bets": f"{base}bets/{n}/"}, lang)
        except (KeyError, TypeError, ValueError, IndexError, AttributeError) as e:
            print(f'warning: chart {c["id"]} of essay {n} ({lang}) left out, {type(e).__name__}: {e}', file=sys.stderr)
            continue
        behind.setdefault(min(i + c.get("skip", 0), len(parts) - 1), []).append(["fig", made])
    return [y for i, x in enumerate(parts) for y in (x, *behind.get(i, []))]


def gather(content: Path, out: Path) -> dict:
    data = {str(n): json.loads(f.read_text(encoding="utf-8"))["charts"] for n in range(15) if (f := content / f"{n:02}/charts.json").exists()}
    out.write_text(json.dumps(data, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    return data
