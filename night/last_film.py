#!/usr/bin/env python3
"""The last picture as a film, for the end of the set on YouTube: the drawing of last.js, second by second, with the address in one line and
as a code (--no-code leaves it out).

    uv run --with segno==1.6.6 --with playwright==1.65.2 python night/last_film.py OUT.mp4 [--sound SOUND.wav]     3840 x 2160, 24 pictures a second, 432 of them
    uv run --with segno==1.6.6 --with playwright==1.65.2 python night/last_film.py --still 3,5,8 DIR               single pictures, 1920 x 1080

It begins with one bar of black (129 bpm); the knocks fall on the grid of last.js, and the address stands still from the eighth second on.
"""
import functools
import http.server
import os
import subprocess
import sys
import threading
import time
from pathlib import Path

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
RATE, FRAMES, LEAD = 24, 432, 4 * 60 / 129
PAGE = """<!doctype html><meta charset=utf-8><style>
@font-face { font-family: Archivo; font-weight: 400 900; font-stretch: 62% 125%; src: url(fonts/archivo-latin.woff2); }
html, body { margin: 0; background: #000; overflow: hidden; } canvas { position: absolute; inset: 0; width: 100vw; height: 100vh; }
p { position: absolute; margin: 0; left: 3vw; top: 46vh; color: #fbeee0; font: 900 15.2vh/.9 Archivo; font-stretch: 62%; letter-spacing: -.01em; word-spacing: .05em; text-transform: uppercase; opacity: 0; } p span { display: block; }
</style><canvas></canvas><p><span>Explore the</span><span>interactive</span><span>version</span></p><script src=last.js></script><script type=module>
const { picture, LIGHT, HITS, BEAT } = nightLastPicture; const canvas = document.querySelector("canvas"), line = document.querySelector("p");
canvas.width = innerWidth * devicePixelRatio; canvas.height = innerHeight * devicePixelRatio; await document.fonts.load("900 40px Archivo");
const draw = await picture(canvas, { film: true, base: "assets/last/", signs: "SHEET" });
window.show = t => { draw(Math.max(0, t), { x: DOOR, foot: .955, tall: .61, name: { x: .03, y: .06, w: .94, h: .225 } }); line.style.opacity = Math.max(0, Math.min(1, (t - LIGHT) / .12)); line.style.transform = `scale(${1 + .05 * Math.exp(-Math.max(0, t - LIGHT) * 9)})`; line.style.transformOrigin = "0 40%"; }; window.ready = 1;
</script>"""


class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *_):
        pass

    def do_GET(self):
        if self.path != "/last-film":
            return super().do_GET()
        code = "--no-code" not in sys.argv
        page = PAGE.replace("SHEET", os.environ.get("LAST_SHEET", "signs.webp")).replace("DOOR", ".83" if code else ".755")
        if code:  # for a television: whoever has the phone in his hand need not type. Capitals make it a code of 25 squares instead of 29
            import segno

            made = segno.make("HTTPS://LATENT-HEINZELS.COM", error="m", micro=False)
            assert made.version == 2, made.designator
            drawn = made.svg_inline(border=3, dark="#0b0a0a", light="#fbeee0", omitsize=True)
            page = page.replace("900 15.2vh/.9", "900 13.9vh/.9").replace("</p>", f'</p><p style="left:46.6vw;top:44.5vh;width:36vh;line-height:0">{drawn}</p>')
            page = page.replace('line = document.querySelector("p")', '[line, code] = document.querySelectorAll("p")').replace("line.style.transform =", "code.style.opacity = line.style.opacity; line.style.transform =")
        page = page.encode()
        self.send_response(200)
        self.send_header("Content-Type", "text/html; charset=utf-8")
        self.send_header("Content-Length", str(len(page)))
        self.end_headers()
        self.wfile.write(page)


def main(args):
    server = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Quiet, directory=str(ROOT)))
    threading.Thread(target=server.serve_forever, daemon=True).start()
    still = args[args.index("--still") + 1] if "--still" in args else ""
    sound = args[args.index("--sound") + 1] if "--sound" in args else ""
    out = Path(args[-1] if still else args[0])
    with sync_playwright() as p:
        browser = p.chromium.launch(args=["--use-angle=metal", "--enable-gpu", "--ignore-gpu-blocklist"])
        page = browser.new_page(viewport={"width": 1920, "height": 1080}, device_scale_factor=1 if still else 2)
        page.on("pageerror", lambda error: sys.exit(str(error)))
        page.goto(f"http://127.0.0.1:{server.server_address[1]}/last-film")
        for _ in range(200):
            if page.evaluate("window.ready"):
                break
            time.sleep(0.1)
        if still:
            out.mkdir(parents=True, exist_ok=True)
            for at in still.split(","):
                page.evaluate(f"show({float(at) - LEAD})")
                page.screenshot(path=str(out / f"last-{at}.jpg"), type="jpeg", quality=93)
            return
        part = out.with_name("part-" + out.name)
        ears = ["-i", sound, "-map", "0:v", "-map", "1:a", "-c:a", "aac", "-b:a", "256k"] if sound else ["-an"]
        colour = ["-vf", "scale=out_color_matrix=bt709:out_range=tv,format=yuv420p", "-color_primaries", "bt709", "-color_trc", "bt709", "-colorspace", "bt709", "-color_range", "tv"]
        film = subprocess.Popen(["ffmpeg", "-y", "-loglevel", "error", "-f", "image2pipe", "-framerate", str(RATE), "-c:v", "png", "-i", "-", *ears, *colour,
                                 "-c:v", "hevc_videotoolbox", "-b:v", "80M", "-tag:v", "hvc1", "-r", str(RATE), "-movflags", "+faststart", str(part)], stdin=subprocess.PIPE)
        for frame in range(FRAMES):
            page.evaluate(f"show({frame / RATE - LEAD})")
            film.stdin.write(page.screenshot(type="png"))
        film.stdin.close()
        if film.wait():
            sys.exit("ffmpeg failed")
        part.rename(out)


if __name__ == "__main__":
    main(sys.argv[1:])
