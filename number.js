// "Your number" on the page about 2027: how sure is somebody that the year will be ten years long, from 0 to 100? The painting of the year fills as far as the number goes. First the
// visitor's own number, then Helmut's and his AIs': whoever has seen ours first says ours. Out of the three comes a picture to share, made here, on this device.
// The number is kept in this browser alone ("stay-close-number"; the privacy notice names it, "Forget them now" in the making-of takes it away with the others). Nothing is sent.
(() => {
  const KEY = "stay-close-number";
  const TYPE = 'Archivo, "PingFang SC", "Noto Sans SC", "Microsoft YaHei", "Helvetica Neue", Arial, sans-serif';
  const kept = () => { try { const n = JSON.parse(localStorage.getItem(KEY)); return Number.isInteger(n) && n >= 0 && n <= 100 ? n : null; } catch { return null; } };
  const keep = n => { try { if (n === null) localStorage.removeItem(KEY); else localStorage.setItem(KEY, String(n)); } catch { /* it holds as long as the page */ } };
  const put = (text, values) => text.replace(/\{(\w+)\}/g, (_, name) => values[name]);

  // The words of a line that fit into a width; in Chinese every sign may end a line, but none begins with a full stop.
  function wrap(pen, text, room) {
    const broken = narrower => split(pen, text, room - narrower);
    let less = 0;
    while (less < room * .5 && broken(less + 12).length === broken(0).length) less += 12; // lines of about the same length: no word stands alone
    return broken(less);
  }
  function split(pen, text, room) {
    const lines = [""];
    for (const word of text.match(/十年|[^\s\u3000-\u9fff\uff00-\uffef]+\s*|[\u3000-\u9fff\uff00-\uffef][，。？！、：]*\s*/g) || []) {
      const now = lines[lines.length - 1];
      if (now && pen.measureText((now + word).trimEnd()).width > room) lines.push(word); else lines[lines.length - 1] = now + word;
    }
    return lines.map(line => line.trimEnd());
  }

  // Upright, 1080 by 1350: the question, the year with my part of it in colour, the three numbers, the address.
  async function print(art, words, n) {
    const [W, H, edge] = [1080, 1350, 72];
    await Promise.all([art.decode?.().catch(() => {}), ...["700 100px", "500 40px"].map(font => document.fonts.load(`${font} Archivo`, words.ask + words.mine).catch(() => {}))]);
    const canvas = Object.assign(document.createElement("canvas"), { width: W, height: H });
    const pen = canvas.getContext("2d");
    pen.fillStyle = "#060404"; pen.fillRect(0, 0, W, H);
    pen.textBaseline = "alphabetic";
    const lines = (text, size, weight, colour, y, step = 1.12) => {
      pen.font = `${weight} ${size}px ${TYPE}`; pen.fillStyle = colour;
      for (const line of wrap(pen, text, W - 2 * edge)) { pen.fillText(line, edge, y); y += size * step; }
      return y;
    };
    lines(words.ask, 84, 700, "#ffc4a3", edge + 72, 1.08);
    const [top, high] = [330, Math.round(W * art.naturalHeight / art.naturalWidth)];
    pen.globalAlpha = .2; pen.filter = "none"; pen.drawImage(art, 0, top, W, high);
    pen.globalAlpha = 1;
    const cut = Math.round(W * n / 100);
    if (cut) pen.drawImage(art, 0, 0, art.naturalWidth * n / 100, art.naturalHeight, 0, top, cut, high);
    pen.fillStyle = "#ffc4a3"; pen.fillRect(Math.min(W - 8, Math.max(0, cut - 4)), top - 14, 8, high + 28);
    pen.textAlign = "center"; pen.font = `700 34px ${TYPE}`; pen.fillStyle = "#cdb9ab"; // where the two others stand
    for (const at of [words.ais, words.his]) { const x = W * at / 100; pen.fillRect(x - 2, top + high + 2, 4, 14); pen.fillText(String(at), x, top + high + 52); }
    pen.textAlign = "left";
    let y = lines(words.mine, 150, 700, "#fff4ea", top + high + 220);
    y -= 40;
    for (const each of words.ours) y = lines(each, 58, 700, "#ffc4a3", y, 1.25);
    lines(words.foot, 38, 500, "#cdb9ab", H - edge);
    return new Promise(done => canvas.toBlob(done, "image/jpeg", .92));
  }

  (window.sitePage || (init => init(new AbortController().signal)))(signal => {
    const box = document.querySelector(".yn");
    if (!box) return;
    const $ = css => box.querySelector(css);
    const words = JSON.parse($("script").textContent);
    const [year, range, art, say, line] = [".yn-year", "input", ".yn-lit", ".yn-say", ".yn-line"].map($);
    const { his, ais } = words;
    let mine = kept();
    let file = null; // the picture of the number that stands there
    let turn = 0;

    function show(n) { // while it slides: only the painting and the number
      year.style.setProperty("--n", n ?? 0);
      year.classList.toggle("set", n !== null);
      range.value = String(n ?? 50);
      const said = n === null ? words.none : put(words.unit, { n });
      range.setAttribute("aria-valuetext", said);
      $(".yn-n").textContent = n === null ? "?" : said;
    }
    const near = n => n === his ? words.same_his : n === ais ? words.same_ais : n > his ? words.over : n < ais ? words.under : n - ais > his - n ? words.near_his : words.near_ais;
    const picture = n => print(art, { ...words, mine: put(words.mine, { n }) }, n);
    function draw() {
      show(mine);
      const there = mine !== null;
      for (const css of [".yn-ours", ".yn-do", ".yn-keep", ".hfl"]) $(css).hidden = !there;
      const text = there ? put(words.say, { n: mine }) : words.first;
      if (say.textContent !== text) say.textContent = text;
      line.textContent = there ? near(mine) : "";
      file = null;
      if (!there) return;
      const [now, n] = [++turn, mine];
      picture(n).then(blob => { if (now === turn && blob) file = new File([blob], `2027-${n}.jpg`, { type: "image/jpeg" }); }).catch(() => {});
    }
    const choose = n => { mine = n; keep(n); draw(); };

    range.addEventListener("input", () => show(Number(range.value)), { signal });
    range.addEventListener("change", () => choose(Number(range.value)), { signal });
    // The whole painting takes the finger. A thumb that only scrolls over it changes nothing: a line across is a slide, a line down is the page's.
    let hand = null;
    const under = event => { const r = year.getBoundingClientRect(); return Math.round(Math.max(0, Math.min(1, (event.clientX - r.left) / r.width)) * 100); };
    year.addEventListener("pointerdown", event => {
      if (event.button) return;
      hand = { x: event.clientX, y: event.clientY, on: event.pointerType === "mouse" };
      year.setPointerCapture(event.pointerId);
      if (hand.on) { event.preventDefault(); range.focus({ preventScroll: true }); show(under(event)); }
    }, { signal });
    year.addEventListener("pointermove", event => {
      if (!hand) return;
      if (!hand.on && Math.abs(event.clientX - hand.x) > 6 && Math.abs(event.clientX - hand.x) > Math.abs(event.clientY - hand.y)) hand.on = true;
      if (hand.on) show(under(event));
    }, { signal });
    year.addEventListener("pointerup", event => { if (hand) { hand = null; choose(under(event)); } }, { signal });
    year.addEventListener("pointercancel", () => { hand = null; show(mine); }, { signal });

    const said = (button, text) => { const before = button.dataset.word ||= button.textContent; button.textContent = text; setTimeout(() => { button.textContent = before; }, 2000); };
    const url = new URL(words.url, location.origin).href;
    const text = () => put(words.text, { n: mine });
    const [share, copy] = [$(".yn-share"), $(".yn-copy")];
    // Where the device has no sheet for a picture, the picture is saved.
    const sheet = (() => { try { return Boolean(navigator.canShare?.({ files: [new File(["x"], "x.jpg", { type: "image/jpeg" })] })); } catch { return false; } })();
    if (!sheet) share.textContent = words.save;
    share.addEventListener("click", () => {
      if (!file) return; // it is ready a moment after the number
      if (sheet) { navigator.share({ files: [file], text: `${text()} ${url}` }).catch(() => {}); return; }
      const address = URL.createObjectURL(file);
      Object.assign(document.createElement("a"), { href: address, download: file.name }).click();
      setTimeout(() => URL.revokeObjectURL(address), 60000);
    }, { signal });
    copy.addEventListener("click", () => navigator.clipboard.writeText(`${text()}\n${url}`).then(() => said(copy, words.copied), () => prompt(words.ask, `${text()} ${url}`)), { signal });
    $(".yn-forget").addEventListener("click", () => { choose(null); range.focus({ preventScroll: true }); }, { signal });
    addEventListener("storage", event => { if (event.key === KEY || event.key === null) { mine = kept(); draw(); } }, { signal });
    document.addEventListener("click", event => { if (event.target.closest?.(".forget")) setTimeout(() => { mine = kept(); draw(); }, 0); }, { signal });
    box.hidden = false;
    if (art.complete) draw(); else { draw(); art.addEventListener("load", draw, { once: true, signal }); }
    window.nightNumber = { file: () => file, set: choose, picture };
  });
})();
