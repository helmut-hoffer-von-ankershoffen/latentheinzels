// The hands of the film (/play/8/). Over the picture stand only a small round sign and a line as thin as a hair, in fourteen parts. A press on the sign or on
// the film opens a low drawer; (i) in it opens the card of the place. night.js keeps the music, the scenes and the address.
(() => {
  const still = matchMedia("(prefers-reduced-motion: reduce)");
  let began = 0; // the night at which this visit began the movie: that counts once, and so does the end, for the same night
  let over = false;
  let turned = false; // the phone has been held sideways in this visit: nobody has to say it any more
  (window.sitePage || (init => init(new AbortController().signal)))(signal => {
    const box = document.querySelector(".stage.watch");
    const night = window.night;
    if (!box || !night?.film) return;
    const { film, say } = night;
    const $ = (selector, from = box) => from.querySelector(selector);
    const all = (selector, from = box) => [...from.querySelectorAll(selector)];
    const listen = (node, type, act, more = {}) => node.addEventListener(type, act, { signal, ...more });
    const bar = $(".wt-line");
    const end = $(".wt-end");
    const [tap, foot, sign, drawer, sheet, body, now] = [".st-tap", ".wt-foot", ".wt-sign", ".wt-drawer", ".wt-sheet", ".wt-body", ".wt-now"].map(css => $(css));
    const tracks = () => night.data().tracks;
    const here = () => Number($(".st-pic").dataset.n) || 1;
    const left_ = () => (tracks()[here()]?.at ?? night.data().set.length) - film.place(); // seconds until the next night: no hint begins right before it and hangs over its title
    let shown = 0; // whose card lies in the sheet
    let quiet = 0;
    let signs = false; // the round sign has had the picture of a night

    // ----- the drawer: low, and by itself gone after eight seconds, unless somebody is in it -----
    const open = () => box.classList.contains("drawn");
    const begin = () => { if (film.started()) return false; $(".st-first [data-play]").click(); return true; };
    function draw(on, { keys = false } = {}) {
      if (on && !film.started()) return;
      box.classList.toggle("drawn", on);
      drawer.inert = !on;
      sign.setAttribute("aria-expanded", String(on));
      clearTimeout(quiet);
      if (on) { rest(); if (keys) $(".wt-play").focus({ preventScroll: true }); } else if (drawer.contains(document.activeElement)) sign.focus({ preventScroll: true });
    }
    function rest() {
      clearTimeout(quiet);
      quiet = setTimeout(() => { if (drawer.querySelector(":focus-visible") || (matchMedia("(hover: hover)").matches && foot.matches(":hover"))) rest(); else draw(false); }, 8000);
    }
    for (const type of ["pointerdown", "pointermove", "keydown"]) listen(foot, type, () => { if (open()) rest(); }, { passive: true });

    // ----- the card of the place, from below or from the right -----
    const reading = () => body.scrollTop > 40 || all("details[open]", body).length > 0 || Boolean(document.querySelector("dialog[open]"));
    function fill(n) {
      const track = tracks()[n - 1];
      const place = document.querySelector(`main > [data-stop="${n}"]`);
      const card = $(".card", place).cloneNode(true);
      for (const node of [card, ...all("[id]", card)]) if (node.id) node.id = `w-${node.id}`;
      for (const node of all(".po-turn, .foot", card)) node.remove();
      for (const node of all("details", card)) node.open = false;
      // The night's own words, plainly; then the card in the form it has on the page.
      const more = $(":scope > template", sheet).content.cloneNode(true);
      const story = more.querySelector(".wt-story > div");
      for (const p of place.querySelectorAll(".over .nt p, .paper .nt p, .kn .nt p, .told .nt p")) { const line = document.createElement("p"); line.textContent = p.textContent; if (line.textContent.trim()) story.append(line); }
      const nt = $(".nt", place);
      if (nt?.lang) story.lang = nt.lang;
      const essay = more.querySelector(".wt-essay > .body");
      const [head, ...bodies] = place.querySelectorAll(".read > .top > h3, .read .part > .body");
      const title = head.cloneNode(true);
      const who = place.querySelector(".read .author").cloneNode(true);
      essay.append(title, who, ...[...bodies].flatMap(part => [...part.childNodes].map(node => node.cloneNode(true))));
      if (bodies[0]?.lang) essay.lang = bodies[0].lang;
      for (const node of essay.querySelectorAll("[id]")) node.id = `w-${node.id}`;
      const row = more.querySelector(".wt-shorts ul");
      for (const film of place.querySelectorAll(".clips li[id]")) { const one = film.cloneNode(true); one.id = `w-${one.id}`; for (const node of one.querySelectorAll("video, .sh-sound, .sh-play")) node.remove(); one.classList.remove("more"); row.append(one); }
      if (!row.children.length) more.querySelector(".wt-shorts").remove();
      for (const node of card.querySelectorAll('.credit a[href^="#"]')) node.replaceWith(...node.childNodes);
      for (const tag of card.querySelectorAll(".tags a")) { tag.removeAttribute("href"); }
      (card.querySelector(".made-up") || card.lastElementChild).before(more);
      const form = document.createElement("div");
      form.className = `tr near t${String(n).padStart(2, "0")} wt-card`;
      let inner = card;
      if (n === 2) { inner = document.createElement("div"); inner.className = "paper"; inner.append(card); }
      form.append(inner);
      body.replaceChildren(form);
      body.scrollTop = 0;
      shown = n;
      $(".wt-top b").textContent = track.title;
      $(".wt-top span").textContent = `${track.name} · ${say("n_of", { n })}`;
      now.hidden = true;
      night.globes?.(body);
    }
    const reads = () => !sheet.hidden;
    function info(on) {
      if (on === reads()) return;
      if (on) { fill(here()); draw(false); sheet.hidden = false; void sheet.offsetHeight; }
      box.classList.toggle("reads", on);
      sheet.style.transform = "";
      $(".wt-info").setAttribute("aria-expanded", String(on));
      if (on) $(".wt-close").focus({ preventScroll: true });
      else {
        const had = sheet.contains(document.activeElement);
        const gone = () => { if (!box.classList.contains("reads")) { sheet.hidden = true; body.replaceChildren(); } };
        if (still.matches) gone(); else setTimeout(gone, 300);
        if (had) sign.focus({ preventScroll: true });
      }
    }
    listen(now, "click", () => { fill(here()); body.focus({ preventScroll: true }); });
    listen($(".wt-close"), "click", () => info(false));
    // Pulled down by its head it closes.
    let pull = null;
    const head = $(".wt-top");
    listen(head, "pointerdown", event => { if (event.target.closest("button") || !matchMedia("(orientation: portrait)").matches) return; pull = { y: event.clientY, d: 0 }; head.setPointerCapture(event.pointerId); sheet.classList.add("pulled"); });
    listen(head, "pointermove", event => { if (!pull) return; pull.d = Math.max(0, event.clientY - pull.y); sheet.style.transform = `translateY(${pull.d}px)`; });
    for (const type of ["pointerup", "pointercancel"]) listen(head, type, () => { if (!pull) return; const { d } = pull; pull = null; sheet.classList.remove("pulled"); if (d > 80) info(false); else sheet.style.transform = ""; });

    // ----- the round sign beats with the kick, all night long, a little stronger for the eight bars after the first painted sign. The clock is the
    // music's own; where the kick stops, it stops. The camera of a hint beside it beats with it. -----
    let first = 0; // the set's second at which the first painted sign of this visit had gone
    let beats = 0;
    const [disc, ring, word] = [".wt-disc", ".wt-ring", ".wt-word"].map(css => $(css, sign));
    const base_ = { at: 0, t: 0 };
    function second_() { // between two reports of the browser the clock goes on by itself
      const [at, t] = [film.place(), performance.now()];
      const guess = base_.at + (t - base_.t) / 1000;
      if (Math.abs(guess - at) > .05 || t - base_.t > 4000) { base_.at = at; base_.t = t; return at; }
      return guess;
    }
    const quiet_ = () => !film.on() || !film.playing() || document.hidden || Boolean(document.querySelector("dialog[open]"));
    function turn_(at) { // 0: still, 1: it beats, 2: and says what it is
      const bar_ = 240 / tracks()[here() - 1].bpm;
      if ($(".st-scene.on.signed") && !first) return 1;
      if (!first) first = at;
      if (at >= first && at < first + 8 * bar_) return 2;
      return 1;
    }
    // Most kicks are small. By chance one in sixteen is big, at times four grow one after the other up to the first beat of a bar, and the first after a break is
    // always big. The chance hangs on the number of the beat and on the visit, so a jump back finds the same.
    const visit = Math.floor(Math.random() * 1e6);
    const chance = (a, b) => { const x = Math.sin((a + 1) * 127.1 + b * 311.7 + visit * .7513 + here() * 74.7) * 43758.5453; return x - Math.floor(x); };
    const LADDER = [.15, .25, .4, .6];
    function strength(k, silent) { // [how much larger, over how many seconds it falls back]
      if (silent(k - 1) && !silent(k)) return [.5, .16];
      const block = Math.floor(k / 64);
      const last = block * 64 + 4 * (2 + Math.floor(chance(block, 1) * 13)); // the first beat of a bar
      if (k > last - 4 && k <= last) return [LADDER[k - last + 3], k === last ? .16 : .13];
      const group = Math.floor(k / 16);
      const big = group * 16 + 2 + Math.floor(chance(group, 2) * 12);
      return k === big && Math.abs(k - last) > 7 ? [.3 + .3 * chance(group, 3), .16] : [.1, .13];
    }
    window.nightKick = strength; // the camera on the films of the page beats by the same chances (photo.js)
    function pulse() {
      beats = 0;
      const at = quiet_() ? null : second_();
      const how = at === null ? 0 : turn_(at);
      word.classList.toggle("on", how === 2);
      ring.classList.toggle("once", how > 0 && still.matches);
      if (!how || still.matches) { disc.style.transform = ""; ring.style.opacity = ""; return; }
      const track = tracks()[here() - 1];
      const beat = 60 / track.bpm;
      const count = (at - track.at - track.first) / beat;
      const k = Math.floor(count);
      const silent = each => track.gaps.some(([from, long]) => each >= from && each < from + long);
      const [more, fall] = how === 2 ? [.16, .13] : strength(k, silent);
      const swell = silent(k) ? 0 : Math.exp((-(count - k) * beat) / fall);
      disc.style.transform = `scale(${1 + more * swell})`;
      ring.style.opacity = String(.55 + .45 * swell);
      beats = requestAnimationFrame(pulse);
    }
    const wakes = () => { if (!beats) pulse(); };

    // ----- what the hands do -----
    const to = n => { if (n >= 1 && n <= 14) night.land(String(n)); };
    const share = button => { const n = here(); const at = night.place(); const second = at === null ? 0 : Math.max(0, Math.floor(at - tracks()[n - 1].at)); const [title, text] = night.data().stops[`play/${n}`]; film.send(title, text, film.link(n, second), button); };
    const whole = () => night.full();
    const love = () => night.love($(".wt-love"), here());
    $(".wt-full").hidden = !night.full.can;
    listen(sign, "click", event => { if (begin()) return; if (reads()) info(false); else draw(!open(), { keys: event.detail === 0 }); });
    listen($(".wt-play"), "click", () => film.press());
    listen($(".wt-back"), "click", () => to(here() - 1));
    listen($(".wt-on"), "click", () => to(here() + 1));
    listen($(".wt-love"), "click", love);
    listen($(".wt-share"), "click", event => share(event.currentTarget));
    listen($(".wt-info"), "click", () => info(true));
    listen($(".wt-full"), "click", whole);
    // Whoever does not move his hand for four seconds sees the film and the round sign, nothing else: the line, the large button, the band's name and the pointer go
    // (the owner, 23 December 2026). Any movement brings them back; while the film stands or the drawer is open they stay.
    let leaves = 0;
    const wake = event => {
      box.classList.remove("unwatched");
      if (event?.pointerType !== "touch") box.classList.add("handled"); // the band's name, the way home, stands there as long as a hand is at the mouse
      clearTimeout(leaves);
      leaves = setTimeout(() => { box.classList.remove("handled"); if (film.playing() && !open()) box.classList.add("unwatched"); else wake({ pointerType: "touch" }); }, 4000);
    };
    for (const type of ["pointermove", "pointerdown", "keydown", "fullscreenchange", "webkitfullscreenchange"]) document.addEventListener(type, wake, { signal, passive: true });
    wake({ pointerType: "touch" });
    // Once in a visit, some seconds after the painted sign has gone, Guardrail's own hand points to it. A press on the hand is a press on the button.
    const ONCE = "stay-close-pointed";
    const pointed = change => { try { if (change) sessionStorage.setItem(ONCE, "1"); return sessionStorage.getItem(ONCE) === "1"; } catch { return Boolean(change); } };
    let seen_ = 0;
    const looks = setInterval(() => {
      if (pointed()) { clearInterval(looks); return; }
      const free = left_() > 14 && night.full.can && !night.full.on() && film.on() && film.playing() && !document.hidden && !open() && !reads() && !$(".signed") && !document.querySelector("dialog[open], .ph-hint, .ph-print, .wt-turn") && performance.now() > (window.nightHint || 0) && !document.querySelector(".consent")?.getBoundingClientRect().height;
      seen_ = free ? seen_ + 1 : 0;
      if (seen_ < 8) return; // four seconds
      pointed(true);
      clearInterval(looks);
      window.nightHint = performance.now() + 40000; // one hint at a time: "Take a picture" waits (photo.js) until some while after the hand has gone
      const hand = document.createElement("button");
      Object.assign(hand, { type: "button", className: "wt-point", tabIndex: -1, innerHTML: '<span><img alt="" width="420" height="401"></span>' });
      hand.setAttribute("aria-hidden", "true");
      const picture = $("img", hand);
      picture.src = night.asset("/assets/choose/point.webp");
      picture.decode().then(() => {
        box.append(hand);
        box.classList.add("pointed"); // as long as the hand is there, the button is
        void hand.offsetWidth;
        hand.classList.add("on");
        const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
        const beat = 60000 / 129;
        const taps = still ? null : hand.firstElementChild.animate([{ transform: "none", easing: "cubic-bezier(.4, 0, 1, .7)" }, { offset: .4, transform: "translate(7px, -7px)", easing: "cubic-bezier(0, .5, .4, 1)" }, { transform: "none" }], { duration: beat, delay: 1500, iterations: 12 });
        const away = () => { taps?.cancel(); hand.classList.remove("on"); setTimeout(() => { hand.remove(); box.classList.remove("pointed"); }, 1200); };
        const later = setTimeout(away, 1500 + beat * 13);
        hand.addEventListener("click", () => { clearTimeout(later); away(); whole(); });
        for (const type of ["fullscreenchange", "webkitfullscreenchange"]) document.addEventListener(type, () => { clearTimeout(later); away(); }, { signal, once: true });
      }).catch(() => {});
    }, 500);
    signal.addEventListener("abort", () => clearInterval(looks));

    // ----- a phone held upright: from time to time a small one tips over to its side, "Turn it" (the owner, 24 December 2026). First when the film has run upright for 25 seconds,
    // then when the title of a night has gone, every third one at most, four seconds each, and one hint at a time. Whoever has turned the phone once knows it. A window 700 pixels
    // wide or more, an iPad's, shows the upright film large enough: nobody says anything there. -----
    const TURN = { en: "Turn it", de: "Dreh mich", fr: "Tourne-moi", zh: "横过来看" };
    const flat = matchMedia("(orientation: landscape)");
    const rule = { after: 25, nights: 3, stay: 4, wide: 700 }; // a test may change them
    let ran = 0; // seconds
    let begun = null; // nights since it was last said; null: never yet
    let of = 0;
    let turn = null;
    let waits = false; // it is its turn: "Take a picture" (photo.js) lets it go first
    let other = -1e9; // when "Take a picture" or the hand was last there
    const lying = () => { if (flat.matches && innerHeight < rule.wide) { turned = true; hush_(); } };
    lying();
    function hush_() { if (!turn) return; const gone = turn; turn = null; gone.classList.remove("on"); setTimeout(() => gone.remove(), still.matches ? 0 : 400); }
    async function press_() { // Android turns by itself in full screen; an iPhone lets no page do that, there it only goes
      hush_();
      if (!night.full.can || !screen.orientation?.lock) return;
      try { if (!night.full.on()) await document.documentElement.requestFullscreen(); await screen.orientation.lock("landscape"); } catch { /* it stays as it is held */ }
    }
    function say_() {
      if (turn) return;
      begun = 0;
      window.nightHint = performance.now() + 40000;
      turn = document.createElement("button");
      Object.assign(turn, { type: "button", className: "wt-turn", tabIndex: -1, innerHTML: '<svg viewBox="0 0 24 24"><rect x="6.4" y="2.4" width="11.2" height="19.2" rx="2.4"/><path d="M10.6 18.6h2.8"/></svg><span></span>' });
      turn.setAttribute("aria-hidden", "true");
      $("span", turn).textContent = TURN[document.documentElement.lang.slice(0, 2)] || TURN.en;
      turn.addEventListener("click", press_);
      box.append(turn);
      const mine = turn;
      void turn.offsetWidth;
      turn.classList.add("on");
      setTimeout(() => { if (turn === mine) hush_(); }, rule.stay * 1000);
    }
    const tips = setInterval(() => {
      waits = false;
      if (!film.on() || turned || flat.matches || innerWidth >= rule.wide || !matchMedia("(pointer: coarse)").matches) { hush_(); return; }
      if (!film.playing() || document.hidden || !end.hidden) { hush_(); return; }
      ran += .5;
      const n = here();
      if (n !== of) { of = n; if (begun !== null) begun += 1; }
      const track = tracks()[n - 1];
      const since = film.place() - track.at - 1920 / track.bpm; // the title stands for eight bars
      if (document.querySelector(".ph-hint, .ph-print, .wt-point")) other = performance.now();
      const due = begun === null ? ran >= rule.after : begun >= rule.nights && since < 90; // at once when the title has gone, before anybody else asks for something
      waits = due && !turn;
      if (turn && $(".signed")) hush_();
      if (turn || !due || since < 1 || left_() < 8 || performance.now() < other + 40000 || open() || reads() || $(".signed, .named") || (word.classList.contains("on") && !box.classList.contains("unwatched")) || performance.now() < (window.nightHint || 0) || document.querySelector("dialog[open]")) return;
      say_();
    }, 500);
    signal.addEventListener("abort", () => { clearInterval(tips); hush_(); });
    listen(flat, "change", lying);
    listen(document, "pointerdown", event => { if (turn && !turn.contains(event.target)) hush_(); }, { capture: true });
    // ----- "Follow us on YouTube", over the running movie (the owner, 24 December 2026): once in every track, for eight seconds: the first time in a visit 45 seconds into the track, then at a second drawn anew for each track, from 30 on. Never while another hint is there or has
    // just gone; the others wait for this one. A press stops the film, and whoever has pressed it once is not asked again in this browser ("stay-close-follow": the privacy notice names
    // it, and night.js forgets it with the rest). -----
    const FOLLOW = { en: "Follow us on YouTube", de: "Folg uns auf YouTube", fr: "Suis-nous sur YouTube", zh: "在 YouTube 上关注我们" };
    const NOTE = "stay-close-follow";
    const manner = { first: 45, from: 30, to: 120, stay: 8, settled: 6, apart: 6 }; // seconds; a test may change them
    let card = null;
    let watched = 0; // seconds of the present track that somebody has seen
    let of_ = 0;
    let when_ = 0; // its second in the present track
    const said_ = new Set(); // the tracks in which it has been there
    let others = -1e9; // when another hint was last there
    const follows = () => { try { return Boolean(localStorage.getItem(NOTE)); } catch { return false; } };
    function gone_() { if (!card) return; const old = card; card = null; old.classList.remove("on"); setTimeout(() => old.remove(), still.matches ? 0 : 400); }
    function invite() {
      if (card) return;
      said_.add(here());
      window.nightHint = performance.now() + (manner.stay + 6) * 1000; // short: "Take a picture" has its own best second in every film
      card = document.createElement("a");
      Object.assign(card, { className: "wt-turn wt-follow", tabIndex: -1, href: "https://www.youtube.com/@latentheinzels?sub_confirmation=1", target: "_blank", rel: "noopener", innerHTML: '<svg viewBox="0 0 24 24"><rect x="2.2" y="5" width="19.6" height="14" rx="4"/><path d="M10.2 9.2v5.6l4.8-2.8z"/></svg><span></span>' });
      card.setAttribute("aria-hidden", "true");
      $("span", card).textContent = FOLLOW[document.documentElement.lang.slice(0, 2)] || FOLLOW.en;
      card.addEventListener("click", () => {
        try { localStorage.setItem(NOTE, "1"); } catch { /* it asks again next time */ }
        night.count?.("follow_youtube", here());
        if (film.playing()) film.press();
        gone_();
      });
      box.append(card);
      const mine = card;
      void card.offsetWidth;
      card.classList.add("on");
      setTimeout(() => { if (card === mine) gone_(); }, manner.stay * 1000);
    }
    const asks = setInterval(() => {
      if (!film.on() || !film.playing() || document.hidden || !end.hidden) { gone_(); return; }
      const n = here();
      if (n !== of_) {
        of_ = n;
        watched = 0;
        const long = (tracks()[n]?.at ?? night.data().set.length) - tracks()[n - 1].at;
        when_ = said_.size ? manner.from + Math.random() * Math.max(0, Math.min(manner.to, long - 24) - manner.from) : manner.first;
      }
      watched += .5;
      if (document.querySelector(".ph-hint, .ph-print, .wt-point, .wt-turn:not(.wt-follow)")) others = performance.now();
      if (card && $(".signed")) gone_();
      const due = !said_.has(n) && watched >= manner.settled && film.place() - tracks()[n - 1].at >= when_;
      if (card || !due || left_() < manner.stay + 4 || performance.now() < others + manner.apart * 1000 || open() || reads() || $(".signed, .named") || (word.classList.contains("on") && !box.classList.contains("unwatched")) || document.querySelector("dialog[open]") || follows()) return;
      invite();
    }, 500);
    signal.addEventListener("abort", () => { clearInterval(asks); gone_(); });
    window.nightFollow = { rule: manner, say: invite, state: () => ({ on: Boolean(card), watched, when: when_, said: [...said_] }) };
    window.nightTurn = { rule, say: say_, waits: () => waits, state: () => ({ on: Boolean(turn), ran, begun, turned }) };

    // ----- the line of the whole set (seek.js) -----
    const line = window.nightSeek(bar, { signal, at: () => (film.started() ? film.place() : film.moment()), seek: film.seek, moves: seen => { $(".wt-t0").textContent = night.clock(seen); $(".wt-t1").textContent = night.clock(night.data().set.length); } });

    // A tap opens or closes the drawer; up or left is the next midnight, down or right the one before.
    let from = null;
    let swiped = false;
    listen(tap, "pointerdown", event => { from = { x: event.clientX, y: event.clientY, touch: event.pointerType !== "mouse" }; swiped = false; });
    listen(tap, "pointerup", event => {
      if (!from?.touch || reads()) { from = null; return; }
      const [dx, dy] = [event.clientX - from.x, event.clientY - from.y];
      from = null;
      if (Math.max(Math.abs(dx), Math.abs(dy)) < 48) return;
      swiped = true;
      const way = Math.abs(dx) > Math.abs(dy) ? -Math.sign(dx) : -Math.sign(dy);
      to(here() + way);
    });
    listen(tap, "pointercancel", () => { from = null; });
    listen(tap, "click", event => { if (swiped) { swiped = false; return; } if (reads()) { info(false); return; } if (begin()) return; draw(!open(), { keys: event.detail === 0 }); });
    listen(document, "keydown", event => {
      if (event.defaultPrevented || !film.on() || event.metaKey || event.ctrlKey || event.altKey || document.querySelector("dialog[open]") || event.target.closest?.("input, textarea")) return;
      const { key } = event;
      const act = {
        " ": () => { if (event.target.closest?.("button, a, summary") && event.target !== tap) return false; if (!begin()) film.press(); return true; },
        ArrowRight: () => to(here() + 1), ArrowLeft: () => to(here() - 1),
        ArrowDown: () => { if (reads()) return false; to(here() + 1); return true; }, ArrowUp: () => { if (reads()) return false; to(here() - 1); return true; },
        i: () => info(!reads()), l: love, s: () => share(sign), f: whole,
        Escape: () => { if (reads()) info(false); else if (open()) draw(false); else if (night.full.on()) return false; else film.leave(); return true; },
      }[key.length === 1 ? key.toLowerCase() : key];
      if (act && act() !== false) event.preventDefault();
    });

    // ----- what the music says -----
    function follow() {
      if (!film.on()) { draw(false); if (reads()) { sheet.hidden = true; box.classList.remove("reads"); body.replaceChildren(); } return; }
      const n = here();
      const track = tracks()[n - 1];
      box.dataset.side = n % 2 ? "left" : "right"; // where the words stand beside the wide painting
      const picture = $("img", sign);
      wakes();
      const src = `/assets/night/lock-${n}.jpg`;
      if (picture.getAttribute("src") !== src) { if (!signs) picture.removeAttribute("src"); picture.src = src; } // at the first night the one that the page brings must not flash up
      signs = true;
      $(".wt-1 b").textContent = track.title;
      $(".wt-1 span").textContent = `${track.name} · ${say("n_of", { n })}`;
      const [movie, explore] = all(".two a", drawer);
      movie.href = night.address(`play/${n}`);
      explore.href = night.address(n);
      $(".wt-back").disabled = n === 1;
      $(".wt-on").disabled = n === 14;
      if (reads() && shown !== n) { if (reading()) { now.textContent = say("now", { place: track.place }); now.hidden = false; } else fill(n); }
      hearts();
      tick();
    }
    const hearts = () => night.heart($(".wt-love"), here());
    function tick() {
      if (!film.on()) return;
      line();
      const on = film.playing();
      if (on && !began) { began = here(); night.count("movie_started", began); }
      const play = $(".wt-play");
      if (play.getAttribute("aria-pressed") !== String(on)) { play.setAttribute("aria-pressed", String(on)); play.setAttribute("aria-label", say(on ? "pause" : "play")); }
    }
    listen(window, "night:film", follow);
    listen(window, "night:tick", () => { tick(); wakes(); });
    listen(window, "night:counts", hearts);
    for (const type of ["play", "pause", "ended"]) listen(film.audio, type, tick);
    listen(film.audio, "ended", () => { if (film.on() && began && !over) { over = true; night.count("movie_ended", began); } });
    // The night is over: the closing credits (roll.js draws them, a scroll of about two minutes), then the last picture (last.js), without it the way into the day. They are
    // got ready while the last song runs. The groove under them needs a sound that a press has opened: the first one in the movie does it (an iPhone gives it to nothing
    // else); where it stays shut they are silent. With reduced motion the lines stand still and somebody scrolls them himself.
    const paper = $("canvas", end);
    let ready_ = null; // {data, figures, photo, clips, swing, groove}
    let show_ = null; // the scroll that runs: {roll, from, source}
    let paint_ = 0;
    const opens = () => { if (window.nightRollSound || !film.on()) return; const Sound = window.AudioContext || window.webkitAudioContext; if (Sound) try { window.nightRollSound = new Sound(); window.nightRollSound.resume?.(); } catch { /* silent */ } };
    for (const type of ["pointerup", "keydown"]) listen(document, type, opens, { capture: true });
    const film_ = (src, size) => { const video = document.createElement("video"); Object.assign(video, { muted: true, playsInline: true, preload: "none", src }); for (const word of ["muted", "playsinline"]) video.setAttribute(word, ""); video.width = size; return video; };
    async function prepare() {
      if (ready_) return;
      ready_ = { clips: [] };
      const data = await fetch(end.dataset.roll).then(response => response.json());
      const picture = src => new Promise(done => { const image = new Image(); image.onload = () => done(image); image.onerror = () => done(null); image.src = src; });
      window.nightRoll.load.v = data.v ? `?v=${data.v}` : "";
      const [figures, photo] = await Promise.all([window.nightRoll.load(data.figures), picture(data.photo), ...["900 extra-condensed 40px Archivo", "700 40px Archivo", "600 40px Archivo", "500 40px Archivo"].map(face => document.fonts?.load(face))]);
      const tall = innerHeight > innerWidth;
      Object.assign(ready_, { data, figures, photo, clips: data.clips.map(clip => ({ ...clip, video: film_(clip.src, 640) })), swing: film_(`/media/night/roll-a3bc51a4499f/swing-${tall ? "tall" : "wide"}.mp4${window.nightRoll.load.v}`, 1280) });
      ready_.swing.loop = true;
      const sound = window.nightRollSound;
      const hear = (src, keep) => fetch(src).then(response => response.arrayBuffer()).then(bytes => sound.decodeAudioData(bytes, keep, () => {})).catch(() => {});
      if (sound) {
        hear(`/media/night/roll-a3bc51a4499f/groove.mp3${window.nightRoll.load.v}`, buffer => { ready_.groove = buffer; });
        for (const clip of ready_.clips) if (clip.sound) hear(clip.sound, buffer => { clip.cry = buffer; });
      }
    }
    listen(film.audio, "timeupdate", () => { if (film.on() && film.audio.duration - film.audio.currentTime < 45) prepare().catch(() => {}); });
    // One line under the other, for whoever wants nothing to move.
    function plain() {
      const list = $(".we-list", end);
      if (list.childElementCount || !ready_?.data) return;
      const line = (css, text, lang) => { if (!text) return; const p = document.createElement("p"); p.className = css; p.textContent = text; if (lang) p.lang = lang; list.append(p); };
      for (const item of ready_.data.items) {
        if (item.k === "title") { line("t", item.t.join(" "), "en"); line("b", item.by, "en"); } else if (item.k === "columns") line("a", item.t.join(", "));
        else if (item.k === "sum") line("a", `${item.b} ${item.a}`);
        else if (item.k === "last") { const image = document.createElement("img"); Object.assign(image, { src: ready_.data.photo, alt: "" }); list.append(image); line("a", item.a); line("b", item.b); } else if (item.k === "pair") { line("b", item.a); line("a", item.b); } else { line(item.k === "head" || item.k === "night" ? "h" : item.k === "small" ? "s" : "a", [item.a, item.k === "model" && item.n].filter(Boolean).join(" ")); line("b", item.b); }
      }
    }
    const hush = () => { for (const source of show_?.sources || []) try { source.stop(); } catch { /* it has ended */ } };
    function over() { // the scroll has gone, or somebody has skipped it
      hush();
      cancelAnimationFrame(paint_);
      show_ = null;
      for (const { video } of ready_?.clips || []) video.pause();
      ready_?.swing?.pause();
      paper.hidden = true;
      $(".we-skip", end).hidden = true;
      end.classList.remove("flat"); // the standing list goes, too
      end.scrollTop = 0;
      if (window.nightLast) { window.nightLast(end); return; }
      end.classList.remove("on");
      $(".wt-day").hidden = false;
      setTimeout(() => { if (!show_) end.hidden = true; }, still.matches ? 0 : 1200);
    }
    function build(part = 0) {
      const scale = Math.min(2, devicePixelRatio);
      paper.width = Math.round(innerWidth * scale);
      paper.height = Math.round(innerHeight * scale);
      const { data, figures, photo, clips, swing } = ready_;
      const tall_ = innerHeight > innerWidth;
      const cover = (pen, q, W, H) => { if (swing.paused) swing.play().catch(() => {}); if (swing.readyState < 2) { pen.fillStyle = "#000"; pen.fillRect(0, 0, W, H); return; } const k = Math.max(W / swing.videoWidth, H / swing.videoHeight); pen.drawImage(swing, (W - swing.videoWidth * k) / 2, (H - swing.videoHeight * k) / 2, swing.videoWidth * k, swing.videoHeight * k); };
      const roll = window.nightRoll(paper, { items: data.items, figures, photo, last: cover, low: tall_ ? (innerHeight - ($(".wt-sign", box)?.getBoundingClientRect().top || innerHeight) + 8) * scale : 0, clips: clips.map(({ video, line, seconds, shape, sound }) => ({ line, seconds, shape, sound, picture: q => { video.loop = tall_; if (q >= 0 && video.paused && !video.ended) video.play().catch(() => {}); return video.readyState >= 2 ? video : null; } })) });
      return { roll, part };
    }
    async function credits(on) {
      if (!on) {
        hush();
        cancelAnimationFrame(paint_);
        show_ = null;
        end.hidden = true;
        end.classList.remove("on", "flat");
        $(".wt-day").hidden = true;
        return;
      }
      draw(false);
      $(".wt-day").hidden = true;
      end.hidden = false;
      end.classList.toggle("flat", still.matches);
      requestAnimationFrame(() => end.classList.add("on"));
      $(".we-skip", end).hidden = false;
      paper.hidden = still.matches;
      await prepare().catch(() => {});
      for (let i = 0; i < 40 && !ready_?.data; i += 1) await new Promise(done => setTimeout(done, 100));
      if (end.hidden || show_) return;
      if (!ready_?.data?.items.length || !window.nightRoll) { over(); return; }
      if (still.matches) { plain(); end.scrollTop = 0; return; }
      const { roll } = build();
      const sound = window.nightRollSound?.state === "running" && ready_.groove ? window.nightRollSound : null;
      show_ = { roll, sound, from: (sound ? sound.currentTime + .08 : performance.now() / 1000) };
      if (sound) {
        const source = sound.createBufferSource();
        const level = sound.createGain();
        level.gain.setValueAtTime(0, show_.from);
        level.gain.linearRampToValueAtTime(film.audio.muted ? 0 : film.audio.volume, show_.from + 1.2);
        Object.assign(source, { buffer: ready_.groove, loop: true, loopEnd: 64 * 240 / 129 });
        source.connect(level).connect(sound.destination);
        source.start(show_.from);
        source.stop(show_.from + roll.off);
        show_.sources = [source];
        for (const event of roll.events) { // the one outtake with a sound of its own, softly
          const cry = event.clip !== undefined && ready_.clips[event.clip].cry;
          if (!cry) continue;
          const [voice, soft] = [sound.createBufferSource(), sound.createGain()];
          soft.gain.value = film.audio.muted ? 0 : film.audio.volume * .4;
          voice.buffer = cry;
          voice.connect(soft).connect(sound.destination);
          voice.start(show_.from + event.start);
          show_.sources.push(voice);
        }
      }
      const paint = () => {
        if (!show_) return;
        const t = Math.max(0, (show_.sound ? show_.sound.currentTime : performance.now() / 1000) - show_.from);
        if (t >= show_.roll.length) { over(); return; }
        for (const event of show_.roll.events) if (event.clip !== undefined && event.start - t < 5 && event.start > t) { const { video } = ready_.clips[event.clip]; if (video.preload === "none") { video.preload = "auto"; video.load(); } }
        for (const event of show_.roll.events) if (event.clip !== undefined && t > event.start + event.seconds + .2 && !ready_.clips[event.clip].video.paused) ready_.clips[event.clip].video.pause();
        if (show_.roll.off - t < 6 && ready_.swing.preload === "none") { ready_.swing.preload = "auto"; ready_.swing.load(); }
        show_.roll.draw(t);
        if (t > show_.roll.stop) $(".we-skip", end).hidden = true; // ten seconds are left, and somebody sweeps there
        paint_ = requestAnimationFrame(paint);
      };
      paint();
    }
    // A phone that is turned: the same share of the way.
    listen(window, "resize", () => { if (!show_) return; const now_ = show_.sound ? show_.sound.currentTime : performance.now() / 1000; const share = (now_ - show_.from) / show_.roll.off; const { roll } = build(); show_.roll = roll; if (!show_.sound) show_.from = now_ - share * roll.off; });
    listen($(".we-skip", end), "click", over);
    listen(film.audio, "ended", () => { if (film.on()) credits(true); });
    for (const type of ["play", "seeking"]) listen(film.audio, type, () => { if (!end.hidden || !$(".wt-day").hidden) credits(false); });
    listen(window, "night:film", () => { if (!film.on() && !end.hidden) credits(false); }); // somebody has left the movie
    window.nightCredits = { playing: () => (ready_?.clips || []).filter(({ video }) => !video.paused).length, start: () => credits(true), at: t => { if (show_ && !show_.sound) show_.from = performance.now() / 1000 - t; }, state: () => show_ && { t: (show_.sound ? show_.sound.currentTime : performance.now() / 1000) - show_.from, sound: Boolean(show_.sound), length: show_.roll.length, off: show_.roll.off } }; // for a test
    signal.addEventListener("abort", () => credits(false));
    follow();
  });
})();
