// The front page, /band/, /artwork/ and /merch/: what moves, what plays, and old addresses with a #part. Without this script everything can still be read and opened.
(() => {
  const root = document.documentElement;
  const front = document.body?.classList.contains("home") ?? true;
  const gone = new AbortController(); // the page's own ears close when the movie takes its place
  const { signal } = gone;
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
  addEventListener("hashchange", open, { signal });

  // "Follow us" is counted: a number for the day, nothing about who (the set's own counter, night.js), and by Google only after a yes.
  addEventListener("click", e => {
    const kind = e.target.closest?.("[data-follow]")?.dataset.follow;
    if (!kind || navigator.doNotTrack === "1" || window.doNotTrack === "1" || navigator.globalPrivacyControl === true || navigator.webdriver) return;
    fetch("/count", { method: "POST", body: JSON.stringify({ key: "night/0", kind: `follow_${kind}` }), credentials: "omit", keepalive: true }).catch(() => { /* then it is not counted */ });
    window.gtag?.("event", "follow", { night: 0, method: kind });
  }, { signal });

  // The menu of languages closes by a press beside it or by Escape.
  const tongue = document.querySelector(".tongue");
  addEventListener("click", e => { if (tongue?.open && !tongue.contains(e.target)) tongue.open = false; }, { signal });
  addEventListener("keydown", e => { if (e.key === "Escape" && tongue?.open) { tongue.open = false; tongue.querySelector("summary").focus(); } }, { signal });

  // ----- /artwork/: the album on the screen marks its chip; a picture opens large, with its own address -----
  const box = document.querySelector(".large-one");
  if (box) {
    const chips = [...document.querySelectorAll(".chips a")], walls = [...document.querySelectorAll(".wall")];
    const chip = () => {
      const at = walls.filter(wall => wall.getBoundingClientRect().top < innerHeight * .4).pop() || walls[0];
      for (const a of chips) {
        const on = a.hash === `#${at.id}`;
        if (on === a.hasAttribute("aria-current")) continue;
        a.toggleAttribute("aria-current", on);
        if (on) { a.setAttribute("aria-current", "true"); const row = a.closest("ul"); row.scrollTo({ left: a.offsetLeft - (row.clientWidth - a.offsetWidth) / 2, behavior: "smooth" }); }
      }
    };
    addEventListener("scroll", chip, { passive: true }); addEventListener("resize", chip); chip();
    const all = [...document.querySelectorAll(".wall li > a")];
    const [picture, title, kind] = [box.querySelector("img"), box.querySelector(".l-say b"), box.querySelector(".l-say span")];
    let now = -1;
    const near = i => { if (all[i]) new Image().src = all[i].href; };
    const show = i => {
      const a = all[i];
      if (!a) return;
      now = i;
      const small = a.querySelector("img");
      picture.src = small.currentSrc || small.src; // at once, the large one over it when it is there
      Object.assign(picture, { alt: small.alt, width: Number(a.dataset.w), height: Number(a.dataset.h) });
      picture.style.setProperty("--w", `${a.dataset.w}px`);
      const large = new Image();
      large.onload = () => { if (now === i) picture.src = large.src; };
      large.src = a.href;
      const wall = a.closest(".wall"), its = [...wall.querySelectorAll("li > a")];
      title.textContent = a.dataset.title; title.lang = "en" in a.dataset ? "en" : root.lang;
      kind.textContent = `${a.dataset.kind} · ${its.indexOf(a) + 1} / ${its.length}`;
      box.querySelector(".l-prev").disabled = !all[i - 1]; box.querySelector(".l-next").disabled = !all[i + 1];
      if (!box.open) box.showModal();
      history.replaceState(history.state, "", `#${a.parentElement.id}`);
      near(i + 1); near(i - 1);
    };
    const shut = () => { if (now < 0) return; const a = all[now]; now = -1; history.replaceState(history.state, "", location.pathname + location.search); a.scrollIntoView({ block: "nearest" }); a.focus({ preventScroll: true }); };
    all.forEach((a, i) => a.addEventListener("click", e => { if (e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return; e.preventDefault(); show(i); }));
    box.addEventListener("close", shut);
    box.querySelector(".l-prev").addEventListener("click", () => show(now - 1));
    box.querySelector(".l-next").addEventListener("click", () => show(now + 1));
    box.querySelector(".l-close").addEventListener("click", () => box.close());
    box.addEventListener("click", e => { if (e.target === box) box.close(); });
    box.addEventListener("keydown", e => { if (e.key === "ArrowLeft") show(now - 1); else if (e.key === "ArrowRight") show(now + 1); });
    let from = null;
    box.addEventListener("pointerdown", e => { from = e.pointerType === "mouse" ? null : [e.clientX, e.clientY]; });
    box.addEventListener("pointerup", e => { if (!from || (visualViewport?.scale ?? 1) > 1.05) return; const x = e.clientX - from[0], y = e.clientY - from[1]; from = null; if (Math.abs(x) > 45 && Math.abs(x) > Math.abs(y) * 1.4) show(now + (x < 0 ? 1 : -1)); });
    const asked = () => { const i = all.findIndex(a => a.parentElement.id === part_()); if (i >= 0) show(i); };
    const part_ = () => decodeURIComponent(location.hash.slice(1));
    asked(); addEventListener("hashchange", asked);
    return;
  }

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
    video.removeAttribute("src"); video.load(); video.remove();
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

  // ----- with sound, by the button: an album's film in its picture. One at a time -----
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
        link = button.closest(".al").querySelector(".key");
        hush(link);
        media = film(link, button.dataset.loud);
        media.addEventListener("play", () => name(button, true));
        media.addEventListener("pause", () => { name(button, false); });
        media.addEventListener("timeupdate", () => { small.textContent = media.currentTime ? clock(media.currentTime) : length; });
        media.addEventListener("ended", () => { link?.classList.remove("runs"); if (link) media.remove(); media = null; sound = null; small.textContent = length; });
      }
      sound = { button, media, link };
      media.play().catch(() => name(button, false));
    });
  }

  // ----- the movie of the set begins with the press, with its sound -----
  // A browser gives sound only inside a press, and only to what was started there; a new page would have to ask for a second one. So the sound starts here
  // and now, this document stays, and the movie's page is put into it. night.js finds its sound in window.nightSound. Whatever fails: an ordinary link.
  const { set, light } = document.body.dataset;
  const thin = () => { const l = navigator.connection; return Boolean(l && (l.saveData || /2g|3g/.test(l.effectiveType || "") || l.downlink < 1)); }; // as night.js chooses its file
  const pages = new Map(); // fetched as soon as somebody is about to press
  const page = href => {
    if (!pages.has(href)) pages.set(href, fetch(href, { credentials: "same-origin" }).then(r => { if (!r.ok) throw new Error(r.status); return r.text(); }));
    pages.get(href).catch(() => pages.delete(href));
    return pages.get(href);
  };
  async function enter(url, at) {
    const audio = new Audio();
    audio.preload = "auto";
    audio.src = `${thin() ? light : set}#t=${at.toFixed(1)}`;
    const plays = audio.play().catch(() => {}); // refused after all: the movie has its own button
    audio.addEventListener("loadedmetadata", () => { if (Math.abs(audio.currentTime - at) > .75) audio.currentTime = at; }, { once: true });
    window.nightSound = { audio, at };
    root.classList.add("leaving");
    stop(); hush();
    try {
      const doc = new DOMParser().parseFromString(await page(url.href), "text/html");
      const policy = d => d.querySelector('meta[http-equiv="Content-Security-Policy"]')?.content;
      if (policy(doc) !== policy(document)) throw new Error("another policy");
      const old = [...document.head.children].filter(node => !node.matches("meta[charset], meta[http-equiv], link[rel=preload]"));
      const sheets = [...doc.head.querySelectorAll("link[rel=stylesheet]")].map(link => {
        const mine = document.createElement("link");
        return new Promise(done => { mine.rel = "stylesheet"; mine.media = "not all"; mine.onload = mine.onerror = () => done(mine); setTimeout(() => done(mine), 6000); mine.href = link.getAttribute("href"); document.head.append(mine); });
      });
      const styles = await Promise.all(sheets);
      gone.abort();
      history.pushState(null, "", url.href);
      const scripts = [...doc.querySelectorAll("script[src]")].map(s => s.getAttribute("src"));
      for (const node of old) node.remove();
      for (const node of doc.head.children) if (!node.matches("meta[charset], meta[http-equiv], link[rel=stylesheet], link[rel=preload], script[src]")) document.head.append(document.importNode(node, true));
      for (const link of styles) link.media = "all";
      for (const { name, value } of [...doc.documentElement.attributes]) root.setAttribute(name, value);
      root.classList.remove("come");
      scrollTo({ top: 0, behavior: "instant" });
      document.body.replaceWith(document.adoptNode(doc.body));
      for (const src of scripts) await new Promise(done => { const s = document.createElement("script"); s.onload = s.onerror = done; s.src = src; document.head.append(s); });
      await plays;
      root.classList.remove("leaving");
    } catch (error) {
      console.error(error);
      audio.pause();
      delete window.nightSound;
      location.assign(url.href);
    }
  }
  // Whoever comes by the front page begins at the beginning, not where they left off (owner): the place the set keeps in this browser goes with the press.
  const anew = event => {
    if (!event.target.closest?.("#stay-close a[href^='/']")) return;
    try { for (const key of ["stay-close", "stay-close-way"]) localStorage.removeItem(key); } catch { /* nothing is kept */ }
  };
  for (const type of ["click", "auxclick"]) addEventListener(type, anew, { signal, capture: true });
  addEventListener("click", event => {
    const link = event.target.closest?.("a[data-movie]");
    if (!link || event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    enter(new URL(link.href), Number(link.dataset.movie));
  }, { signal });
  for (const type of ["pointerdown", "focusin"]) addEventListener(type, event => { const link = event.target.closest?.("a[data-movie]"); if (link) page(link.href); }, { signal, passive: true });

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
    addEventListener("scroll", soon, { passive: true, signal });
    for (const strip of document.querySelectorAll(".strip")) strip.addEventListener("scroll", soon, { passive: true });
    document.addEventListener("visibilitychange", soon, { signal });
  } else document.addEventListener("visibilitychange", () => { if (document.hidden) hush(); }, { signal });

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
