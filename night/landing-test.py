"""landing-test.py [ADDRESS] [question|place] : what a friend's link shows on a phone, on the first visit, with nothing chosen yet.

1. While the question about statistics stands, "Play the track" of the night is in sight and takes the finger, and so do both answers, which are equally large.
2. The page stands at the night its address names until a hand is on it: when something above it changes its height late, when the window gets another width,
   when an old line of another night lies in the history. (25 December 2026: once in seven loads night 8 became night 14.)

    uv run --with playwright==1.65.2 python night/landing-test.py http://127.0.0.1:8877        the local build; its nights stand at /8/
    uv run --with playwright==1.65.2 python night/landing-test.py https://latent-heinzels.com   the public page
"""
import sys

from playwright.sync_api import sync_playwright

BASE = (sys.argv[1] if len(sys.argv) > 1 else "http://127.0.0.1:8877").rstrip("/")
FOLDER = "" if "127.0.0.1" in BASE else "stay-close-until-we-see-the-light/"
SIZES = {"webkit": [(390, 664), (390, 844), (320, 568), (664, 390), (844, 390)], "chromium": [(390, 664), (1440, 900)]}
MOVIE = "movie/" if FOLDER else "play/"
LANGUAGES = ("", "de/", "fr/", "zh/")
NIGHTS = range(1, 15) if "quick" not in sys.argv else (8,)
SHOWN = """n => {
  const box = document.querySelector('.consent'); const c = box.getBoundingClientRect(); const out = [];
  if (getComputedStyle(box).display === 'none') return ['the question does not stand'];
  const hit = (node, name) => {
    if (!node) { out.push(name + ' is missing'); return null; }
    const r = node.getBoundingClientRect(); const bar = document.querySelector('.night-bar').getBoundingClientRect();
    if (r.top < 0 || r.bottom > innerHeight) out.push(`${name} is out of sight (${Math.round(r.top)} to ${Math.round(r.bottom)} of ${innerHeight})`);
    for (const [x, y] of [[.5, .5], [.06, .5], [.94, .5], [.5, .25], [.5, .75]]) {
      const top = document.elementFromPoint(r.left + r.width * x, r.top + r.height * y);
      if (!top || !(node.contains(top) || top.contains(node) && top.matches('button, a'))) { out.push(`${name} is covered by ${top?.className || top?.tagName}`); break; }
    }
    return r;
  };
  const night = document.querySelector(`main > [data-stop="${n}"]`);
  hit(night.querySelector('.play [data-play]'), 'play');
  hit(document.querySelector('.night-bar .nb-play'), 'play in the bar');
  const [no, yes] = [hit(box.querySelector('.consent-decline'), 'decline'), hit(box.querySelector('.consent-allow'), 'accept')];
  if (no && yes && (Math.abs(no.width - yes.width) > 1 || Math.abs(no.height - yes.height) > 1 || Math.abs(no.top - yes.top) > 1)) out.push('the answers are not equal');
  if (c.top < 0 || c.bottom > innerHeight) out.push('the question is cut');
  return out;
}"""
FREE = """css => {
  const node = [...document.querySelectorAll(css)].find(x => x.getBoundingClientRect().height); if (!node) return [css + ' is missing'];
  const r = node.getBoundingClientRect(); const top = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
  return [r.top < 0 || r.bottom > innerHeight ? 'play is out of sight' : '', node.contains(top) ? '' : 'play is covered by ' + top?.className].filter(Boolean);
}"""
STANDS = """n => [location.pathname.replace(/\\/$/, '').split('/').pop(), Math.round(document.querySelector(`main > [data-stop="${n}"]`).getBoundingClientRect().top)]"""
ONLY = sys.argv[2] if len(sys.argv) > 2 else ""
bad: list[str] = []
seen = 0


def page_of(browser, size, **more):
    context = browser.new_context(viewport={"width": size[0], "height": size[1]}, has_touch=size[0] < 1000, is_mobile=size[0] < 1000, **more)
    page = context.new_page()
    page.route("**/count", lambda route: route.abort())  # a test is no visitor
    page.route("**/*.m4a*", lambda route: route.abort())
    return context, page


def stands(page, n, what):
    got = page.evaluate(STANDS, n)
    if got[0] != str(n) or abs(got[1]) > 2:
        bad.append(f"{what}: night {n} has become {got[0]}, its beginning is {got[1]} pixels away")


