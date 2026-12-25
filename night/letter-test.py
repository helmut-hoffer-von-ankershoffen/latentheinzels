"""letter-test.py [ADDRESS] : the way from the set to Hard Felt's newsletter, in four languages, on phones and at a desk.

It stands once on a page of nights, under the essay of the night somebody came to, never in the movie; beside "Your number" only after a number was given; and once at the end of
the movie. The button leads to the newsletter's own sign-up page and nowhere else, asks for nothing here, says that the letter is in English, and is no louder than the page.

    uv run --with playwright==1.65.2 python night/letter-test.py http://127.0.0.1:8877
"""
import sys

from playwright.sync_api import sync_playwright

BASE = (sys.argv[1] if len(sys.argv) > 1 else "http://127.0.0.1:8877").rstrip("/")
SET = "stay-close-until-we-see-the-light/"
WHERE = "https://hardfelt.substack.com/subscribe"
ENGLISH = {"": "English", "de/": "Englisch", "fr/": "anglais", "zh/": "英文"}
SHOWN = """() => [...document.querySelectorAll('.hfl')].filter(x => x.getClientRects().length).map(x => { const a = x.querySelector('a'); const r = a.getBoundingClientRect(); const top = a.getAttribute('target');
  return { night: x.dataset.night || '', where: a.href, target: top, high: Math.round(r.height), wide: Math.round(r.right), text: x.textContent, fields: x.querySelectorAll('input, form, iframe').length }; })"""
bad: list[str] = []


def want(what, is_so):
    if not is_so:
        bad.append(what)


def right(where, one, language):
    want(f"{where}: leads to {one['where']}", one["where"] == WHERE and one["target"] == "_blank")
    want(f"{where}: there is a field of ours", one["fields"] == 0)
    want(f"{where}: does not say {ENGLISH[language]}", ENGLISH[language] in one["text"] and "Substack" in one["text"])
    want(f"{where}: the button is {one['high']} high", one["high"] >= 44)


with sync_playwright() as play:
    for name, size in (("webkit", (390, 664)), ("webkit", (320, 568)), ("webkit", (844, 390)), ("webkit", (667, 375)), ("chromium", (1440, 900))):
        browser = getattr(play, name).launch()
        for language, n in (("", 8), ("de/", 11), ("fr/", 14), ("zh/", 1)):
            phone = size[0] < 1000
            page = browser.new_context(viewport={"width": size[0], "height": size[1]}, has_touch=phone, is_mobile=phone, reduced_motion="reduce").new_page()
            page.route("**/count", lambda route: route.abort())
            where = f"{name} {size[0]}x{size[1]} /{language}"
            page.goto(f"{BASE}/{language}{SET}{n}/", wait_until="load")
            page.wait_for_timeout(2600)
            shown = page.evaluate(SHOWN)
            want(f"{where}{n}/: it stands {len(shown)} times", len(shown) == 1 and shown[0]["night"] == str(n))
            for one in shown[:1]:
                right(f"{where}{n}/", one, language)
            want(f"{where}{n}/: the page is no longer at its beginning", abs(page.evaluate("n => document.querySelector(`main > [data-stop='${n}']`).getBoundingClientRect().top", n)) <= 2)
            page.evaluate("dispatchEvent(new Event('touchstart')); night.jump('5')")  # on to another night: it does not come again
            page.wait_for_timeout(2200)
            want(f"{where}5/: it came a second time", len(page.evaluate(SHOWN)) == 1)
            want(f"{where}{n}/: the page is wider than the window", page.evaluate("document.documentElement.scrollWidth <= innerWidth"))
            page.goto(f"{BASE}/{language}{SET}2027/#your-number", wait_until="load")
            page.wait_for_timeout(1500)
            want(f"{where}2027/: it stands there before a number", page.evaluate(SHOWN) == [])
            page.evaluate("nightNumber.set(40)")
            page.wait_for_timeout(500)
            shown = page.evaluate(SHOWN)
            want(f"{where}2027/: it stands {len(shown)} times", len(shown) == 1)
            for one in shown[:1]:
                right(f"{where}2027/", one, language)
                want(f"{where}2027/: the day of the bet is missing", "2028" in one["text"])
            page.goto(f"{BASE}/{language}{SET}movie/{n}/", wait_until="load")
            page.wait_for_timeout(2200)
            want(f"{where}movie/: it stands in the movie", page.evaluate(SHOWN) == [])
            page.evaluate("(() => { const box = document.createElement('div'); box.style.cssText = 'position:absolute;inset:0;z-index:50'; document.querySelector('.stage').append(box); nightLast(box); })()")
            page.wait_for_timeout(2000)
            end = page.evaluate("""() => { const all = [...document.querySelectorAll('.nl-letter')]; const a = all[0]; const r = a.getBoundingClientRect(); const top = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
              const go = document.querySelector('.nl-go').getBoundingClientRect(); const side = [...document.querySelectorAll('.nl-side > *')].map(x => x.getBoundingClientRect()); const say = document.querySelector('.nl-say').getBoundingClientRect();
              return { n: all.length, where: a.href, free: a.contains(top), inside: side.every(x => x.top >= 0 && x.bottom <= innerHeight + 1 && x.right <= innerWidth + 1), clear: go.bottom <= r.top && say.bottom <= go.top + 1, lines: Math.round(r.height), text: a.textContent }; }""")
            want(f"{where}end of the movie: {end}", end["n"] == 1 and end["where"] == WHERE and end["free"] and end["inside"] and end["clear"] and (not language or ENGLISH[language].lower() in end["text"].lower()))
            page.context.close()
        browser.close()
print(f"letter: {len(bad)} findings")
for each in bad:
    print("  ", each)
sys.exit(bool(bad))
