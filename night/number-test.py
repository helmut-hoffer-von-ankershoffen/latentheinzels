"""number-test.py [ADDRESS] : "Your number" on the page about 2027, as a visitor meets it, in four languages, on phones and at a desk.

First his own number, then ours; the painting fills as far; it is kept in this browser alone and nothing is sent; a thumb that only scrolls changes nothing; the picture and the
text to share carry the three numbers and the long address, which shows a picture in a messenger; it needs no yes to the statistics.

    uv run --with playwright==1.65.2 python night/number-test.py http://127.0.0.1:8877
"""
import sys

from playwright.sync_api import sync_playwright

BASE = (sys.argv[1] if len(sys.argv) > 1 else "http://127.0.0.1:8877").rstrip("/")
PAGE = "stay-close-until-we-see-the-light/2027/#your-number"
SAYS = {"": "I say 40. Helmut says 60. His AIs say 15.", "de/": "Ich sage 40. Helmut sagt 60. Seine KIs sagen 15.", "fr/": "Je dis 40. Helmut dit 60. Ses IA disent 15.", "zh/": "我说40。Helmut说60。他的AI说15。"}
SHEET = "window.sent = []; navigator.canShare = d => Boolean(d && d.files); navigator.share = d => { sent.push([d.text, d.files.length, d.files[0].type, d.files[0].size]); return Promise.resolve(); };"
bad: list[str] = []


def want(what, is_so):
    if not is_so:
        bad.append(what)


with sync_playwright() as play:
    for name, size, language in [("webkit", (390, 664), x) for x in SAYS] + [("webkit", (320, 568), "fr/"), ("webkit", (320, 568), "de/"), ("chromium", (390, 844), ""), ("chromium", (1440, 900), "de/")]:
        browser = getattr(play, name).launch()
        phone = size[0] < 1000
        page = browser.new_context(viewport={"width": size[0], "height": size[1]}, has_touch=phone, is_mobile=phone).new_page()
        where = f"{name} {size[0]}x{size[1]} /{language}"
        asked, faults = [], []
        page.route("**/count", lambda route: route.abort())
        page.on("pageerror", lambda error, faults=faults: faults.append(str(error)))
        page.add_init_script(SHEET)
        page.goto(f"{BASE}/{language}{PAGE}", wait_until="load")
        page.wait_for_timeout(1500)
        page.evaluate("dispatchEvent(new Event('touchmove'))")  # the question about statistics stands, unanswered
        page.wait_for_timeout(900)
        text = lambda css: page.evaluate("css => { const x = document.querySelector('.yn ' + css); return x && x.getClientRects().length ? x.textContent : null }", css)  # noqa: B023, E731
        kept = lambda: page.evaluate("localStorage.getItem('stay-close-number')")  # noqa: B023, E731
        want(f"{where}: ours stand there before his own number", text(".yn-ours") is None and text(".yn-n") == "?")
        x, y, w, h = page.evaluate("(() => { const r = document.querySelector('.yn-year').getBoundingClientRect(); return [r.left, r.top, r.width, r.height] })()")
        top = page.evaluate("([x, y]) => Boolean(document.elementFromPoint(x, y)?.closest('.yn-year'))", [x + w * .4, y + h * .5])
        want(f"{where}: the painting is out of sight or covered ({round(y)} to {round(y + h)})", top and y > 0 and y + h < size[1])
        # a thumb on its way down
        page.evaluate("""([x, y]) => { const year = document.querySelector('.yn-year'); const go = (type, y) => year.dispatchEvent(new PointerEvent(type, { bubbles: true, pointerId: 1, pointerType: 'touch', clientX: x, clientY: y }));
          year.setPointerCapture = () => {}; go('pointerdown', y); go('pointermove', y - 30); go('pointercancel', y - 60); }""", [x + w * .8, y + h * .5])
        want(f"{where}: a thumb that only scrolls has set a number", text(".yn-n") == "?" and kept() is None)
        page.on("request", lambda request, asked=asked: asked.append(request.url) if not request.url.startswith(("data:", "blob:")) else None)
        if phone:
            page.touchscreen.tap(x + w * .4, y + h * .5)
        else:
            page.mouse.move(x + w * .1, y + h * .5)
            page.mouse.down()
            page.mouse.move(x + w * .4, y + h * .5, steps=5)
            page.mouse.up()
        page.wait_for_timeout(1500)
        want(f"{where}: it says {text('.yn-say')!r}", text(".yn-say") == SAYS[language])
        want(f"{where}: kept is {kept()!r}", kept() == "40")
        page.click(".yn-share")
        page.wait_for_timeout(300)
        sent = page.evaluate("sent")
        want(f"{where}: shared was {sent}", len(sent) == 1 and sent[0][1:3] == [1, "image/jpeg"] and sent[0][3] > 60000 and all(each in sent[0][0] for each in ("40", "60", "15", f"/{language}{PAGE}")))
        page.keyboard.press("Tab")
        page.focus(".yn input")
        page.keyboard.press("ArrowRight")
        page.wait_for_timeout(500)
        want(f"{where}: the arrow key gives {kept()!r}", kept() == "41" and "2027" in page.evaluate("location.pathname"))
        want(f"{where}: something was asked of the net: {asked[:3]}", not [each for each in asked if "/media/" not in each and "/assets/" not in each and not each.endswith("/likes")])
        want(f"{where}: Google was loaded without a yes", not page.evaluate("Boolean(window.gtag)"))
        page.reload(wait_until="load")
        page.wait_for_timeout(1300)
        want(f"{where}: after a reload it is {text('.yn-n')!r}", (text(".yn-n") or "").startswith("41"))
        want(f"{where}: the page is wider than the window", page.evaluate("document.documentElement.scrollWidth <= innerWidth"))
        page.click(".yn-forget")
        page.wait_for_timeout(300)
        want(f"{where}: forgotten, and still there", kept() is None and text(".yn-ours") is None)
        want(f"{where}: {faults}", not faults)
        browser.close()
print(f"number: {len(bad)} findings")
for each in bad:
    print("  ", each)
sys.exit(bool(bad))