with sync_playwright() as play:
    for name, sizes in SIZES.items():
        browser = getattr(play, name).launch()
        for size in sizes if ONLY != "place" else ():
            for language in LANGUAGES:
                context, page = page_of(browser, size)
                for n in NIGHTS if language in ("", "de/") or size == (320, 568) else (3, 8, 12):
                    where = f"{name} {size[0]}x{size[1]} /{language}{n}/"
                    page.goto(f"{BASE}/{language}{FOLDER}{n}/", wait_until="domcontentloaded")
                    page.wait_for_function("() => document.documentElement.classList.contains('scrolls')") if "127.0.0.1" in BASE else page.wait_for_timeout(1200)
                    page.evaluate("dispatchEvent(new Event('touchmove'))")  # the first movement brings the question; otherwise it comes after ten seconds
                    page.wait_for_timeout(900)
                    seen += 1
                    bad.extend(f"{where}: {x}" for x in page.evaluate(SHOWN, n))
                    stands(page, n, where)
                # the movie never asks; its start stands free. The start of the set asks once its two buttons are gone, and Play stays in the bar.
                page.goto(f"{BASE}/{language}{FOLDER}{MOVIE}8/", wait_until="load")
                page.wait_for_timeout(1500)
                page.evaluate("dispatchEvent(new Event('touchmove'))")
                page.wait_for_timeout(900)
                bad.extend(f"{name} {size[0]}x{size[1]} /{language}movie/8/: {x}" for x in page.evaluate(FREE, ".stage [data-play]"))
                page.goto(f"{BASE}/{language}{FOLDER or 'stay-close/'}", wait_until="load")
                page.wait_for_timeout(1200)
                page.evaluate("dispatchEvent(new Event('touchmove')); scrollTo({ top: 1600, behavior: 'instant' })")
                page.wait_for_timeout(1500)
                bad.extend(f"{name} {size[0]}x{size[1]} /{language}start: {x}" for x in page.evaluate(FREE, ".night-bar .nb-play"))
                context.close()
        # the place
        for size in sizes[:2] if ONLY != "question" else ():
            context, page = page_of(browser, size)
            where = f"{name} {size[0]}x{size[1]}"
            page.goto(f"{BASE}/{FOLDER}8/", wait_until="load")
            page.wait_for_timeout(7000)
            page.evaluate("""document.querySelectorAll('main > [data-stop="3"], main > [data-stop="5"], main > [data-stop="6"]').forEach(x => { x.style.height = '900px'; x.style.minHeight = '0'; x.style.overflow = 'hidden'; })""")
            page.wait_for_timeout(700)
            stands(page, 8, f"{where}, less above it after seven seconds")
            page.evaluate("""document.querySelector('main > [data-stop="3"]').style.height = '60000px'""")
            page.wait_for_timeout(700)
            stands(page, 8, f"{where}, more above it")
            page.set_viewport_size({"width": 1024, "height": 768})
            page.wait_for_timeout(700)
            stands(page, 8, f"{where}, a wider window")
            page.set_viewport_size({"width": size[0], "height": size[1]})
            page.wait_for_timeout(700)
            stands(page, 8, f"{where}, the phone again")
            page.evaluate("addEventListener('pagehide', () => history.replaceState({ ...history.state, at: ['14', 0] }, ''))")
            page.reload(wait_until="load")
            page.wait_for_timeout(1500)
            stands(page, 8, f"{where}, a line of night 14 in the history")
            # a hand is stronger: from here on nothing pulls the page back
            page.evaluate("dispatchEvent(new Event('touchstart'))")
            page.evaluate("scrollBy({ top: 500, behavior: 'instant' })")
            page.wait_for_timeout(400)
            if abs(page.evaluate(STANDS, 8)[1] + 500) > 4:
                bad.append(f"{where}: the page does not let itself be scrolled")
            context.close()
            context, page = page_of(browser, size)
            page.goto(f"{BASE}/{FOLDER}8/", wait_until="load")
            page.wait_for_timeout(1000)
            page.evaluate("scrollBy({ top: 700, behavior: 'instant' })")  # the bar at the window's side, a reading aid: no finger, no key
            page.wait_for_timeout(400)
            page.evaluate("""document.querySelector('main > [data-stop="8"]').lastElementChild.style.paddingBottom = '400px'""")
            page.wait_for_timeout(400)
            if abs(page.evaluate(STANDS, 8)[1] + 700) > 4:
                bad.append(f"{where}: who scrolls without a finger is pulled back")
            context.close()
        browser.close()
print(f"landing: {seen} nights loaded, {len(bad)} findings")
for each in bad[:60]:
    print("  ", each)
sys.exit(bool(bad))
