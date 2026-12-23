// The front page, /band/ and /merch/: what moves, what plays, and old addresses with a #part. Without this script everything can still be read and opened.
(() => {
  const root = document.documentElement;
  const front = document.body?.classList.contains("home") ?? true;
  const lang = (location.pathname.match(/^\/(?:zh|fr|de)\//) || ["/"])[0];

  // ----- old addresses: the first home page held everything, and links to its parts are out there -----
  const part = decodeURIComponent(location.hash.slice(1));
  if (front && /^[a-z0-9-]+$/.test(part) && !document.getElementById(part)) {
    const to = part === "merch" ? "merch/" : /^(music|info-)/.test(part) ? `dreaming-of-electric-snow/#${part}` : /^(berlin|paris|san-francisco|shenzhen)$/.test(part) ? `dreaming-of-electric-snow/${part}/` : /^(tracks|text|set|album|next|snow|motion)$/.test(part) ? "" : `band/#${part}`;
    if (to) { location.replace(lang + to); return; }
  }
  // On /band/ a link to somebody opens the closed group.
  const open = () => {
    const who = document.getElementById(decodeURIComponent(location.hash.slice(1)) || "-");
    const group = who?.closest("details");
    if (group && !group.open) { group.open = true; who.scrollIntoView({ block: who.matches("h3") ? "start" : "center" }); }
  };
  open();
  addEventListener("hashchange", open);

  // The menu of languages closes by a press beside it or by Escape.
  const tongue = document.querySelector(".tongue");
  addEventListener("click", e => { if (tongue?.open && !tongue.contains(e.target)) tongue.open = false; });
  addEventListener("keydown", e => { if (e.key === "Escape" && tongue?.open) { tongue.open = false; tongue.querySelector("summary").focus(); } });

  const albums = [...document.querySelectorAll(".al")];
  if (!albums.length) return;
  const still = matchMedia("(prefers-reduced-motion: reduce)");
  const mouse = matchMedia("(hover: hover) and (pointer: fine)");
  const sparing = () => navigator.connection?.saveData === true;

  // ----- silent films: one at a time, loaded only when wanted; the picture stays until the film runs -----
  let quiet = null; // { link, video }
  const hush = link => {
    if (!quiet || (link && quiet.link !== link)) return;
    const { link: was, video } = quiet;
    quiet = null;
    was.classList.remove("runs");
    video.pause();
    setTimeout(() => { if (quiet?.video !== video) { video.removeAttribute("src"); video.load(); video.remove(); } }, 400); // the picture is back by then
  };
  const film = (link, loud = "") => {
    const video = Object.assign(document.createElement("video"), { muted: !loud, playsInline: true, loop: !loud, preload: "auto", disableRemotePlayback: !loud });
    if (!loud) video.setAttribute("muted", "");
    video.setAttribute("aria-hidden", "true"); video.tabIndex = -1;
    const from = loud ? 0 : Number(link.dataset.from || 0);
    video.src = (loud || link.dataset.film) + (from ? `#t=${from}` : "");
    link.querySelector(".pic, .screen").append(video);
    video.addEventListener("playing", () => { if (video.isConnected && !video.paused) link.classList.add("runs"); });
    return video;
  };
  const run = link => {
    if (quiet?.link === link || still.matches || link === sound?.link) return;
    hush();
    const video = film(link);
    quiet = { link, video };
    video.play().catch(() => hush(link)); // no power, no data: the picture is enough
  };

  // ----- with sound, by the button: the set, or an album's film in its picture. One at a time -----
  let sound = null; // { button, media, link }
  const clock = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
  const name = (button, on) => {
    button.setAttribute("aria-pressed", String(on));
    button.querySelector("b").textContent = on ? button.dataset.pause : button.dataset.name;
  };
  const stop = () => { if (sound) sound.media.pause(); };
  for (const button of document.querySelectorAll(".play")) {
    button.hidden = false;
    button.dataset.name = button.querySelector("b").textContent;
    const small = button.querySelector("small"), length = small.textContent;
    let media, link;
    button.addEventListener("click", () => {
      if (media && !media.paused) return media.pause();
      if (sound && sound.button !== button) stop();
      if (!media) {
        link = button.dataset.loud ? button.closest(".al").querySelector(".key") : null;
        if (link) { hush(link); media = film(link, button.dataset.loud); } else { media = new Audio(button.dataset.sound); }
        media.addEventListener("play", () => name(button, true));
        media.addEventListener("pause", () => { name(button, false); });
        media.addEventListener("timeupdate", () => { small.textContent = media.currentTime ? clock(media.currentTime) : length; });
        media.addEventListener("ended", () => { link?.classList.remove("runs"); if (link) media.remove(); media = null; sound = null; small.textContent = length; });
      }
      sound = { button, media, link };
      media.play().catch(() => name(button, false));
    });
  }

  // ----- a mouse or the keyboard: what is under it comes alive -----
  const awake = (al, on) => al?.classList.toggle("awake", on);
  const openTile = link => {
    const li = link.closest(".nights li");
    if (!li) return;
    li.parentElement.querySelector(".on")?.classList.remove("on");
    li.classList.add("on");
  };
  let wait = 0;
  for (const link of document.querySelectorAll(".key, .strip a")) {
    const al = link.closest(".al"), key = link.matches(".key");
    const start = () => { if (key) awake(al, true); openTile(link); if (link.dataset.film) run(link); };
    const end = () => { clearTimeout(wait); if (key) awake(al, false); if (link.dataset.film) hush(link); };
    link.addEventListener("pointerenter", e => { if (e.pointerType === "mouse") { clearTimeout(wait); wait = setTimeout(start, 90); } }); // not for a pointer that only passes
    link.addEventListener("pointerleave", e => { if (e.pointerType === "mouse") end(); });
    link.addEventListener("focus", () => { if (link.matches(":focus-visible")) start(); });
    link.addEventListener("blur", end);
  }
  // The title and the button to the album wake its picture, too.
  for (const al of albums) for (const link of al.querySelectorAll("h2 a, .open")) {
    const key = al.querySelector(".key");
    const start = () => { awake(al, true); if (key.dataset.film) run(key); }, end = () => { awake(al, false); if (key.dataset.film) hush(key); };
    link.addEventListener("focus", () => { if (link.matches(":focus-visible")) start(); });
    link.addEventListener("blur", end);
    if (link.matches(".open")) { link.addEventListener("pointerenter", e => { if (e.pointerType === "mouse") start(); }); link.addEventListener("pointerleave", e => { if (e.pointerType === "mouse") end(); }); }
  }

  // ----- a touch screen: what stands in the middle of the screen moves, only that one -----
  if (!mouse.matches) {
    const all = [...document.querySelectorAll(".key, .strip a[data-film]")];
    const seen = new Set();
    let timer = 0;
    const look = () => {
      let best = null, least = Infinity;
      for (const link of seen) {
        const r = link.getBoundingClientRect();
        const inside = Math.min(r.bottom, innerHeight) - Math.max(r.top, 0);
        if (inside < r.height * .6 || r.left < -r.width * .4 || r.right > innerWidth + r.width * .4) continue;
        const d = Math.abs((r.top + r.bottom) / 2 - innerHeight / 2) + Math.abs((r.left + r.right) / 2 - innerWidth / 2) * .8;
        if (d < least) { least = d; best = link; }
      }
      for (const al of albums) awake(al, !still.matches && best?.matches(".key") && best.closest(".al") === al);
      if (best?.dataset.film && !sparing() && !document.hidden) run(best); else hush();
    };
    const soon = () => { clearTimeout(timer); timer = setTimeout(look, 160); };
    const watch = new IntersectionObserver(list => { for (const x of list) x.isIntersecting ? seen.add(x.target) : seen.delete(x.target); soon(); }, { threshold: [0, .6] });
    for (const link of all) watch.observe(link);
    addEventListener("scroll", soon, { passive: true });
    for (const strip of document.querySelectorAll(".strip")) strip.addEventListener("scroll", soon, { passive: true });
    document.addEventListener("visibilitychange", soon);
  } else document.addEventListener("visibilitychange", () => { if (document.hidden) hush(); });

  // ----- Guardrail comes out from behind the cover, once -----
  if (!still.matches && document.querySelector(".first .gate") && scrollY < 200) {
    root.classList.add("come");
    const pictures = [...document.querySelectorAll(".first .gate img")].map(i => i.decode().catch(() => {}));
    Promise.race([Promise.all(pictures), new Promise(done => setTimeout(done, 2500))]).then(() => setTimeout(() => root.classList.remove("come"), 250));
  }

  // ----- it snows over the whole album: calm, a few hundred flakes; it rests out of sight and for whoever wants no motion -----
  for (const canvas of document.querySelectorAll("canvas.snow")) {
    const g = canvas.getContext("2d");
    if (!g) continue;
    let w = 0, h = 0, flakes = [], text = [0, 0, 0, 0], request = 0, last = 0, near = false;
    const build = () => {
      const ratio = Math.min(devicePixelRatio || 1, 2);
      const wide = canvas.clientWidth, high = canvas.clientHeight;
      if (wide === w && Math.abs(high - h) < 2) return;
      w = wide; h = high; canvas.width = w * ratio; canvas.height = h * ratio;
      g.setTransform(ratio, 0, 0, ratio, 0, 0);
      const say = canvas.parentElement.querySelector(".say").getBoundingClientRect(), here = canvas.getBoundingClientRect();
      text = [say.left - here.left - 12, say.right - here.left, say.top - here.top - 8, say.bottom - here.top + 8]; // fainter behind words: a flake beside a word looks like a full stop
      flakes = Array.from({ length: Math.round(Math.min(420, Math.max(130, w * h / 3000))) }, () => {
        const near_ = Math.random() ** 2.2; // most are far away: small, slow, faint
        return { x: Math.random() * w, y: Math.random() * h, r: .7 + near_ * 2.5, v: 13 + near_ * 34, a: .35 + near_ * .55, s: Math.random() * 6.28, d: 5 + Math.random() * 14 };
      });
    };
    const draw = t => {
      g.clearRect(0, 0, w, h);
      g.fillStyle = "#fff";
      for (const f of flakes) {
        const x = f.x + Math.sin(f.s + t / 2600) * f.d;
        g.globalAlpha = x > text[0] && x < text[1] && f.y > text[2] && f.y < text[3] ? f.a * .22 : f.a;
        g.beginPath();
        g.arc(x, f.y, f.r, 0, 6.283);
        g.fill();
      }
    };
    const tick = t => {
      const step = Math.min(.05, (t - last) / 1000);
      last = t;
      for (const f of flakes) { f.y += f.v * step; if (f.y > h + 4) { f.y = -4; f.x = Math.random() * w; } }
      draw(t);
      canvas.dataset.t = String(Math.round(t)); // for the tests
      request = requestAnimationFrame(tick);
    };
    const go = () => { cancelAnimationFrame(request); request = 0; if (near && !still.matches) { last = performance.now(); request = requestAnimationFrame(tick); } };
    build(); draw(0);
    new IntersectionObserver(list => { near = list[list.length - 1].isIntersecting; go(); }).observe(canvas);
    new ResizeObserver(() => { build(); if (!request) draw(0); }).observe(canvas);
    still.addEventListener("change", go);
  }
})();
