// A photograph of the moment on the screen: the frame of the film as it was seen, on white paper, with the name of the track.
// Everything happens in this browser; nothing of the picture is sent anywhere until somebody shares it himself. That one was taken, saved or shared is
// counted, a number for each night (night.js).
// The hook for the page: a button with data-photo takes a picture of the film it stands in. Where a film or the movie has none, this file puts one there.
(() => {
  if (window.nightPhoto) return;
  const WORDS = {
    en: { take: "Take a picture", print: "Your photograph", share: "Share", save: "Save", close: "Close", copy: "Copy picture", keep: "Save picture", link: "Copy link", done: "Copied", ai: "Made with human creativity and AI", midnight: "{place}, midnight, 1 January 2027", breakfast: "{place}, breakfast, 1 January 2027" },
    zh: { take: "拍一张", print: "你的照片", share: "分享", save: "保存", close: "关闭", copy: "复制照片", keep: "保存照片", link: "复制链接", done: "已复制", ai: "由人类创造力与AI共同完成", midnight: "{place}，午夜，2027年1月1日", breakfast: "{place}，早餐，2027年1月1日" },
    fr: { take: "Prends une photo", print: "Ta photo", share: "Partager", save: "Enregistrer", close: "Fermer", copy: "Copier la photo", keep: "Enregistrer la photo", link: "Copier le lien", done: "Copié", ai: "Fait avec la créativité humaine et l’IA", midnight: "{place}, minuit, 1er janvier 2027", breakfast: "{place}, petit déjeuner, 1er janvier 2027" },
    de: { take: "Mach ein Bild", print: "Dein Foto", share: "Teilen", save: "Sichern", close: "Schließen", copy: "Bild kopieren", keep: "Bild sichern", link: "Link kopieren", done: "Kopiert", ai: "Gemacht mit menschlicher Kreativität und KI", midnight: "{place}, Mitternacht, 1. Januar 2027", breakfast: "{place}, Frühstück, 1. Januar 2027" },
  };
  const FILE = ["", "kiritimati", "melbourne", "tokyo", "shanghai", "goa", "tbilisi", "johannesburg", "berlin", "london", "sao-paulo", "new-york", "san-francisco", "honolulu", "berlin"];
  const SET = "Stay Close Until We See the Light, Latent Heinzels";
  const HOME = "latent-heinzels.com";
  // The finest second of each film, chosen by eye, upright and wide. Around it the camera says what it is for (below, "the hint").
  // The light files hold only the first half of a film: a moment beyond it has a second one there.
  const MOMENT = [[], [115, 41], [30], [10], [109, 51], [73, 47], [40], [98, 37], [73], [110, 17], [86, 46], [25], [107, 47], [53], [109, 47]];
  const NOTE = "stay-close-photo"; // {taken}: the privacy notice names it, and night.js forgets it with the rest
  const LONG = 2160;
  const PAPER = "#f8f3e8", INK = "#1d1a16", SOFT = "#6f675a";
  const TYPE = 'Archivo, "PingFang SC", "Noto Sans SC", "Microsoft YaHei", "Helvetica Neue", Arial, sans-serif';
  const ICON = {
    camera: '<path d="M4 8h3l1.7-2.5h6.6L17 8h3a1.5 1.5 0 0 1 1.5 1.5v8A1.5 1.5 0 0 1 20 19H4a1.5 1.5 0 0 1-1.5-1.5v-8A1.5 1.5 0 0 1 4 8z"/><circle cx="12" cy="13.2" r="3.6"/>',
    share: '<path d="M12 3v12M7.5 7.5 12 3l4.5 4.5M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7"/>',
    save: '<path d="M12 3v12M7.5 10.5 12 15l4.5-4.5M5 16v3a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-3"/>',
    close: '<path d="M6 6l12 12M18 6 6 18"/>',
  };
  const $ = (selector, from = document) => from.querySelector(selector);
  const all = (selector, from = document) => [...from.querySelectorAll(selector)];
  const words = () => WORDS[document.documentElement.lang.slice(0, 2)] || WORDS.en;
  const icon = name => `<svg viewBox="0 0 24 24" aria-hidden="true">${ICON[name]}</svg>`;
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  // A page cannot write into the photo album of an iPhone or iPad, and a download lands in Files. The way into Photos is the system's own sheet, "Save Image":
  // there Save opens it with the picture alone. Android shows a download in its gallery by itself, a computer keeps it in its folder (the owner, 24 December 2026).
  const album = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  let box = null; // the print and its buttons
  let busy = false;

  // ----- which film, which second -----

  function aim(button) {
    const stage = $(".stage:not([hidden])");
    if (stage) {
      const { n } = $(".st-pic", stage).dataset;
      const video = $(`.st-scene[data-n="${n}"] > video`, stage) || all(".st-scene > video", stage).pop(); // the next night's lies there already, half a minute early
      return video && { video, n: Number(n) };
    }
    const shown = video => { const r = video.getBoundingClientRect(); return Math.min(r.bottom, innerHeight) - Math.max(r.top, 0); };
    const own = button?.closest(".film");
    const video = own ? $("video[data-loop]", own) : all(".film video[data-loop]").sort((a, b) => shown(b) - shown(a))[0];
    return video && (own || shown(video) > innerHeight * .35) ? { video, n: Number(video.dataset.loop), film: video.closest(".film") } : null;
  }
  // Where a film is as long as its song: the second of the track that this frame belongs to, in the whole film of the movie or in the loop of the page.
  const alone = ({ video, n }) => ("whole" in video.dataset ? 0 : window.night.data().tracks[n - 1].from) + video.currentTime;
  // The second of this place's track that belongs to the picture: where the music is, else where it would be with this frame of the film.
  function second(target_) {
    const { video, n } = target_;
    const night = window.night.data();
    const track = night.tracks[n - 1];
    const long = (night.tracks[n]?.at ?? night.set.length) - track.at;
    const speed = track.bpm / 129;
    let at = window.night.playing() && window.night.track() === n ? window.night.place() - track.at : track.long ? alone(target_) : track.first + (video.currentTime + (track.film * 240) / 129) / speed;
    while (!track.long && at < 1 && video.duration > 1) at += video.duration / speed; // the film goes round
    return Math.max(1, Math.floor(Math.min(at || 0, long - 2)));
  }

  // ----- the frame -----

  function draw(source, width, height) {
    const canvas = document.createElement("canvas");
    [canvas.width, canvas.height] = [width, height];
    canvas.getContext("2d").drawImage(source, 0, 0, width, height);
    return canvas;
  }
  // Safari draws nothing, or black, from a film whose frame is not decoded.
  function empty(canvas) {
    const { data } = draw(canvas, 12, 12).getContext("2d").getImageData(0, 0, 12, 12);
    return !data.some((value, i) => i % 4 < 3 && value > 6);
  }
  const once = (target, type, ms) => new Promise(done => { target.addEventListener(type, done, { once: true }); setTimeout(done, ms); });
  const load = src => new Promise((done, fail) => { const image = new Image(); image.onload = () => done(image); image.onerror = fail; image.src = src; });
  async function frame(video, running) {
    const { videoWidth: w, videoHeight: h } = video;
    if (w && video.readyState >= 2) {
      // while it runs: this very frame, before anything else happens
      const now = running ? draw(video, w, h) : null;
      video.pause();
      if (now && !empty(now)) return now;
      const sought = once(video, "seeked", 1200);
      video.currentTime = Math.max(0, video.currentTime - .001);
      await sought;
      const then = draw(video, w, h);
      if (!empty(then)) return then;
    }
    if (!video.poster) return w ? draw(video, w, h) : null;
    const image = await load(video.poster);
    return draw(image, image.naturalWidth, image.naturalHeight);
  }

  // ----- the print -----

  function wrap(pen, text, width) {
    const lines = [""];
    for (const word of text.match(/[\u3000-\u9fff\uff00-\uffef]|[^\s\u3000-\u9fff\uff00-\uffef]+\s*|\s+/g) || []) {
      const mark = /^[，。！？；：、”’）]/.test(word); // no line begins with one
      if (lines[lines.length - 1] && !mark && pen.measureText(lines[lines.length - 1] + word.trimEnd()).width > width) lines.push("");
      lines[lines.length - 1] += word;
    }
    return lines.map(each => each.trim()).filter(Boolean);
  }
  // The name of the track: on one line, a short one larger; where it does not fit, on two of nearly the same length.
  function entitle(pen, title, size, width) {
    const long = (text, at) => { pen.font = `700 ${at}px ${TYPE}`; return pen.measureText(text).width; };
    const one = Math.min(1.35, width / long(title, size));
    if (one >= 1) return { lines: [title], size: size * one };
    const parts = title.split(" ");
    const two = parts.slice(1).map((_, i) => [parts.slice(0, i + 1).join(" "), parts.slice(i + 1).join(" ")]).map(lines => ({ lines, long: Math.max(...lines.map(each => long(each, size))) })).sort((a, b) => a.long - b.long)[0];
    return two ? { lines: two.lines, size: size * Math.min(1, width / two.long) } : { lines: [title], size: size * one };
  }
  // Where and when, in the reader's language.
  const occasion = n => words()[n === 14 ? "breakfast" : "midnight"].replace("{place}", window.night.data().tracks[n - 1].place);
  // "Bounce. Tokyo, midnight, 1 January 2027."
  function said(n) {
    const { title } = window.night.data().tracks[n - 1];
    const stop = words() === WORDS.zh ? "。" : ".";
    return `${title}${/[.!?…]$/.test(title) ? " " : stop === "." ? ". " : stop}${occasion(n)}${stop}`;
  }
  async function print(picture, n, at) {
    const w = words();
    const { title } = window.night.data().tracks[n - 1];
    const when = occasion(n);
    const where = HOME; // no number and no second in the picture (the owner, 23 December 2026); the shared link still opens this moment
    const wide = picture.width >= picture.height;
    // never larger than the film, and with its paper never longer than LONG
    const fit = Math.min(1, LONG / (wide ? picture.width * 1.06 : picture.height * 1.24));
    const [W, H] = [Math.round(picture.width * fit), Math.round(picture.height * fit)];
    const [edge, gap] = [Math.round(W * (wide ? .03 : .045)), Math.round(W * (wide ? .02 : .035))];
    const size = wide ? { title: W * .0275, soft: W * .0178, small: W * .0155 } : { title: W * .05, soft: W * .0305, small: W * .0275 };
    const font = { title: `700 ${size.title}px ${TYPE}`, soft: `500 ${size.soft}px ${TYPE}`, small: `500 ${size.small}px ${TYPE}` };
    const [sign] = await Promise.all([load(window.night.asset(`/assets/night/lock-${n}.jpg`)).catch(() => null), ...["title", "soft", "small"].map(key => document.fonts.load(font[key].replace(TYPE, "Archivo"), title + SET).catch(() => {}))]);
    const canvas = document.createElement("canvas");
    let pen = canvas.getContext("2d");
    pen.font = font.small;
    const side = wide ? Math.max(pen.measureText(where).width, pen.measureText(w.ai).width) + gap * 2 : 0;
    const pair = pen.measureText(where).width + pen.measureText(w.ai).width + gap <= W; // side by side, else under each other
    const step = { soft: size.soft * 1.42 };
    // The painted sign is as high as the words beside it, from the top of the first capital to the foot of the last line. As it grows they have less room, so the two
    // are brought together in a few steps.
    let [name, soft, high, left] = [null, [], sign ? size.title * 3 : 0, edge];
    for (let i = 0; i < 12; i += 1) {
      left = edge + (sign ? high + gap : 0);
      const room = edge + W - left - side;
      name = entitle(pen, title, size.title, room);
      step.title = name.size * 1.16;
      pen.font = font.soft;
      soft = [...wrap(pen, when, room), ...wrap(pen, SET, room)];
      const now = name.size * .7 + (name.lines.length - 1) * step.title + size.soft * .45 + soft.length * step.soft;
      const same = Math.abs(now - high) < .5;
      high = now;
      if (same) break;
    }
    const foot = wide ? 0 : size.small * (pair ? 2.5 : 3.9); // upright the two small words have a line of their own
    const top = edge + H + Math.round(edge * (wide ? .8 : 1));
    canvas.width = W + 2 * edge;
    canvas.height = Math.round(top + high + foot + edge);
    pen = canvas.getContext("2d");
    pen.fillStyle = PAPER;
    pen.fillRect(0, 0, canvas.width, canvas.height);
    pen.imageSmoothingQuality = "high";
    pen.drawImage(picture, edge, edge, W, H);
    pen.strokeStyle = "rgba(0,0,0,.16)";
    pen.strokeRect(edge - .5, edge - .5, W + 1, H + 1);
    if (sign) pen.drawImage(sign, edge, top, high, high);
    pen.textBaseline = "alphabetic";
    let y = top + name.size * .7; // the foot of the first line
    pen.font = `700 ${name.size}px ${TYPE}`;
    pen.fillStyle = INK;
    name.lines.forEach((each, i) => { if (i) y += step.title; pen.fillText(each, left, y); });
    y += size.soft * .45;
    pen.font = font.soft;
    pen.fillStyle = SOFT;
    for (const each of soft) { y += step.soft; pen.fillText(each, left, y); }
    pen.font = font.small;
    const low = canvas.height - edge;
    if (wide) { pen.textAlign = "right"; pen.fillText(where, edge + W, y - step.soft); pen.fillText(w.ai, edge + W, y); }
    else if (pair) { pen.fillText(where, edge, low); pen.textAlign = "right"; pen.fillText(w.ai, edge + W, low); }
    else { pen.fillText(where, edge, low - size.small * 1.4); pen.fillText(w.ai, edge, low); }
    canvas.window_ = [edge / canvas.width, edge / canvas.height, W / canvas.width, H / canvas.height]; // where the picture lies on the paper
    return canvas;
  }
  const blobOf = (canvas, type, quality) => new Promise(done => canvas.toBlob(done, type, quality));
  const dataOf = blob => new Promise(done => { const reader = new FileReader(); reader.onload = () => done(reader.result); reader.readAsDataURL(blob); });

  // ----- press, look, share -----

  function blink() {
    if (calm.matches) return;
    const white = document.createElement("div");
    white.className = "ph-blink";
    (document.fullscreenElement || document.body).append(white);
    white.addEventListener("animationend", () => white.remove());
    setTimeout(() => white.remove(), 900);
  }
  async function take(button) {
    if (busy || $("dialog[open]")) return;
    const target = aim(button);
    if (!target) return;
    const { video, n } = target;
    busy = true;
    const running = !video.paused;
    const at = second(target);
    video.dataset.held = ""; // night.js leaves a held film alone
    const go = () => { delete video.dataset.held; if (running && video.isConnected) video.play().catch(() => {}); };
    try {
      const caught = frame(video, running); // draws at once
      blink();
      const picture = await caught;
      if (!picture) { go(); return; }
      const canvas = await print(picture, n, at);
      const blob = await blobOf(canvas, "image/jpeg", .9);
      note({ taken: 1 });
      wait = later_();
      window.night.count?.("photo_taken", n);
      const url = `${location.origin}${window.night.address(window.night.data().stops[`play/${n}`] ? `play/${n}` : n)}?t=${at}`;
      show({ canvas, blob, n, text: said(n), url, name: `${FILE[n]}-${n === 14 ? "breakfast" : "midnight"}-stay-close.jpg`, image: await dataOf(blob) }, go);
    } catch { go(); } finally { busy = false; }
  }
  function show({ canvas, blob, n, text, url, name, image }, go) {
    const w = words();
    const told = new Set(); // a photograph counts once for each thing done with it
    const tell = kind => { if (!told.has(kind)) { told.add(kind); window.night.count?.(kind, n); } };
    const file = new File([blob], name, { type: "image/jpeg" });
    const [x, y, width, height] = canvas.window_.map(value => `${(value * 100).toFixed(3)}%`);
    const button = (css, sign, text) => `<button type="button" class="ph-btn ${css}">${icon(sign)}<span>${text}</span></button>`;
    box?.remove();
    box = document.createElement("dialog");
    box.className = `ph-view ${canvas.width > canvas.height ? "wide" : "tall"}`;
    box.tabIndex = -1;
    box.setAttribute("aria-label", w.print);
    box.innerHTML = `<figure class="ph-print"><img alt="" width="${canvas.width}" height="${canvas.height}"><i></i></figure>
      <div class="ph-acts">${button("ph-share", "share", w.share)}<a class="ph-btn ph-save">${icon("save")}<span>${w.save}</span></a>${button("ph-close", "close", w.close)}
      <div class="ph-panel" hidden><button type="button" class="ph-copy">${w.copy}</button><a class="ph-keep">${w.keep}</a><button type="button" class="ph-link">${w.link}</button></div></div>`;
    const print_ = $(".ph-print", box);
    print_.style.setProperty("--r", canvas.width / canvas.height);
    Object.assign($("i", print_).style, { left: x, top: y, width, height });
    Object.assign($("img", box), { src: image, alt: `${w.print}${w === WORDS.zh ? "。" : ". "}${text}` });
    const address = URL.createObjectURL(blob);
    for (const a of all("a", box)) Object.assign(a, { href: address, download: name });
    const panel = $(".ph-panel", box);
    const done = (each, text = each.textContent) => { if (text === w.done) return; each.textContent = w.done; setTimeout(() => { each.textContent = text; }, 2000); };
    box.addEventListener("click", event => {
      const on = css => event.target.closest(css);
      if (event.target === box || on(".ph-close")) { box.close(); return; }
      if (on(".ph-share")) {
        // straight from the press: the file has been ready since the print lay there
        if (navigator.canShare?.({ files: [file] })) navigator.share({ files: [file], title: document.title, text, url }).then(() => tell("photo_shared")).catch(error => { if (error.name !== "AbortError") panel.hidden = false; });
        else panel.hidden = !panel.hidden;
      } else if (on(".ph-copy")) {
        navigator.clipboard.write([new ClipboardItem({ "image/png": blobOf(canvas, "image/png") })]).then(() => { tell("photo_saved"); done($(".ph-copy", box)); }, () => $(".ph-keep", box).click());
      } else if (on(".ph-link")) navigator.clipboard.writeText(url).then(() => { tell("link_copied_photo"); done($(".ph-link", box)); }, () => prompt(w.link, url));
      else if (on(".ph-save, .ph-keep") && album && navigator.canShare?.({ files: [file] })) {
        event.preventDefault();
        navigator.share({ files: [file] }).then(() => tell("photo_saved")).catch(error => {
          if (["AbortError", "InvalidStateError"].includes(error.name)) return; // closed again, or already open
          Object.assign(document.createElement("a"), { href: address, download: name }).click();
          tell("photo_saved");
        });
      } else {
        if (on(".ph-save, .ph-keep")) tell("photo_saved");
        if (!on(".ph-panel")) panel.hidden = true;
      }
    });
    box.addEventListener("close", () => { go(); rested = performance.now() / 1000 + rule.rest; setTimeout(() => URL.revokeObjectURL(address), 60000); box.remove(); });
    document.body.append(box);
    box.showModal();
    box.focus({ preventScroll: true });
  }

  // ----- the button on every film. It beats like the round sign of the movie and by the same chances (watch.js; in the movie that beats a camera in the corner
  // too): small on every kick, now and then big, still where the kick stops and when somebody has paused. While nobody plays anything it breathes slowly, and is
  // big once in some forty seconds. It grows from its lower right corner, away from the bar and the window's edge (photo.css). -----

  const cameras = new Set(); // those on the screen
  let turning = 0;
  const inView = new IntersectionObserver(entries => {
    for (const { target, isIntersecting } of entries) { if (isIntersecting) cameras.add(target); else { cameras.delete(target); target.style.transform = ""; } }
    wake();
  });
  // The second of the set by the music's own clock, which goes on by itself between two reports of the browser.
  const clock = { at: 0, t: 0 };
  function heard() {
    const [at, t] = [window.night.place(), performance.now()];
    const guess = clock.at + (t - clock.t) / 1000;
    if (Math.abs(guess - at) <= .05 && t - clock.t <= 4000) return guess;
    Object.assign(clock, { at, t });
    return at;
  }
  const BREATH = 120 / 129; // two beats
  const later = () => Math.ceil((performance.now() / 1000 + 34 + Math.random() * 12) / BREATH) * BREATH;
  let big = { at: later(), more: .45 };
  function size() {
    const { night } = window;
    if (night.playing()) {
      const track = night.data().tracks[night.track() - 1];
      const count = ((heard() - track.at - track.first) * track.bpm) / 60;
      const k = Math.floor(count);
      const silent = each => (track.gaps || []).some(([from, long]) => each >= from && each < from + long);
      const [more, fall] = window.nightKick?.(k, silent) || [.1, .13];
      return silent(k) ? 1 : 1 + more * Math.exp((-(count - k) * 60) / track.bpm / fall);
    }
    if (night.film.started()) return 1;
    const now = performance.now() / 1000;
    if (now > big.at + 1) big = { at: later(), more: .3 + .3 * Math.random() };
    return 1 + Math.max(.025 - .025 * Math.cos((2 * Math.PI * now) / BREATH), now >= big.at ? big.more * Math.exp(-(now - big.at) / .16) : 0);
  }
  function turn() {
    turning = 0;
    const still = calm.matches || document.hidden || !window.night?.film || Boolean($("dialog[open], .stage:not([hidden])"));
    const scale = still ? 1 : size();
    for (const camera of cameras) camera.style.transform = scale > 1.0005 ? `scale(${scale.toFixed(4)})` : "";
    if (!still && cameras.size) turning = requestAnimationFrame(turn);
  }
  const wake = () => { if (!turning && cameras.size) turn(); };
  // At the upper edge of a film the button would stand half behind the bar: it shows once all of it is above.
  function stand() {
    const edge = $(".night-bar")?.getBoundingClientRect().top ?? innerHeight;
    for (const camera of cameras) camera.parentElement.classList.toggle("ph-above", camera.parentElement.getBoundingClientRect().top <= edge - 8);
  }
  addEventListener("scroll", stand, { passive: true });
  setInterval(() => { wake(); stand(); }, 300);

  function button() {
    const spot = document.createElement("div");
    spot.className = "ph-spot";
    spot.innerHTML = `<button type="button" class="ph-cam" data-photo aria-label="${words().take}" aria-keyshortcuts="p" title="${words().take} (P)">${icon("camera")}</button>`;
    return spot;
  }
  const arrive = () => {
    for (const film of all(".film, .stage")) {
      if ($("[data-photo]:not(.ph-hint)", film)) continue; // the movie has one of its own, in its drawer
      const spot = button();
      film.append(spot);
      inView.observe(spot.firstElementChild);
    }
  };
  // Before anybody else hears of the press: in the movie it would open the controls.
  document.addEventListener("click", event => {
    const hit = event.target.closest?.("[data-photo]");
    if (!hit) return;
    if (hit.matches(".ph-cam, .ph-hint")) event.stopPropagation();
    if (hit.matches(".ph-hint")) hush();
    take(hit);
  }, true);
  document.addEventListener("keydown", event => {
    if (event.key.toLowerCase() !== "p" || event.metaKey || event.ctrlKey || event.altKey || event.repeat || event.target.closest?.("input, textarea, select, [contenteditable]")) return;
    take();
  });

  // ----- the hint: "Take a picture" stands in the film, each time somewhere else, where the picture is calm. As long as nobody has taken one in this browser it
  // comes after 15 seconds of film (in the movie: once the painted sign has gone) and then about every 40 seconds, eight seconds long; after the first own picture
  // about every minute, for seven. Always on the first beat of a bar, and the finest moment of a film draws the nearest one to itself. It comes in with one big
  // beat and goes on with the kick, and a tap on it takes the picture. For screen readers and the keyboard there is the camera in the corner: they do not hear of
  // this one. -----

  const rule = { first: 15, fresh: [35, 45, 8], taken: [50, 70, 7], draws: 15, rest: 60 }; // seconds: from one to the next, and how long; after a print
  const LOOP = (64 * 240) / 129; // a film: 64 bars
  const SECRET = { 13: [100, 112] }; // seconds of a film that belong to the film alone
  // As shares of the way from the upper left to the lower right of what is free: above in the middle and at the sides, at half height, below only on the left. The
  // lower right belongs to the round sign and to the camera.
  const PLACES = [[0, 0], [.5, 0], [1, 0], [0, .3], [1, .3], [0, .6], [1, .55], [0, 1], [.2, .17]];
  const EDGE = 26; // from the window, the notch and the bar: it grows away from them
  const LARGEST = 1.25; // on its first beat
  let first = true;
  let wait = null; // seconds until the next one
  let rested = 0; // not before this moment: somebody has just closed a print
  let before = -1; // the place of the last one
  let asking = null; // {hint, target, until}
  let ticked = 0;
  const often = () => rule[note().taken ? "taken" : "fresh"];
  const later_ = () => { const [least, most] = often(); return least + Math.random() * (most - least); };
  function note(change) {
    let kept = {};
    try { kept = JSON.parse(localStorage.getItem(NOTE)) || {}; } catch { /* nothing kept yet */ }
    if (change) { kept = { ...kept, ...change }; try { localStorage.setItem(NOTE, JSON.stringify(kept)); } catch { /* private mode: it asks as if there had been none */ } }
    return kept;
  }
  // Something else has the screen: a window, a sheet, a drawer, the movie's controls, the painted sign at the beginning of a track, the one who points to
  // the play button (nudge.js).
  const taken_up = stage => Boolean($("dialog[open], .nudge, .wt-point, .wt-turn") || performance.now() < (window.nightHint || 0) || window.nightTurn?.waits() || busy || document.hidden
    || (stage && (!stage.matches(".runs") || stage.matches(".ctl") || $(".named, .dark, .wt-end:not([hidden]), .wt-drawer:not([inert]), .wt-sheet:not([hidden]), [data-open]", stage))));

  // The beats since the first one of the track, by the music. Where none plays, by the film: it is cut to the same beat.
  function beats(target_) {
    const { video, n } = target_;
    const track = window.night.data().tracks[n - 1];
    if (track.long && !(window.night.playing() && window.night.track() === n)) return ((alone(target_) - track.first) * 129) / 60;
    if (!(window.night.playing() && window.night.track() === n)) return (video.currentTime * 129) / 60 + track.film * 4;
    return ((heard() - track.at - track.first) * track.bpm) / 60;
  }
  // The second of the film, null where it stands. With reduced motion there is only its picture: then the second it would be at.
  function moment(target) {
    if (!target.video.paused) return target.video.currentTime;
    if (!calm.matches || !window.night.playing() || window.night.track() !== target.n) return null;
    const at = ((beats(target) - window.night.data().tracks[target.n - 1].film * 4) * 60) / 129;
    return ((at % LOOP) + LOOP) % LOOP;
  }
  const loops = n => !window.night.data().tracks[n - 1].long; // the seconds in MOMENT and SECRET are those of the first films, loops of 64 bars
  const secret = (n, at) => loops(n) && SECRET[n] && at > SECRET[n][0] - often()[2] - 1 && at < SECRET[n][1];

  const meets = (a, b, gap = 0) => a.left < b.right + gap && a.right > b.left - gap && a.top < b.bottom + gap && a.bottom > b.top - gap;
  // Where it never stands, whether anything shows there at this moment or not: around the round sign and its word at their largest beat, the lower edge of the movie
  // from 96 pixels above the line on, the drawer; on the page the camera at its largest beat, and the bar.
  function zones({ film }) {
    const grown = (r, more, gap) => ({ left: r.left - more - gap, top: r.top - more - gap, right: r.right + more + gap, bottom: r.bottom + more + gap });
    const below = top => ({ left: 0, top, right: innerWidth, bottom: Infinity });
    const list = [];
    if (film) {
      for (const camera of all(".ph-cam", film)) { const r = camera.parentElement.getBoundingClientRect(); const right = r.right - parseFloat(getComputedStyle(camera.parentElement).paddingRight); list.push({ left: right - 77 - 24, top: r.top - 77 - 24, right: right + 24, bottom: r.top + 24 }); }
      for (const bar of all(".night-bar")) list.push(below(bar.getBoundingClientRect().top - 24));
      return list;
    }
    const stage = $(".stage:not([hidden])");
    for (const node of all(".wt-sign, .wt-word", stage)) { const r = node.getBoundingClientRect(); if (r.width) list.push(grown(r, node.matches(".wt-sign") ? r.width * .3 : 0, 24)); }
    for (const line of all(".wt-line, .st-line", stage)) { const r = line.getBoundingClientRect(); if (r.width) list.push(below(r.top + r.height / 2 - 96)); }
    const foot = $(".wt-foot", stage);
    if (foot) list.push(below(innerHeight - foot.offsetHeight - 8)); // as high as it is when it is open
    return list;
  }
  // What it does not cover either: the words and pictures of the story, and whatever else stands before the film.
  function others({ film }) {
    const story = film ? all(":scope > :not(.stick, .ph-spot, .sr) *", film).filter(node => node.matches("img, svg, canvas, video, button") || [...node.childNodes].some(each => each.nodeType === 3 && each.data.trim())) : [];
    return [...story, ...all(".consent, .night-says, .nb-lang[open] > div, .film-bar, .film-cue, .film-dock")]
      .flatMap(node => [...node.getClientRects()]).filter(r => r.width && r.height && r.bottom > 0 && r.top < innerHeight);
  }
  // The free part of the picture on the screen.
  function room(target, hint) {
    const style = getComputedStyle(hint);
    const safe = side => parseFloat(style.getPropertyValue(`--${side}`)) || 0;
    const r = target.video.getBoundingClientRect();
    const low = zones(target).filter(zone => zone.bottom === Infinity).map(zone => zone.top);
    return { left: Math.max(r.left, safe("l")) + EDGE, top: Math.max(r.top, safe("t")) + EDGE, right: Math.min(r.right, innerWidth - safe("r")) - EDGE, bottom: Math.min(r.bottom - EDGE, innerHeight - safe("b") - EDGE, ...low) - 1 };
  }
  // It at its largest: from the point it grows from.
  const largest = ({ left, top, right, bottom, x, y }) => { const [w, h] = [(right - left) * (LARGEST - 1), (bottom - top) * (LARGEST - 1)]; return { left: left - w * x, right: right + w * (1 - x), top: top - h * y, bottom: bottom + h * (1 - y) }; };
  const inside = box => box.left >= 24 && box.top >= 24 && box.right <= innerWidth - 24 && box.bottom <= innerHeight - 24;
  const allowed = (spot, never) => { const box = largest(spot); return inside(box) && !never.some(zone => meets(box, zone)); };
  // The film drawn as small as a stamp: how light each of its cells is.
  function stamp(source, r) {
    const [W, H] = r.width >= r.height ? [64, 36] : [36, 64];
    const [w, h] = [source.videoWidth || source.naturalWidth, source.videoHeight || source.naturalHeight];
    const fit = Math.max(r.width / w, r.height / h); // it covers its frame, from the middle
    const canvas = document.createElement("canvas");
    [canvas.width, canvas.height] = [W, H];
    const pen = canvas.getContext("2d", { willReadFrequently: true });
    pen.drawImage(source, (w - r.width / fit) / 2, (h - r.height / fit) / 2, r.width / fit, r.height / fit, 0, 0, W, H);
    const { data } = pen.getImageData(0, 0, W, H);
    return { W, H, light: Array.from({ length: W * H }, (_, i) => .3 * data[i * 4] + .59 * data[i * 4 + 1] + .11 * data[i * 4 + 2]) };
  }
  // How much goes on under it: the spread of the light, the edges, and the strongest edge.
  function unrest({ W, H, light }, box, r) {
    const cell = (value, from, size, count) => Math.min(count - 1, Math.max(0, Math.floor(((value - from) / size) * count)));
    const [x0, x1, y0, y1] = [cell(box.left, r.left, r.width, W), cell(box.right, r.left, r.width, W), cell(box.top, r.top, r.height, H), cell(box.bottom, r.top, r.height, H)];
    let [sum, squares, edges, sharp, count] = [0, 0, 0, 0, 0];
    for (let y = y0; y <= y1; y += 1) {
      for (let x = x0; x <= x1; x += 1) {
        const here = light[y * W + x];
        const edge = Math.max(x < x1 ? Math.abs(light[y * W + x + 1] - here) : 0, y < y1 ? Math.abs(light[(y + 1) * W + x] - here) : 0);
        sum += here; squares += here * here; edges += edge; sharp = Math.max(sharp, edge); count += 1;
      }
    }
    return Math.sqrt(Math.max(0, squares / count - (sum / count) ** 2)) + edges / count + sharp * .35;
  }
  // The places it may have, the calmest first: none in a zone, none over the words, none in the middle of the picture, where the faces are. The last one again only
  // where there is no other, and between two sides only where it is clearly calmer.
  function choose(target, hint, source) {
    const r = target.video.getBoundingClientRect();
    const free = room(target, hint);
    const { width: w, height: h } = hint.getBoundingClientRect();
    if (free.right - free.left < w || free.bottom - free.top < h) return [];
    const [mx, my] = r.width >= r.height ? [[.38, .62], [.2, .74]] : [[.3, .7], [.24, .66]];
    const middle = { left: r.left + r.width * mx[0], right: r.left + r.width * mx[1], top: r.top + r.height * my[0], bottom: r.top + r.height * my[1] };
    const [never, things] = [zones(target), others(target)];
    const column = target.film && $(".over .nt", target.film)?.getBoundingClientRect(); // the words come up here while somebody reads
    const seen_ = source && stamp(source, r);
    const spots = PLACES.map(([x, y], i) => {
      const left = Math.floor(free.left + (free.right - free.left - w) * x);
      const top = Math.floor(free.top + (free.bottom - free.top - h) * y);
      return { i, x, y, left, top, right: left + w, bottom: top + h };
    }).filter(each => !(each.x === 1 && each.y === 0 && $(".stage:not([hidden]) .wt-big:not([hidden])")) && !meets(each, middle) && allowed(each, never) && !things.some(thing => meets(largest(each), thing, 4)));
    const noise = each => (seen_ ? unrest(seen_, each, r) : 0) + (each.i === 8 ? 6 : 0) + (each.i === before ? 1000 : 0) + (column && each.left < column.right && each.right > column.left ? 30 : 0) + Math.random();
    return spots.map(each => ({ ...each, noise: noise(each) })).sort((a, b) => a.noise - b.noise);
  }

  async function ask(target) {
    const { video } = target;
    const full = document.fullscreenElement || document.webkitFullscreenElement;
    if (asking || full?.localName === "video") return false; // the phone's own player: nothing of ours can stand in it
    const hint = document.createElement("button");
    Object.assign(hint, { type: "button", className: "ph-hint", tabIndex: -1, innerHTML: `${icon("camera")}<span>${words().take}</span>` });
    hint.dataset.photo = "";
    hint.setAttribute("aria-hidden", "true");
    hint.addEventListener("mousedown", event => event.preventDefault()); // what has the focus keeps it
    asking = { hint, target, until: Infinity };
    (full && !full.contains(document.body) ? full : document.body).append(hint);
    const source = video.readyState >= 2 && video.videoWidth ? video : await load(video.poster).catch(() => null);
    let spots = [];
    try { spots = choose(target, hint, source); } catch { /* it asks another time */ }
    if (asking?.hint !== hint) { hint.remove(); return false; }
    // Put there it is measured once more, as it really stands.
    const place = spots.find(each => {
      Object.assign(hint.style, { left: `${each.left}px`, top: `${each.top}px`, transformOrigin: `${each.x * 100}% ${each.y * 100}%` });
      const r = hint.getBoundingClientRect();
      return allowed({ left: r.left, top: r.top, right: r.right, bottom: r.bottom, x: each.x, y: each.y }, zones(target));
    });
    if (!place) { hint.remove(); asking = null; return false; }
    hint.classList.add("on");
    before = place.i;
    const now = performance.now() / 1000;
    Object.assign(asking, { until: now + often()[2], born: now, place });
    if (!calm.matches) requestAnimationFrame(swell);
    return true;
  }
  function hush() {
    if (!asking) return;
    const { hint } = asking;
    asking = null;
    hint.classList.remove("on");
    if (calm.matches) hint.remove(); else setTimeout(() => hint.remove(), 220);
  }
  // It comes on a kick, a quarter larger and back within a beat, and then beats with every kick, the camera in it more than the words.
  function swell() {
    if (!asking) return;
    const { hint, target, born } = asking;
    const count = beats(target);
    const k = Math.floor(count);
    const silent = window.night.data().tracks[target.n - 1].gaps?.some(([from, long]) => k >= from && k < from + long);
    const kick = silent ? 0 : Math.exp((-(count - k) * 60) / 129 / .15);
    const age = performance.now() / 1000 - born;
    const big = age < .1 ? age / .1 : Math.exp((.1 - age) / .16);
    hint.style.transform = `scale(${1 + Math.max((LARGEST - 1) * big, age > .45 ? .06 * kick : 0)})`;
    hint.firstElementChild.style.transform = `scale(${1 + .2 * kick})`;
    requestAnimationFrame(swell);
  }
  // Does it still stand free? Words come up under it while somebody reads on, the film leaves the screen, a drawer opens, the window turns.
  function look() {
    if (!asking || asking.until === Infinity) return;
    const { hint, target } = asking;
    if (performance.now() / 1000 >= asking.until) { hush(); return; }
    const at = target.video.isConnected && hint.isConnected ? moment(target) : null;
    const full = document.fullscreenElement;
    if (at === null || (loops(target.n) && SECRET[target.n] && at > SECRET[target.n][0] - .5 && at < SECRET[target.n][1]) || taken_up($(".stage:not([hidden])")) || (full && !full.contains(hint))) { hush(); return; }
    const box = { left: hint.offsetLeft, top: hint.offsetTop, right: hint.offsetLeft + hint.offsetWidth, bottom: hint.offsetTop + hint.offsetHeight, x: asking.place.x, y: asking.place.y };
    const film = target.video.getBoundingClientRect();
    if (!allowed(box, zones(target)) || box.top < film.top || box.bottom > film.bottom || others(target).some(thing => meets(box, thing, 6))) hush();
  }
  addEventListener("scroll", look, { passive: true });
  setInterval(() => {
    const now = performance.now() / 1000;
    const gone = Math.min(1, now - ticked);
    ticked = now;
    if (asking) { wait -= gone; look(); return; }
    const stage = $(".stage:not([hidden])");
    const target = aim();
    const at = target && !target.film?.matches(".end") ? moment(target) : null;
    if (at === null) return;
    const { video, n } = target;
    if (wait === null) wait = rule.first;
    if (!first || !stage || !$(".named", stage)) wait -= gone; // before the first one only the film counts, not the sign over it
    if (taken_up(stage) || secret(n, at) || now < rested) return;
    const long = video.duration || LOOP;
    // Seconds until it, the film going round. A film as long as its song brings its own; they count from its beginning, in the loop of the page too.
    const { finest: own = [], from = 0 } = window.night.data().tracks[n - 1];
    const until = each => (((each - 1.5 - at) % long) + long) % long;
    const finest = loops(n) ? until(MOMENT[n].find(each => each < long - 3)) : Math.min(rule.draws, ...own.map(each => ("whole" in video.dataset ? each : each - from)).filter(each => each > 2 && each < long - 3).map(until));
    const due = first ? wait <= 0 : finest > long - 1.9 ? wait <= rule.draws : wait <= 0 && !(finest < rule.draws && wait > -rule.draws);
    const left = ((4 - (((beats(target) % 4) + 4) % 4)) * 60) / 129; // to the next bar
    if (!due || left > .24) return;
    setTimeout(async () => { if (!asking && !taken_up($(".stage:not([hidden])")) && await ask(target)) { first = false; wait = later_(); } }, left * 1000);
  }, 200);

  window.nightPhoto = { take, rule, asking: () => Boolean(asking), ask: () => { const target = aim(); return target ? ask(target) : false; }, hush }; // the last two for a test
  (window.sitePage || (init => init()))(arrive);
})();
