// The night's player and its doors. One <audio> for the whole visit, held here and never in the page, so no page change can stop it.
// Nothing sounds, and nothing of the set is fetched, before somebody presses. The whole set is one file, so it goes from track to track without a gap.
// One long page: cover, 2027, all tracks, fourteen places, how it was made. This script knows which part is on the screen, lets the address follow, keeps
// alive only what is near, and scrolls on when the music does.
// The words come with each page, in its language, in the JSON block #night. What is kept, in this browser only: the place in the set, the hearts, and
// whether the pages turn with the music. About has one press that forgets it all.
(() => {
  // the frame around what has the focus is for the keyboard: a tap or a click takes it away, Tab brings it back
  const root = document.documentElement;
  addEventListener("pointerdown", () => { root.dataset.hand = ""; }, true);
  addEventListener("keydown", event => { if (event.key === "Tab") delete root.dataset.hand; }, true); // not the arrows: people scroll with them
  const KEY = "stay-close"; // the privacy notice names all of these, and the bouncer's notes of bold.js: change both together
  const LOVED = "stay-close-loved";
  const TURN = "stay-close-turn";
  const SEEN = "stay-close-seen";
  const WAY = "stay-close-way"; // the calm page: the movie or the night to explore, whichever came last
  const LIKED = "stay-close-shorts"; // the short films somebody likes
  const still = matchMedia("(prefers-reduced-motion: reduce)");
  const store = {
    get(key) { try { return JSON.parse(localStorage.getItem(key)); } catch { return null; } },
    set(key, value) { try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* it remembers nothing, and plays the same */ } },
    drop() { try { for (const key of [KEY, LOVED, TURN, SEEN, WAY, LIKED, "stay-close-night", "stay-close-photo", "stay-close-follow", "stay-close-number"]) localStorage.removeItem(key); } catch { /* there was nothing */ } },
  };
  const audio = window.nightSound?.audio || new Audio(); // the front page has begun it inside the press (front.js)
  audio.preload = "none";
  let night = read();
  if (!night) return;
  const { set } = night;
  const calm = Boolean(night.simple); // the calm page: no tickets, no globe, one way to share
  const file = light() ? set.light : set.src;
  let want = window.nightSound && window.nightSound.audio.readyState < 1 ? window.nightSound.at : null; // where to begin once the file's length is known
  let with_ = null; // the friend's place: {at, sent}
  let heard = -1; // the midnight the music is in, by index
  // Who comes from the front page begins at the beginning (the owner, 23 December 2026): the place of the last visit and the choice at the start are gone, hearts
  // and answers stay. A reload, the way back and every way within the set keep the place.
  const front_ = () => { try { const { origin, pathname } = new URL(document.referrer); return origin === location.origin && /^\/(?:(?:zh|fr|de)\/)?$/.test(pathname) && performance.getEntriesByType("navigation")[0]?.type === "navigate"; } catch { return false; } };
  if (window.nightSound || front_()) try { localStorage.removeItem(KEY); sessionStorage.removeItem("stay-close-chosen"); } catch { /* nothing is kept */ }
  let kept = recall(); // the place of a visit before a reload
  let waiting = 0;
  let trimmed = 0; // how often a start beside a friend was corrected
  let resume = null; // the set's second while a film has the sound
  let dragging = false;

  function read() {
    try { return JSON.parse(document.getElementById("night").textContent); } catch { return null; }
  }
  function light() {
    const line = navigator.connection;
    return Boolean(line && (line.saveData || /2g|3g/.test(line.effectiveType || "") || line.downlink < 1));
  }
  function recall() {
    const at = store.get(KEY);
    return Number.isFinite(at) && at > 1 && at < set.length - 5 ? at : null;
  }
  function keep() {
    if (!audio.src && kept === null) return;
    store.set(KEY, Math.round(place() * 10) / 10);
  }
  const $ = (selector, from = document) => from.querySelector(selector);
  const all = (selector, from = document) => [...from.querySelectorAll(selector)];
  const say = (key, values = {}) => (night.words[key] || "").replace(/\{(\w+)\}/g, (_, name) => values[name] ?? "");
  const started = () => Boolean(audio.src);
  const place = () => want ?? (started() ? audio.currentTime : kept ?? 0);
  const playing = () => started() && !audio.paused && !audio.ended;
  const indexAt = at => night.tracks.reduce((last, track, i) => (track.at <= at + .05 ? i : last), 0);
  const endOf = i => night.tracks[i + 1]?.at ?? set.length;
  const minutesTo = at => Math.max(1, Math.round((set.length - at) / 60));
  let stop_ = null; // the part of the page on the screen
  const here = () => Number(stop_?.dataset.n ?? document.body.dataset.n ?? 0);
  const kind = () => stop_?.dataset.stop || document.body.dataset.start || "";
  const section = key => $(key === "explore" ? ".t00 .cv-text" : `main > [data-stop="${key}"]`); // "explore": the words under the two buttons of the start, with an address of their own
  const opening = () => calm && kind() === "stay-close" && !filming() && scrollY < innerHeight * .55; // as long as the cover is what one sees
  const filming = () => Boolean($(".stage:not([hidden])"));
  // Chrome on an iPhone keeps the page away from the camera's side by itself and still names that distance: it must not be kept twice (simple.css, .boxed).
  document.documentElement.classList.toggle("boxed", /CriOS|EdgiOS|FxiOS/.test(navigator.userAgent));
  // Seconds since 1970 as every phone knows them. A test can move the clock: ?clock=2027-01-03T03:00:00+01:00
  const shift = (() => {
    const set_ = Date.parse(new URLSearchParams(location.search).get("clock") || "");
    return Number.isNaN(set_) ? 0 : set_ - Date.now();
  })();
  const now = () => (Date.now() + shift) / 1000;

  // Where a second lies: "Shanghai, 0:30 into the track". The set's own count, 21:30, would read like a time of day.
  const into = at => say("into", { time: clock(at - night.tracks[indexAt(at)].at) });
  const spot = at => ({ n: night.tracks[indexAt(at)].n, place: night.tracks[indexAt(at)].place, into: into(at), time: clock(at - night.tracks[indexAt(at)].at) });

  function clock(at) {
    const s = Math.max(0, Math.floor(at));
    const [h, m, r] = [Math.floor(s / 3600), Math.floor(s / 60) % 60, String(s % 60).padStart(2, "0")];
    return h ? `${h}:${String(m).padStart(2, "0")}:${r}` : `${m}:${r}`;
  }

  // ----- the sound -----

  // Has to run inside the press: an iPhone gives sound to nothing else.
  function start(at, { friend = false } = {}) {
    hush();
    kept = null;
    resume = null;
    trimmed = friend ? 0 : 9;
    at = Math.min(Math.max(0, at), set.length - 1);
    if (audio.readyState >= 1) {
      want = null;
      audio.currentTime = at;
    } else {
      want = at;
      // The second in the address: the browser asks for that part of the file first, not for its beginning.
      audio.src = `${file}#t=${at.toFixed(1)}`;
    }
    audio.play().catch(error => {
      if (error.name !== "AbortError") status(say("fail"));
      show();
    });
    show();
  }
  function stop() { audio.pause(); }
  function press() {
    if (playing()) stop();
    else if (audio.ended) start(0);
    else if (audio.readyState >= 1) { hush(); audio.play().catch(() => status(say("fail"))); } else start(place());
  }

  audio.addEventListener("loadedmetadata", () => {
    if (want !== null && Math.abs(audio.currentTime - want) > .75) audio.currentTime = want;
    want = null;
  });
  // Beside a friend: loading took a moment, and the friend did not wait. Once the sound is there the difference is known and taken back.
  audio.addEventListener("playing", () => {
    clearTimeout(waiting);
    status("");
    if (with_ && !with_.still && trimmed < 3) {
      const late = theirs() - audio.currentTime;
      trimmed += 1;
      if (theirs() < set.length && Math.abs(late) > .15) audio.currentTime += late + (trimmed === 1 ? .15 : 0);
    }
    show();
  });
  audio.addEventListener("timeupdate", () => {
    if (audio.readyState < 3 || audio.seeking || audio.paused) return;
    clearTimeout(waiting);
    if ($(".night-says")?.textContent === say("wait")) status("");
  });
  audio.addEventListener("waiting", () => {
    clearTimeout(waiting);
    // A small step of our own can say "waiting" without anything having stopped, and Safari then sends no second "playing".
    waiting = setTimeout(() => { if (audio.readyState < 3 && !audio.paused) status(say("wait")); }, 1200);
  });
  // The band's film and its SoundCloud players on the other pages: one sound at a time, whoever was pressed last.
  audio.addEventListener("play", () => document.dispatchEvent(new Event("soundcloud:play")));
  document.addEventListener("film:play", stop);
  for (const type of ["play", "pause", "ended", "seeked", "error"]) audio.addEventListener(type, () => { keep(); show(); });
  // The first four bars after every Play, and of every new track, can be felt, where a phone allows it.
  let felt = 0;
  function feel() {
    clearTimeout(felt);
    if (!navigator.vibrate || still.matches || !playing()) return;
    const track = night.tracks[indexAt(place())];
    const beat = 60 / track.bpm;
    let left = 16;
    const next = () => {
      if (!playing() || document.hidden || !left) return;
      const at = place() - track.at - track.first;
      felt = setTimeout(() => { if (playing()) navigator.vibrate(18); left -= 1; next(); }, (beat - (((at % beat) + beat) % beat)) * 1000 + 6);
    };
    next();
  }
  audio.addEventListener("playing", feel);
  audio.addEventListener("timeupdate", () => {
    const i = indexAt(place());
    if (i !== heard) {
      const before = heard;
      heard = i;
      tell();
      feel();
      if (filming()) scene(night.tracks[i].n);
      else if (before >= 0 && !audio.seeking && night.tracks[i].at >= place() - 8) follow();
      show();
    }
    line();
  });
  addEventListener("pagehide", keep);
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) { keep(); return; }
    // Back from a locked phone: the music is in another city by now, and the page catches up.
    if (playing() && !filming() && heard >= 0 && here() !== night.tracks[heard].n) follow();
    show();
  });

  // ----- the lock screen: one midnight at a time -----

  function tell() {
    const media = navigator.mediaSession;
    if (!media || !window.MediaMetadata) return;
    const track = night.tracks[heard];
    media.metadata = new MediaMetadata({ title: track.title, artist: night.band, album: night.title,
      artwork: [{ src: asset(`/assets/night/lock-${track.n}.jpg`), sizes: "512x512", type: "image/jpeg" }] });
    const acts = { play: press, pause: stop, nexttrack: () => step(1), previoustrack: () => step(-1),
      seekto: ({ seekTime }) => go(night.tracks[heard].at + seekTime) };
    for (const [name, act] of Object.entries(acts)) { try { media.setActionHandler(name, act); } catch { /* an older browser */ } }
  }
  function lockline() {
    if (!navigator.mediaSession?.setPositionState || heard < 0) return;
    const { at } = night.tracks[heard];
    const duration = endOf(heard) - at;
    try { navigator.mediaSession.setPositionState({ duration, position: Math.min(duration, Math.max(0, place() - at)), playbackRate: 1 }); } catch { /* not yet known */ }
  }
  function go(at) {
    if (audio.readyState >= 1) audio.currentTime = Math.min(Math.max(0, at), set.length - 1);
    else start(at);
    line();
  }
  function step(way) {
    const i = indexAt(place());
    const back = way < 0 && place() - night.tracks[i].at > 4 ? 0 : way;
    go(night.tracks[Math.min(13, Math.max(0, i + back))].at);
  }
  const asset = path => new URL(path, location.href).href;

  // ----- the page scrolls on with the music, unless somebody has just scrolled himself -----

  const turning = () => store.get(TURN) !== false;
  let byHand = -1e9;
  for (const type of ["wheel", "touchmove"]) addEventListener(type, () => { byHand = performance.now(); }, { passive: true });
  addEventListener("keydown", event => { if (["ArrowUp", "ArrowDown", "PageUp", "PageDown", "Home", "End"].includes(event.key)) byHand = performance.now(); });
  function follow() {
    if (!turning() || document.hidden || $("dialog[open]") || half || document.activeElement?.matches("input, textarea")) return;
    if (performance.now() - byHand < 20000) return;
    jump(String(night.tracks[heard].n), { quiet: true });
  }
  function turnShow() {
    for (const button of all(".turn")) {
      button.setAttribute("aria-pressed", String(turning()));
      $("b", button).textContent = say(turning() ? "on" : "off");
    }
  }

  // ----- the same second for two -----

  // A half of the ticket holds the second and the moment it was given (ticket.js writes it). Where the giver is now is arithmetic; nobody is asked.
  const theirs = () => (with_.still ? with_.at : with_.at + now() - with_.sent);

  // ----- the doors: where somebody comes from decides what stands first -----

  // Everything after # stays in the browser. A torn half: #for.NAME.EDGE.MINUTE.SECOND.MOMENT, numbers in base 36, tenths of a second.
  // The address of a part: /8/, /8/#essay-8, /8/?t=125, /play/?track=8, and the torn half of a ticket.
  function door() {
    const { hash } = location;
    half = null;
    moment = 0;
    const mark = /^#(for|mine)\.([^.]*)\.([\w-]{36})\.([0-9a-z]{4,8})\.([0-9a-z]{1,6})\.([0-9a-z]{1,9})$/.exec(hash);
    if (mark && !calm) {
      let name = "";
      try { name = decodeURIComponent(mark[2]).slice(0, 40); } catch { /* a name cut in two by some app */ }
      half = { side: mark[1], n: here(), name, edge: mark[3], when: parseInt(mark[4], 36), code: hash.slice(hash.indexOf(".")) };
      if (half.side === "mine") return null;
      const at = parseInt(mark[5], 36) / 10;
      const sent = parseInt(mark[6], 36) / 10;
      // A clock that runs behind would put the friend before the second that was sent.
      with_ = { at: at < set.length ? at : 0, sent: Math.min(sent, now()), still: sent === 0 };
      return "friend";
    }
    const from_ = /^#from-(film|track|essay|clip)$/.exec(hash)?.[1];
    if (from_) {
      history.replaceState(history.state, "", location.pathname + location.search);
      return from_;
    }
    // ?t=125 is a second of this place's track; on /play/ ?track=8 says of which.
    const asked_ = new URLSearchParams(location.search);
    const film_ = document.body.dataset.start === "play";
    const n = film_ ? Math.min(14, Math.max(0, Math.floor(Number(asked_.get("track") || document.body.dataset.track) || 0))) : here();
    const second = Number(asked_.get("t"));
    if (asked_.has("t") && second >= 0 && (n > 0 || film_)) {
      const i = Math.max(0, n - 1);
      moment = n ? Math.min(night.tracks[i].at + second, endOf(i) - 1) : Math.min(second, set.length - 5);
      return "second";
    }
    return null;
  }
  let moment = 0;
  let half = null;
  let from = null;

  function welcome() {
    const home = filming() ? $(".stage") : stop_;
    const box = home && $(".door", home);
    const big = home && $(".play [data-play], .st-first [data-play]", home);
    if (!box || !big || (from === null && !filming())) return;
    const n = here();
    const next = night.tracks[n % 14];
    let text = "";
    if (from === "friend" && !with_.still) {
      const over = theirs() >= set.length - 5;
      const at = over ? with_.at : theirs();
      text = over ? say("friend_late") : say("friend_now", spot(at));
      big.dataset.play = "friend";
      big.dataset.at = over ? String(with_.at) : "";
      $("b", big).textContent = say(over ? "friend_late_play" : "friend_play");
      $(".more", big).textContent = `${spot(at).place}, ${spot(at).into}`;
    } else if (from === "second") {
      text = say("d_second", spot(moment));
      big.dataset.play = "second";
      big.dataset.at = String(moment);
      $("b", big).textContent = say("second_play", spot(moment));
      $(".more", big).textContent = say("then_on");
    } else if ((from === "film" || from === "track") && n) {
      text = n < 14 ? say("d_heard", { next: next.place }) : say("d_heard_last");
      big.dataset.play = String(next.n);
      big.dataset.go = "1";
      $("b", big).textContent = say("d_next");
      $(".more", big).textContent = `${next.place}, ${next.title}`;
    } else if (from === "essay" || from === "clip") {
      text = say(`d_${from}`);
    }
    if (box.textContent !== text) box.textContent = text;
    box.hidden = !text;
  }

  // ----- where midnight is now: a gift of the visitor's own clock -----

  function midnight() {
    const at = now() * 1000;
    let best = null;
    for (const [i, track] of night.tracks.slice(0, 13).entries()) {
      const parts = new Intl.DateTimeFormat("en-GB", { timeZone: track.tz, hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(at);
      const ago = Number(parts.find(p => p.type === "hour").value) * 60 + Number(parts.find(p => p.type === "minute").value);
      if (!best || ago < best.ago) best = { i, ago };
    }
    return best;
  }
  function clocks() {
    for (const node of all(".there")) {
      const time = new Intl.DateTimeFormat(night.lang, { timeZone: node.dataset.tz, hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).format(now() * 1000);
      node.textContent = say("here", { time });
    }
    const { i, ago } = midnight();
    const track = night.tracks[i];
    for (const row of all(".lineup li")) row.classList.toggle("now", Number(row.dataset.n) === track.n);
    const [h, m] = [Math.floor(ago / 60), ago % 60];
    const long = h ? say(m ? "h" : "h0", { h, m }) : ago === 1 ? say("min1") : say("min", { m: ago });
    const box = $("#start .door");
    if (!box) return;
    const text = ago ? say("now_mid", { place: track.place, ago: long }) : say("now_just", { place: track.place });
    if (box.textContent !== text) box.textContent = text;
    box.hidden = false;
    const first = $(".first button");
    first.dataset.at = String(track.at);
    first.textContent = say("second_play", { time: track.place });
    $(".first").hidden = false;
  }

  // ----- what the page shows -----

  let said = 0;
  function status(text, ms) {
    const box = $(".night-says");
    if (!box) return;
    clearTimeout(said);
    if (box.textContent !== text) box.textContent = text;
    if (ms) said = setTimeout(() => status(""), ms);
  }

  let from_ = null;
  function line() {
    const bar = $(".night-bar");
    if (!bar) return;
    const at = place();
    const i = indexAt(at);
    const track = night.tracks[i];
    if (calm) dispatchEvent(new Event("night:line")); else $(".nb-line i", bar).style.width = `${(at / set.length) * 100}%`;
    const quiet = playing() && at >= set.silence[0] && at < set.silence[1];
    const some = started() || kept !== null;
    const text = quiet ? say("silence") : some ? say("on_track", { n: track.n, place: track.place, time: clock(at - track.at) }) : say("set_long", { m: minutesTo(0) });
    // On the calm page the bar says in two short lines what will sound: in a place that place, elsewhere the set; then where the music is.
    const short = !calm ? text : quiet ? say("silence") : some && (started() || !here()) ? `${track.place}, ${clock(at - track.at)}` : here() ? night.tracks[here() - 1].place : say("set_short", { m: minutesTo(0) });
    if ($(".nb-play small", bar).textContent !== short) { $(".nb-play small", bar).textContent = short; fitPlay(); }
    // The line of this page's own track
    const own = stop_ && $(".ln", stop_);
    if (own && !dragging) {
      const k = here() - 1;
      const mine = some && i === k;
      own.toggleAttribute("data-on", mine);
      const [a, b] = [mine ? at - track.at : from === "second" ? moment - night.tracks[k].at : 0, endOf(k) - night.tracks[k].at];
      fill($("input", own), a, b);
      $(".ln-t", own).textContent = say("of_track", { a: clock(a), b: clock(b) });
    }
    // While the music plays, the button of its place shares this very second, and says so.
    const share_ = playing() && !calm ? $(".acts .share", section(String(track.n)) || document.createElement("i")) : null;
    if (from_ && from_ !== share_) { from_.textContent = say("share"); delete from_.dataset.from; }
    from_ = share_;
    if (share_) { share_.dataset.from = ""; const text_ = say(innerWidth < 480 ? "share_at" : "share_from", { time: clock(at - track.at) }); if (share_.textContent !== text_) share_.textContent = text_; }
    if (calm && filming()) { beat(); along(); dispatchEvent(new Event("night:tick")); }
    const whole = filming() && $(".st-line input");
    if (whole && !dragging) {
      fill(whole, at, set.length);
      const words = `${track.n}. ${track.title}, ${track.place}, ${clock(at - track.at)}`;
      if ($(".st-say").textContent !== words) $(".st-say").textContent = words;
    }
  }
  function fill(range, a, b) {
    range.value = String(Math.floor(a));
    range.style.setProperty("--p", `${(a / b) * 100}%`);
    range.setAttribute("aria-valuetext", say("of_track", { a: clock(a), b: clock(b) }));
  }

  // The bar is the same on every page; this sets it to the page: the way back and on, where I am, the languages.
  function here_() {
    const bar = $(".night-bar");
    const n = here();
    if (!bar || n < 0) return;
    const page = k => address(k || "stay-close");
    const name = k => (k ? night.tracks[k - 1].place : say("start"));
    if (calm) hearts();
    // Parts without a number: there the whole middle is the way to track 1.
    $(".nb-where", bar).toggleAttribute("data-first", !n);
    if (calm) {
      const t = night.tracks[n - 1];
      $(".nb-count b", bar).textContent = t ? (n === 8 || n === 14 ? t.name : t.place) : "";
      $(".nb-count small", bar).textContent = t ? say("n_of", { n }) : "";
      // The middle stands on the paper of that night's card.
      const card = t && $(`main > [data-stop="${n}"] .card`);
      const paper = card && getComputedStyle($(".sheet", card) || card);
      const middle = $(".nb-night", bar);
      middle.toggleAttribute("data-night", Boolean(paper));
      if (paper) { middle.style.setProperty("--paper", paper.getPropertyValue("--paper").trim()); middle.style.setProperty("--on", paper.getPropertyValue("--on").trim() || paper.color); }
    } else {
      $(".nb-count", bar).textContent = n ? say("n_of", { n }) : "";
      $(".nb-next span", bar).textContent = n ? "" : say("to_first");
    }
    for (const [css, key, k] of [[".nb-prev", "prev", n - 1], [".nb-next", "next", n + 1]]) {
      const link = $(css, bar);
      const there = k >= 0 && k <= 14;
      link.toggleAttribute("data-off", !there);
      link.href = there ? page(k) : "#main";
      if (there) link.setAttribute("aria-label", say(key, { place: name(k) }));
    }
    for (const [css, key] of [[".nb-stay-close", "stay-close"], [".nb-all", "list"], [".nb-2027", "2027"], [".nb-about", "about"]]) {
      const tab = $(css.replace("2027", "\\32 027"), bar);
      if ((kind() === "explore" ? "stay-close" : kind()) === key) tab.setAttribute("aria-current", "page"); else tab.removeAttribute("aria-current");
    }
    const tongue = $(".nb-lang", bar);
    if (!tongue || !stop_) return; // on a page beside the night the links are as they were built
    for (const group of [tongue, $(".m-lang")]) for (const [i, link] of group ? all("a", group).entries() : []) {
      // The language changes; the place, its part and the second in the address stay.
      link.href = `${address(n || kind(), night.bases[i])}${location.search}${/^#(for|mine)/.test(location.hash) ? "" : location.hash}`;
      if (night.bases[i] === night.base) link.setAttribute("aria-current", "page"); else link.removeAttribute("aria-current");
    }
    $("summary", tongue).textContent = $("a[aria-current] b", tongue).textContent;
  }

  // The bar has everything on one line down to 1000 pixels, in every language: what does not fit gets smaller, one step after the other (simple.css, data-tight). Under a
  // finger nothing gets so small that it is missed: there Start, All nights, 2027, About and the languages go into the menu instead (data-menu), on every page of a window below
  // 1180 pixels, the small iPad on its side among them, in German and French, whose words are longer, below 1300. Below 1000 pixels they always do.
  const flat = matchMedia("(min-width: 720px) and (min-height: 521px), (min-width: 961px)");
  const finger = matchMedia("(pointer: coarse)");
  let fitted = "";
  function fitBar(again) {
    const bar = calm && $(".night-bar");
    if (!bar || !flat.matches) return;
    const now_ = [document.documentElement.lang, innerWidth, $(".nb-away", bar).hidden, here(), $(".nb-hands .short-count", bar)?.textContent, $(".nb-play b", bar).textContent].join("|");
    if (!again && now_ === fitted && bar.dataset.tight !== undefined) return;
    fitted = now_;
    const site = $(".nb-tabs", bar);
    delete bar.dataset.menu;
    for (const step of finger.matches ? (innerWidth < (/^(de|fr)/.test(document.documentElement.lang) ? 1300 : 1180) ? [] : ["", "1", "1 3", "1 3 7"]) : ["", "1", "1 2", "1 2 3", "1 2 3 4", "1 2 3 4 5", "1 2 3 4 5 6"]) {
      bar.dataset.tight = step;
      if (site.getBoundingClientRect().right <= document.documentElement.clientWidth + .5) return;
    }
    if (finger.matches) { bar.dataset.tight = "1 3"; bar.dataset.menu = ""; }
  }
  // On a phone the button for play has what the two ways leave, in German less than in English: "Johannesburg, 3:24" stands in narrower letters there, and is never cut.
  let played = "";
  function fitPlay(again) {
    const bar = calm && $(".night-bar");
    if (!bar || flat.matches) return;
    const [two, words] = [$(".two", bar).offsetWidth, $(".nb-play small", bar)];
    const now_ = `${innerWidth} ${two} ${words.textContent.length}`;
    if (!again && now_ === played) return;
    played = now_;
    bar.style.setProperty("--two", `${two}px`);
    delete bar.dataset.narrow;
    if (words.scrollWidth > words.clientWidth) bar.dataset.narrow = "";
  }
  if (calm) { addEventListener("resize", () => { fitBar(true); fitPlay(true); }); document.fonts?.ready.then(() => { fitBar(true); fitPlay(true); }); }

  // ----- full screen: the whole page, never one part of it, so the bar, the menu and every window are inside, and it stays from page to page and into the movie -----
  function full() {
    const root = document.documentElement;
    if (full.on()) (document.exitFullscreen || document.webkitExitFullscreen).call(document); else (root.requestFullscreen || root.webkitRequestFullscreen).call(root)?.catch?.(() => {});
  }
  full.can = Boolean((document.documentElement.requestFullscreen || document.documentElement.webkitRequestFullscreen) && (document.fullscreenEnabled || document.webkitFullscreenEnabled));
  full.on = () => Boolean(document.fullscreenElement || document.webkitFullscreenElement);
  function fullShow() {
    const on = full.on();
    for (const button of all("[data-full]")) {
      button.hidden = !full.can;
      button.setAttribute("aria-pressed", String(on));
      button.setAttribute("aria-label", say(on ? "full_off" : "full_on"));
      if ($("span", button)) $("span", button).textContent = say(on ? "full_off" : "full_on");
    }
  }
  if (calm) for (const type of ["fullscreenchange", "webkitfullscreenchange"]) document.addEventListener(type, () => {
    fullShow();
    // Chrome gives Escape to the page while it is asked for: so a window closes first, and only the next press leaves the full screen.
    if (full.on()) navigator.keyboard?.lock?.(["Escape"])?.catch?.(() => {}); else { navigator.keyboard?.unlock?.(); stay(); }
  });
  // Safari goes back to the height at which the full screen began, however far somebody has read since: then the page returns to what stood under the eye.
  function stay() {
    if (!eye?.[0].isConnected || filming()) return;
    clearTimeout(rested);
    const [node, share_] = eye;
    const back = () => {
      const top = Math.round(topOf(node) + share_ * node.offsetHeight - innerHeight * .38);
      if (!node.isConnected || filming() || full.on() || Math.abs(top - scrollY) < innerHeight * .5) return;
      moving = performance.now() + 300;
      scrollTo({ top, behavior: "instant" });
      settle();
    };
    for (const ms of [0, 120, 400]) setTimeout(back, ms);
  }

  let was_on = false;
  function show() {
    signs();
    const bar = $(".night-bar");
    if (!bar) return;
    const on = playing();
    const at = place();
    const i = indexAt(at);
    const some = started() || kept !== null;
    document.documentElement.classList.toggle("night-plays", on);
    const main = $(".nb-play", bar);
    main.hidden = false;
    main.setAttribute("aria-pressed", String(on));
    $("b", main).textContent = say(on ? "pause" : started() || (calm && (here() || some)) ? "play" : some ? "go_set" : calm ? "play_set" : "play_all");
    if (was_on && !on) small(false);
    was_on = on;
    // While one reads on, the bar is a narrow one: the triangle and the track. Before the first press it plays the place one is at.
    const mini = $(".nb-mini", bar);
    if (mini) {
      const name = started() ? night.tracks[i].title : here() > 0 ? night.tracks[here() - 1].title : "";
      mini.hidden = !name;
      bar.classList.toggle("has-mini", Boolean(name));
      mini.setAttribute("aria-pressed", String(on));
      mini.setAttribute("aria-label", `${say(on ? "pause" : "play")}: ${name}`);
      if ($("b", mini).textContent !== name) $("b", mini).textContent = name;
    }
    // The music is in another place than the page: that, and the way there.
    if (calm) {
      // Over to the other way: where the music is, or where the page is.
      const n = on ? night.tracks[i].n : here() || 1;
      const [movie, explore] = all(".two a", bar);
      movie.href = address(`play/${n}`);
      explore.href = address(n);
      // On the start nobody has gone anywhere yet: there the movie is what Play means. From the first night on it is the page.
      const [now_, other] = opening() ? [movie, explore] : [explore, movie];
      now_.setAttribute("aria-current", "true");
      other.removeAttribute("aria-current");
    }
    const away = $(".nb-away", bar);
    away.hidden = !(on && here() !== night.tracks[i].n && !filming());
    away.href = address(night.tracks[i].n);
    if (!away.hidden && calm) { const text = say("away", { place: night.tracks[i].place }); if (away.getAttribute("aria-label") !== text) { away.setAttribute("aria-label", text); $(".aw-long", away).textContent = text; } }
    else if (!away.hidden) away.textContent = say("away", { place: night.tracks[i].place });
    fitBar();
    line();
    fitPlay();
    lockline();
    for (const big of all("main .play [data-play], .st-first [data-play]")) {
      if (big.hidden) big.hidden = false;
      const { play } = big.dataset;
      if (big.dataset.go || ["friend", "second"].includes(play)) continue;
      const n = Number(play) || 0;
      const mine = started() && (n === 0 || night.tracks[i].n === n);
      if (!mine && big.getAttribute("aria-pressed") === "false" && big.dataset.set) continue;
      big.dataset.set = "1";
      big.setAttribute("aria-pressed", String(mine && on));
      $("b", big).textContent = say(mine && on ? "pause" : n ? "play_this" : mine ? "play" : calm && kept !== null && from !== "second" ? "go_set" : calm && play === "film" && indexAt(moment) ? "play_from" : "play_all", { n: night.tracks[indexAt(moment)].n });
      const more = $(".more", big);
      if (mine) { more.textContent = on ? (n ? say("this_plays") : say("on_track", spot(at))) : say("go_on_here", { time: n ? spot(at).time : `${spot(at).place}, ${spot(at).time}` }); big.dataset.set = ""; }
      else more.textContent = n ? say(n < 14 ? "then_on" : "then_last") : play === "film" && moment ? say("on_track", spot(moment)) : say("set_long", { m: minutesTo(0) });
    }
    for (const button of all(".st-play")) button.textContent = say(on ? "pause" : "play");
    $(".stage")?.classList.toggle("runs", started());
    awake();
  }

  // ----- the dark heart: which are mine is kept in this browser; each counts one for everybody -----

  // One number for each place and each short film at /likes, nothing about who pressed: the counter of Hard Felt's Shorts (infra/shorts there).
  let counts = {};
  const votes = {}; // key -> how often it was pressed in this visit: only the answer to the last press counts
  let tallied = 0;
  function tally() {
    if (performance.now() < tallied) return;
    tallied = performance.now() + 30000;
    const before = { ...votes };
    fetch("/likes", { credentials: "omit" }).then(answer => (answer.ok ? answer.json() : null)).then(data => {
      if (!data?.likes) return;
      const mine = Object.fromEntries(Object.keys(votes).filter(key => votes[key] !== before[key]).map(key => [key, counts[key]]));
      counts = { ...data.likes, ...mine };
      hearts();
      likes();
    }).catch(() => { /* no network: the hearts work, the numbers come later */ });
  }
  function vote(key, on) {
    const turn = votes[key] = (votes[key] || 0) + 1;
    counts[key] = Math.max((counts[key] || 0) + (on ? 1 : -1), 0);
    fetch(`/likes/${key}`, { method: "POST", body: on ? "on" : "off", credentials: "omit" }).then(answer => (answer.ok ? answer.json() : null)).then(data => {
      if (turn !== votes[key] || !Number.isFinite(data?.likes)) return;
      counts[key] = data.likes;
      hearts();
      likes();
    }).catch(() => { /* no network: it stays kept here */ });
  }
  // The other numbers, at /count: one per day, night and kind (infra/shorts/counts.mjs there has the list), nothing about who, and only the owner reads them.
  // Whoever asks not to be tracked is not counted. Google hears the same only after a yes: window.gtag is there from then on (analytics.js).
  const silent = navigator.doNotTrack === "1" || window.doNotTrack === "1" || navigator.globalPrivacyControl === true || navigator.webdriver;
  const GOOGLE = { photo_taken: "photo_taken", movie_started: "movie_start", movie_ended: "movie_end" };
  function counted(kind, n) {
    if (silent) return;
    fetch("/count", { method: "POST", body: JSON.stringify({ key: `night/${n}`, kind }), credentials: "omit", keepalive: true }).catch(() => { /* then it is not counted */ });
    const [, what, how, place] = /^(photo|link)_(shared|copied)_?(\w*)$/.exec(kind) || [];
    if (what) window.gtag?.("event", "share", { night: n, content_type: what, method: how, ...(place && { place }) });
    else if (kind.startsWith("follow_")) window.gtag?.("event", "follow", { night: n, method: kind.slice(7) });
    else if (GOOGLE[kind]) window.gtag?.("event", GOOGLE[kind], { night: n });
  }
  // The way to the newsletter of Hard Felt is counted by Google alone, after a yes, beside the presses on "Follow us"; what happens behind it is Substack's.
  document.addEventListener("click", event => { if (!silent && event.target.closest?.(".hfl-go, .nl-letter")) window.gtag?.("event", "follow", { night: here(), method: "newsletter" }); }, true);
  // A night is explored when somebody has stayed at it for five seconds: once in a visit, and not in the movie.
  const explored = new Set();
  let staying = 0;
  addEventListener("night:place", ({ detail: { n } }) => {
    clearTimeout(staying);
    if (n > 0 && !explored.has(n)) staying = setTimeout(() => { if (document.hidden || filming() || here() !== n) return; explored.add(n); counted("night_explored", n); }, 5000);
  });
  function heart(button, key, on, name) {
    const n = Math.max(counts[key] || 0, on ? 1 : 0);
    button.setAttribute("aria-pressed", String(on));
    button.setAttribute("aria-label", n ? `${name}. ${say("hearts_n", { n })}` : name);
    if ($(".short-count", button)) $(".short-count", button).textContent = n || "";
  }

  const numbers = key => { const list = store.get(key); return Array.isArray(list) ? list.filter(n => n >= (calm ? 0 : 1) && n <= 14) : []; };
  const seen = () => numbers(SEEN);
  const loved = () => numbers(LOVED);
  function hearts() {
    const list = loved();
    // In the bar and in the menu they are for the place one is reading; on the start, 2027 and About for the whole set.
    for (const button of all(":is(.nb-hands, .m-hands) button")) button.dataset.n = String(here());
    for (const button of all(".share[data-named]")) { const n = Number(button.dataset.n); const name = n ? `${say(n === 14 ? "share_breakfast" : "share_night")}: ${night.tracks[n - 1].place}` : say("share_set"); button.setAttribute("aria-label", name); button.title = name; }
    for (const button of all(".love")) {
      const on = list.includes(Number(button.dataset.n));
      button.hidden = false;
      if ($("span", button)) $("span", button).textContent = say(on ? "loved" : "love");
      const n_ = Number(button.dataset.n);
      const named = "named" in button.dataset ? (n_ ? say("like_place", { place: night.tracks[n_ - 1].place }) : say("like_set")) : "";
      heart(button, `night/${button.dataset.n}`, on, named || say(on ? "loved" : "love"));
      if (named) button.title = named;
    }
    for (const row of all(".all li[data-n], .lineup li, .loved li")) {
      const on = list.includes(Number(row.dataset.n));
      row.toggleAttribute("data-loved", on);
      const heart = $(".heart", row);
      if (heart) heart.hidden = !on;
      if (row.closest(".loved")) row.hidden = !on;
    }
    const box = $(".loved");
    if (box) box.hidden = !list.length;
    fitBar(); // a number beside the heart takes room
    dispatchEvent(new Event("night:counts"));
  }
  function love(button, n = Number(button.dataset.n)) {
    const list = loved();
    const on = !list.includes(n);
    store.set(LOVED, on ? [...list, n] : list.filter(x => x !== n));
    vote(`night/${n}`, on);
    hearts();
    dispatchEvent(new Event("night:hearts"));
    if (on) status(say("love_where"), 4500);
    if (!on || still.matches) return;
    // It beats once, with the kick when there is one.
    const track = night.tracks[indexAt(place())];
    const beat = 60 / track.bpm;
    const wait = playing() ? beat - ((place() - track.at - track.first) % beat + beat) % beat : 0;
    setTimeout(() => $(".heart, svg", button).animate([{ transform: "scale(1)" }, { transform: "scale(1.22)" }, { transform: "scale(1)" }], { duration: 260, easing: "ease-out" }), wait * 1000);
  }

  // ----- sharing: the page, or this second of the music. Half a ticket is something else: one person, one half -----

  async function send(title, text, url, button, done = say("link_copied")) {
    // Counted with the place where the button stands, and only what really went out.
    const n = Number(button?.dataset.n ?? (filming() ? $(".st-pic").dataset.n : here()));
    const from_ = filming() ? "movie" : button?.closest(".read") ? "essay" : n ? "night" : "set";
    // The phone's own sheet first; copying only where there is none.
    if (navigator.share) {
      try { await navigator.share({ title, text, url }); counted(`link_shared_${from_}`, n); return; } catch (error) { if (error.name === "AbortError") return; }
    }
    try {
      await navigator.clipboard.writeText(url);
      counted(`link_copied_${from_}`, n);
      status(done, 8000);
    } catch {
      const box = $(".night-link");
      $("input", box).value = url;
      box.showModal();
      $("input", box).select();
    }
    button?.focus({ preventScroll: true });
  }
  const line_ = () => night.stops[kind()]?.[1] || "";
  const link = (path, hash = "") => `${location.origin}${path}${hash}`;
  function shareBox() {
    const box = $(".share-box");
    const at = place();
    const some = started() || kept !== null;
    $('[data-share="page"] small', box).textContent = here() ? night.tracks[here() - 1].title : document.title.split(" · ")[0];
    const second = $('[data-share="second"]', box);
    // Before anybody has pressed Play the second is the first one of this place.
    second.hidden = !some && !here();
    if (some) $("small", second).textContent = `${spot(at).place}, ${spot(at).time}`;
    else if (here()) $("small", second).textContent = `${night.tracks[here() - 1].place}, 0:00`;
    $('[data-share="page"] b', box).textContent = say(here() ? "share_page" : "share_start");
    box.showModal();
  }
  function share(what, button) {
    $(".share-box").close();
    if (what === "page") { send(document.title, line_(), link(stop_ ? address(kind()) : location.pathname), button); return; }
    const some = started() || kept !== null;
    const track = some ? night.tracks[indexAt(place())] : night.tracks[here() - 1];
    if (!some) { send(`${track.title}, 0:00`, line_(), link(address(track.n), "?t=0"), button, say("moment_copied", { place: track.place, time: "0:00" })); return; }
    send(`${track.title}, ${spot(place()).time}`, line_(), link(address(track.n), `?t=${Math.max(1, Math.floor(place() - track.at))}`), button, say("moment_copied", spot(place())));
  }

  // ----- film and clips -----

  function hush() {
    for (const film of all("main video:not([data-loop]):not([data-stage])")) if (!film.muted) film.pause(); // a silent short goes on: its music is the night's
  }

  // ----- the Shorts are silent pictures here: the music is the night's they belong to -----

  const plays = n => playing() && (!n || night.tracks[indexAt(place())].n === n);
  let swell = 0;
  // An iPhone keeps its own volume: there the change comes at once. A clock, not frames: they stop when the page is hidden.
  function volume(to, ms, then) {
    clearInterval(swell);
    const [low, t0] = [audio.volume, performance.now()];
    swell = setInterval(() => {
      const k = Math.min(1, (performance.now() - t0) / ms);
      audio.volume = low + (to - low) * k;
      if (k === 1) { clearInterval(swell); then?.(); }
    }, 30);
  }
  // This night's music: it goes on when it plays already; else it comes in, softly. 0, the opening, has none of its own: there the set plays.
  function tune(n) {
    if (plays(n)) return;
    const at = n && indexAt(place()) !== n - 1 ? night.tracks[n - 1].at : place();
    const begin = () => { with_ = null; start(at); from = null; volume(1, 700); };
    if (playing()) { volume(0, 350, begin); return; }
    audio.volume = 0;
    begin();
  }
  function hear(n) {
    clearInterval(swell);
    if (plays(n)) { stop(); audio.volume = 1; } else tune(n);
  }
  function signs() {
    for (const button of all(".short-sound, [data-tune]")) button.setAttribute("aria-pressed", String(plays(Number(button.dataset.tune ?? shown?.n ?? 0))));
  }

  // ----- the window of the Shorts: one night's, one to a screen, on by itself, as on Hard Felt (shorts.js there) -----

  let shown = null; // {n, items: [{button, key, el, video}], at, came}
  let touching = false;
  let sharing = false;
  const nightOf = button => Number(/^night\/(\d+)\//.exec(button.dataset.key || "")?.[1] ?? here());
  const page_ = n => (n ? String(n) : "2027");
  const now_ = () => shown?.items[shown.at];
  const sheetBox = () => $(".clip-view .short-sheet");
  const panels = () => all(".clip-view .share-fallback:not([hidden])");

  function sheet(on) {
    const view = $(".clip-view");
    const box = sheetBox();
    if (box.hidden === !on) return;
    if (on) $(".short-text", box).replaceChildren(...now_().words.cloneNode(true).childNodes);
    box.hidden = !on;
    box.scrollTop = 0;
    const more = now_() && $(".short-more", now_().el);
    more?.setAttribute("aria-expanded", String(on));
    for (const part of view.children) if (part !== box) part.inert = on;
    (on ? box : more || view).focus({ preventScroll: true });
    if (!on) setTimeout(onward, 500);
  }
  const liked = () => { const list = store.get(LIKED); return Array.isArray(list) ? list : []; };
  function likes() {
    for (const button of all(".clip-view .short-like")) if (button.dataset.key) heart(button, button.dataset.key, liked().includes(button.dataset.key), say("short_like"));
  }
  function like(key) {
    const on = !liked().includes(key);
    store.set(LIKED, on ? [...liked(), key] : liked().filter(each => each !== key));
    vote(key, on);
    likes();
  }
  function closePanels() {
    const open = panels();
    for (const each of open) each.hidden = true;
    if (open.length) setTimeout(onward, 500);
    return open.length > 0;
  }
  async function pass({ button, el }) {
    const { n } = shown;
    const url = link(address(page_(shown.n)), `#${button.closest("[id^='short-']")?.id || `shorts-${shown.n}`}`);
    const line = button.dataset.say;
    if (navigator.share) {
      sharing = true;
      try { await navigator.share({ title: line, text: line, url }); counted("link_shared_short", n); return; } catch (error) { if (error.name === "AbortError") return; } finally { sharing = false; setTimeout(onward, 500); }
    }
    const box = $(".share-fallback", el);
    box.dataset.url = url;
    $(".share-mail", box).href = `mailto:?subject=${encodeURIComponent(line)}&body=${encodeURIComponent(url)}`;
    $(".share-sms", box).href = `sms:?&body=${encodeURIComponent(`${line} ${url}`)}`;
    box.hidden = false;
  }
  async function copy(button) {
    const { url } = button.parentElement.dataset;
    const { n } = shown;
    try { await navigator.clipboard.writeText(url); counted("link_copied_short", n); } catch {
      const box = $(".night-link");
      $("input", box).value = url;
      box.showModal();
      $("input", box).select();
      return;
    }
    const name = button.textContent;
    if (name === button.dataset.done) return;
    button.textContent = button.dataset.done;
    setTimeout(() => { button.textContent = name; }, 2000);
  }

  function clip(button) {
    const view = $(".clip-view");
    const n = nightOf(button);
    // inside the press: a phone gives sound to nothing else
    tune(n);
    tally();
    fillShorts(n, button.dataset.key, button);
    if (!view.open) { view.showModal(); view.focus({ preventScroll: true }); }
    const stream = $(".cv-stream", view);
    stream.scrollTo({ top: shown.at * stream.clientHeight, behavior: "instant" });
    enter(shown.at);
    watchStream(view);
  }
  function fillShorts(n, key, came = null) {
    const view = $(".clip-view");
    const stream = $(".cv-stream", view);
    empty();
    const found = new Map();
    for (const button of all("[data-clip]", section(page_(n)) || came?.closest("ul") || document)) if (!found.has(button.dataset.key)) found.set(button.dataset.key, button);
    if (came && !found.has(key)) found.set(key, came);
    shown = { n, came, at: 0, items: [...found].map(([each, button]) => {
      const el = $(".cv-item", view).content.firstElementChild.cloneNode(true);
      const video = $("video", el);
      const words = $("template", button.parentElement)?.content.cloneNode(true) || new DocumentFragment();
      const kicker = $(".short-kicker", words);
      $(".short-kicker", el).replaceChildren(...(kicker?.childNodes || []));
      kicker?.remove();
      $(".short-more", el).hidden = !words.childNodes.length;
      $(".short-like", el).dataset.key = each;
      el.setAttribute("aria-label", button.dataset.say);
      Object.assign(video, { muted: true });
      video.setAttribute("aria-label", button.dataset.say);
      const again_ = $(".short-play", el);
      video.addEventListener("playing", () => { again_.hidden = true; const next = shown?.items[shown.at + 1]; if (next && now_()?.video === video) wakeShort(next, true); });
      video.addEventListener("ended", () => { again_.hidden = false; onward(); });
      video.addEventListener("timeupdate", () => $(".short-line", el).style.setProperty("--at", video.currentTime / (video.duration || 1)));
      return { button, key: each, el, video, words };
    }) };
    shown.at = Math.max(0, shown.items.findIndex(item => item.key === key));
    const here_ = night.nights[n];
    const next = night.nights[n + 1];
    const last = $(".cv-last", view).content.firstElementChild.cloneNode(true);
    $("h2", last).textContent = say("that_was", { name: here_.name });
    $(".cv-on", last).hidden = !next?.shorts;
    if (next) $(".cv-on", last).textContent = say("next_shorts", { place: next.place });
    stream.replaceChildren(...shown.items.map(item => item.el), last);
    shown.last = last;
    for (const each of all(".cv-back", view)) each.textContent = `${each.closest(".cv-top") ? "← " : ""}${here_.back}`;
    $(".cv-where b", view).textContent = here_.where;
    likes();
    signs();
  }
  function wakeShort({ button, video }, load = false) {
    if (!video.poster) video.poster = $("img", button)?.src || button.dataset.poster || "";
    if (load && !video.src) { video.preload = "auto"; video.src = button.dataset.clip; }
  }
  const drop = video => { video.pause(); if (video.src) { video.removeAttribute("src"); video.load(); } };
  function empty() { for (const { video } of shown?.items || []) drop(video); shown = null; }

  // The Short in view plays, silently; its neighbours have their pictures, the next one its film once this one runs.
  function enter(k) {
    if (!shown) return;
    const view = $(".clip-view");
    shown.at = k;
    const { items, n } = shown;
    closePanels();
    items.forEach((item, i) => {
      if (Math.abs(i - k) < 2) wakeShort(item, i === k); else if (Math.abs(i - k) > 2) drop(item.video);
      if (i !== k) item.video.pause();
    });
    const item = items[k];
    const { tags } = night.nights[n];
    $(".cv-where i", view).textContent = tags;
    $(".cv-where span", view).textContent = item ? `${tags && " · "}${say("clip", { i: k + 1, n: items.length })}` : "";
    $(".cv-prev", view).disabled = k === 0;
    $(".cv-next", view).disabled = !item;
    for (const [css, i] of [[".cv-prev", k], [".cv-next", k + 2]]) $(css, view).setAttribute("aria-label", items[i - 1] ? say("clip", { i, n: items.length }) : say("that_was", { name: night.nights[n].name }));
    view.classList.toggle("at-end", !item);
    if (item) run(item);
  }
  function run({ video, el }) {
    if (video.ended) video.currentTime = 0;
    video.play().catch(error => { if (error.name === "NotAllowedError") $(".short-play", el).hidden = false; });
  }
  function go_to(k, smooth = true) {
    const stream = $(".cv-stream");
    stream.scrollTo({ top: Math.min(Math.max(0, k), shown.items.length) * stream.clientHeight, behavior: smooth && !still.matches ? "smooth" : "instant" });
  }
  // Somebody is busy with this Short, or has moved off it: it stays.
  function held() {
    const stream = $(".cv-stream");
    return touching || sharing || document.hidden || !sheetBox().hidden || panels().length > 0 || Boolean($(".night-link[open]")) || Math.abs(stream.scrollTop - shown.at * stream.clientHeight) > 8;
  }
  function onward() {
    if (!now_()?.video.ended || still.matches || held()) return;
    go_to(shown.at + 1);
  }

  let streaming = false;
  function watchStream(view) {
    const stream = $(".cv-stream", view);
    if ("set" in view.dataset) return;
    view.dataset.set = "";
    let from_ = null;
    // which one is on the screen, by the height of the scroll: it settles on one
    stream.addEventListener("scroll", () => {
      if (!shown || streaming) return;
      const k = Math.round(stream.scrollTop / Math.max(1, stream.clientHeight));
      if (k !== shown.at && Math.abs(stream.scrollTop - k * stream.clientHeight) < stream.clientHeight * .4) enter(k);
    }, { passive: true });
    // a phone that is turned keeps its Short
    new ResizeObserver(() => { if (!shown) return; streaming = true; go_to(shown.at, false); setTimeout(() => { streaming = false; }, 120); }).observe(stream);
    // Pulled down from the first Short, or by the line at the top, the window goes.
    view.addEventListener("touchstart", event => {
      touching = true;
      const [p] = event.touches;
      const top = event.target.closest(".cv-top") || (stream.scrollTop <= 1 && !event.target.closest(".short-sheet, .share-fallback"));
      from_ = event.touches.length === 1 && top ? { x: p.clientX, y: p.clientY } : null;
    }, { passive: true });
    view.addEventListener("touchmove", event => {
      if (!from_) return;
      const [p] = event.touches;
      const [dx, dy] = [p.clientX - from_.x, p.clientY - from_.y];
      from_.dy = dy > 12 && dy > Math.abs(dx) * 1.4 ? dy : 0;
      stream.style.translate = from_.dy ? `0 ${Math.round(from_.dy * .5)}px` : "";
    }, { passive: true });
    for (const type of ["touchend", "touchcancel"]) view.addEventListener(type, event => {
      touching = event.touches.length > 0;
      stream.style.translate = "";
      if (type === "touchend" && from_?.dy > 110) { view.close(); return; }
      from_ = null;
      setTimeout(onward, 700);
    }, { passive: true });
    view.addEventListener("keydown", event => {
      const { key } = event;
      if (key === "Escape" && closePanels()) { event.preventDefault(); return; }
      if (key === "Escape" && !sheetBox().hidden) { event.preventDefault(); sheet(false); return; }
      if (!sheetBox().hidden || event.metaKey || event.ctrlKey || event.altKey) return;
      const step__ = { ArrowDown: 1, PageDown: 1, ArrowRight: 1, j: 1, ArrowUp: -1, PageUp: -1, ArrowLeft: -1, k: -1 }[key];
      if (step__) { event.preventDefault(); go_to(shown.at + step__); }
      else if (key === " " && !event.target.closest("a, button") && now_()) { event.preventDefault(); toggle(now_()); }
    });
    view.addEventListener("cancel", event => { if (event.target === view && !sheetBox().hidden) { event.preventDefault(); sheet(false); } });
    view.addEventListener("click", event => {
      const on = css => event.target.closest(css);
      const item = now_();
      if (!on(".short-share") && closePanels()) return;
      if (!sheetBox().hidden) { if (!on(".short-sheet") || on(".short-sheet-close")) sheet(false); return; }
      if (on(".cv-close, .cv-back") || event.target.matches(".clip-view, .cv-stream, .short, .short-frame, .cv-end > div")) view.close();
      else if (on(".cv-prev")) go_to(shown.at - 1);
      else if (on(".cv-next")) go_to(shown.at + 1);
      else if (on(".cv-on")) {
        const n = shown.n + 1;
        tune(n);
        fillShorts(n, "");
        go_to(0, false);
        enter(0);
        view.focus({ preventScroll: true });
      } else if (on(".short-like")) like(on(".short-like").dataset.key);
      else if (on(".share-go")) { if (!closePanels()) pass(item); }
      else if (on(".share-copy")) copy(on(".share-copy"));
      else if (on(".short-sound")) hear(shown.n);
      else if (on(".short-more")) sheet(true);
      else if (item && on(".short-play, video")) toggle(item);
    });
    view.addEventListener("close", () => {
      if (!shown) return;
      const { n, came } = shown;
      sheetBox().hidden = true;
      for (const part of view.children) part.inert = false;
      empty();
      stream.replaceChildren();
      touching = false;
      // Back at the very Short one came from; after another night's Shorts, at that night's.
      if (came?.isConnected) came.focus({ preventScroll: true });
      else if (!filming()) jump(page_(n), { part: document.getElementById(`shorts-${n}`) ? `shorts-${n}` : "" });
    });
    document.addEventListener("visibilitychange", () => { if (!document.hidden && now_()) { if (now_().video.ended) setTimeout(onward, 500); else if ($(".short-play", now_().el).hidden) run(now_()); } });
  }
  // A press on the film holds it, another lets it go on.
  function toggle(item) {
    if (item.video.paused) run(item);
    else { item.video.pause(); $(".short-play", item.el).hidden = false; }
  }

  // ----- hands and keys -----

  // Whatever lies over the page is closed by the phone's own way back, and nobody is thrown out of the page by it.
  const open_ = HTMLDialogElement.prototype.showModal;
  if (!window.nightOver) {
    window.nightOver = true;
    HTMLDialogElement.prototype.showModal = function over() {
      open_.call(this);
      if (!history.state?.over) {
        // the exact line somebody was at, for the way back
        history.replaceState({ ...history.state, at: window.night?.spot?.() ?? history.state?.at }, "");
        history.pushState({ ...history.state, over: 1 }, "");
      }
    };
    document.addEventListener("close", event => { if (event.target.matches?.("dialog")) setTimeout(() => { if (history.state?.over && !document.querySelector("dialog[open]")) history.back(); }, 0); }, true);
  }

  // The list of all tracks opens over the page, so the way back is one press. Asked for first, before nav.js would turn the page; without a script it
  // is a link to the same list.
  // A link to a list that is on this page already opens the list as well.
  document.addEventListener("click", event => {
    const from_ = event.target.closest?.(".nb-all, .nb-count, .nb-menu, [data-list]");
    if (!from_) return;
    // In a wide window the list stands beside its globe: there one goes, and no menu opens over it.
    if (calm && from_.matches("a:not(.nb-menu)") && !narrow.matches) return;
    const list = $(".all");
    if (!list?.showModal || event.metaKey || event.ctrlKey || event.shiftKey) return;
    event.preventDefault();
    for (const row of all("li", list)) {
      const mark = $(".at", row);
      const on = playing() && Number(row.dataset.n) === night.tracks[indexAt(place())].n;
      if (mark) { mark.hidden = !on; mark.textContent = on ? say("plays_mark") : ""; }
    }
    menu(list);
    list.showModal();
    list.scrollTop = 0;
    $(".all-top button", list).focus({ preventScroll: true });
  }, true);
  // The parts of the place somebody is at, and the way back and on from there.
  function menu(list) {
    const box = $(".m-here", list);
    const n = here();
    if (box) box.hidden = !n;
    for (const a of all(".m-main a", list)) if (calm ? owns(new URL(a.href))?.key === (kind() === "explore" ? "stay-close" : kind()) : new URL(a.href).pathname === address(kind())) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current");
    for (const row of all("li[data-n]", list)) {
      const on = Number(row.dataset.n) === n;
      if (on) $("a", row).setAttribute("aria-current", "page"); else $("a", row).removeAttribute("aria-current");
    }
    if (!n || !box) return;
    $("h3", box).textContent = say("menu_here", { n, place: night.tracks[n - 1].place });
    $(".m-parts", box).replaceChildren(...all(".toc a", stop_).map(a => { const copy = document.createElement("a"); copy.href = `${address(kind())}${a.getAttribute("href")}`; copy.textContent = a.textContent; return copy; }));
    for (const [css, k, mark] of [[".m-prev", n - 1, "← "], [".m-next", n + 1, " →"]]) {
      const a = $(css, box);
      a.hidden = k > 14;
      if (a.hidden) continue;
      a.href = address(k ? String(k) : "stay-close");
      const name = k ? night.tracks[k - 1].place : say("start");
      a.textContent = k < n ? mark + name : name + mark;
    }
  }
  let asked = null;
  // The whole set: from track 1, or on from where it was left. The first press also scrolls to the place of the music.
  function whole() {
    if (started()) { press(); return; }
    from = null;
    start(place());
    lead();
  }
  function lead() {
    const { n } = night.tracks[indexAt(place())];
    if (turning() && !filming() && here() !== n) jump(String(n));
  }
  document.addEventListener("click", event => {
    const hit = selector => event.target.closest?.(selector);
    let button = hit("[data-play]");
    if (button) {
      const { play, at, go: on } = button.dataset;
      if (button.getAttribute("aria-pressed") === "true") { stop(); return; }
      if (play === "friend" || play === "second") {
        const late = at !== "";
        start(late ? Number(at) : theirs(), { friend: !late });
        from = null;
        button.dataset.play = filming() ? "film" : here() ? String(here()) : "all";
        button.removeAttribute("data-at");
        button.dataset.set = "";
        for (const box of all(".door")) if (!box.closest("#start")) box.hidden = true;
        show();
        return;
      }
      with_ = null;
      if (play === "all" || play === "film") { if (started()) press(); else { from = null; start(play === "film" ? moment : 0); lead(); } return; }
      const n = Number(play);
      if (started() && night.tracks[indexAt(place())].n === n) press();
      else start(play === "now" ? Number(at) : night.tracks[n - 1].at);
      if (on) from = null;
      if (on || play === "now") jump(String(night.tracks[indexAt(place())].n));
      return;
    }
    if (hit(".nb-play, .nb-mini") && opening() && !playing()) { from = null; if (started()) audio.play().catch(() => {}); else start(moment); film(true); return; }
    if (hit(".nb-play")) { if (calm && here() && !started()) { from = null; start(night.tracks[here() - 1].at); } else whole(); return; }
    if (hit(".nb-mini")) { if (started()) press(); else { from = null; start(night.tracks[here() - 1].at); } return; }
    button = hit(".love");
    if (button) { love(button); return; }
    button = hit(".share");
    if (calm && button && kind() === "about") { send(document.title, $('meta[name="description"]')?.content || "", link(location.pathname), button); return; } // the section one is reading
    if (calm && button) {
      const place_ = Number(button.dataset.n ?? here());
      const key = place_ ? String(place_) : ["explore", "list"].includes(kind()) ? kind() : "stay-close"; // what one sees is what one shares
      $(".all[open]")?.close();
      const [title, text] = night.stops[key] || night.stops["stay-close"];
      send(title, text, link(address(key)), button);
      return;
    }
    if (button && "from" in button.dataset) { share("second", button); return; }
    if (button) { asked = button; $(".all[open]")?.close(); shareBox(); return; }
    button = hit("[data-share]");
    if (button) { share(button.dataset.share, asked); return; }
    if (hit(".to-big")) { globe(0); return; }
    if (hit(".gl-close")) { $(".gl-big").close(); return; }
    if (hit(".sb-close")) { $(".share-box").close(); return; }
    if (hit("[data-ticket-here]")) { event.preventDefault(); $(".share-box").close(); if (here() && here() < 14) jump(kind(), { part: `ticket-${here()}` }); else jump("stay-close"); return; }
    if (hit(".turn")) { store.set(TURN, !turning()); turnShow(); return; }
    if (hit("[data-full]")) { full(); return; }
    if (hit(".show-all")) { everything(!whole_); return; }
    if (hit(".forget")) { store.drop(); kept = null; hearts(); show(); turnShow(); status(say("forgotten"), 5000); return; }
    if (hit(".all-top button")) { $(".all").close(); return; }
    for (const tongue of all(".nb-lang[open]")) if (!tongue.contains(event.target)) tongue.open = false;
    button = hit("[data-clip]");
    if (button) { clip(button); return; }
    button = hit("[data-tune]"); // the sound sign of a Short on the page: the night's music on and off
    if (button) { hear(Number(button.dataset.tune)); return; }
    if (hit(".st-leave")) { film(false); return; }
    if (hit(".night-link button")) { $(".night-link").close(); return; }
    if (hit(".fold")) {
      const details = hit("details");
      details.open = false;
      moving = performance.now() + 500;
      $("summary", details).scrollIntoView({ block: "center", behavior: "instant" });
      $("summary", details).focus({ preventScroll: true });
    }
  });

  document.addEventListener("input", event => {
    const own = event.target.matches(".ln input");
    if (!own && !event.target.matches(".st-line input")) return;
    dragging = true;
    const value = Number(event.target.value);
    event.target.style.setProperty("--p", `${(value / Number(event.target.max)) * 100}%`);
    if (own) $(".ln-t", event.target.parentNode).textContent = say("of_track", { a: clock(value), b: clock(Number(event.target.max)) });
    else { const track = night.tracks[indexAt(value)]; $(".st-say").textContent = `${track.n}. ${track.title}, ${track.place}, ${clock(value - track.at)}`; }
  });
  document.addEventListener("change", event => {
    const own = event.target.matches(".ln input");
    if (!own && !event.target.matches(".st-line input")) return;
    dragging = false;
    from = null;
    const at = Number(event.target.value) + (own ? night.tracks[Number(event.target.closest(".stop").dataset.n) - 1].at : 0);
    if (playing()) go(at); else start(at);
  });
  // An iPhone moves such a line only when the finger meets its knob. Here the whole line takes the thumb: where it is put, there the music is.
  let grab = null;
  const under = event => {
    const range = $("input", grab);
    const box = range.getBoundingClientRect();
    range.value = String(Math.max(0, Math.min(1, (event.clientX - box.left) / box.width)) * Number(range.max));
    return range;
  };
  document.addEventListener("pointerdown", event => {
    const field = event.pointerType !== "mouse" && event.target.closest?.(".ln, .st-line");
    if (!field) return;
    grab = field;
    field.setPointerCapture(event.pointerId);
    under(event).dispatchEvent(new Event("input", { bubbles: true }));
  });
  document.addEventListener("pointermove", event => { if (grab) under(event).dispatchEvent(new Event("input", { bubbles: true })); });
  document.addEventListener("pointerup", event => {
    if (!grab) return;
    const range = under(event);
    grab = null;
    range.dispatchEvent(new Event("change", { bubbles: true }));
  });
  document.addEventListener("pointercancel", () => { if (grab) { grab = null; dragging = false; line(); } });
  // Arrows turn the tracks, space plays and pauses. Not while somebody writes, drags a line or stands on a button that wants the key itself.
  document.addEventListener("keydown", event => {
    // Where the browser leaves Escape to the page (below), it closes what is open, and with nothing open it leaves the full screen.
    if (event.key === "Escape" && full.on() && !event.defaultPrevented && !$("dialog[open], .nb-lang[open]") && !(calm && filming() && $(".stage.reads, .stage.ctl"))) { event.preventDefault(); full(); return; }
    if (calm && filming()) return; // watch.js has the keys
    if (event.key === "Escape" && filming() && !document.fullscreenElement) { film(false); return; }
    if (event.key === "Escape") for (const tongue of all(".nb-lang[open]")) { tongue.open = false; $("summary", tongue).focus(); }
    if (event.metaKey || event.ctrlKey || event.altKey || event.shiftKey || event.defaultPrevented) return;
    if (event.target.closest?.("input, textarea, video, .globe") || $("dialog[open]")) return;
    if (calm && event.key.toLowerCase() === "f" && full.can) { event.preventDefault(); full(); return; }
    const way = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
    if (way) {
      if (filming()) { step(way); return; }
      const link = $(way < 0 ? ".nb-prev:not([data-off])" : ".nb-next:not([data-off])");
      if (link) { event.preventDefault(); link.click(); }
    } else if (event.key === " " && !event.target.closest?.("a, button, summary")) {
      event.preventDefault();
      const big = here() > 0 && !started() ? $(".play [data-play]", stop_) : null;
      if (big) big.click(); else whole();
    }
  });

  // ----- one long page: where I am, and the ways about it -----

  // A height in pixels is wrong as soon as a letter arrives above it. What is remembered is the part, and how far into it.
  // Rounded up: a part begins between two pixels, and half a pixel of the one before would stand over it as a line.
  const topOf = node => Math.ceil(node.getBoundingClientRect().top + scrollY - .02);
  const spot_ = () => (stop_ ? [kind(), Math.round(scrollY - topOf(stop_))] : null);
  const heightOf = at => { const part = at && section(at[0]); return part ? Math.max(0, Math.round(topOf(part) + at[1])) : null; };
  // A page is called by its key: "stay-close", 8, "play/8", "2027". Its address comes from the table (night/addresses.json), and an address says which page it is.
  const address = (key, base = night.base) => {
    const [page, n] = String(key).split("/");
    return `${base}${night.folder}${night.pages[page] ?? `${page}/`}${n ? `${n}/` : ""}`;
  };
  const keyOf = path => {
    const own = night.base + night.folder;
    if (!path.startsWith(own)) return "";
    const [page, n] = path.slice(own.length).replace(/\/$/, "").split("/");
    const key = Object.keys(night.pages).find(each => night.pages[each] === (page && `${page}/`)) || page;
    return n ? `${key}/${n}` : key;
  };
  const kept_ = new Map(); // what stood behind the # of a place: the half of its ticket
  let moving = 0; // until when a scroll is ours
  let ready = false;
  let hold = null;
  // Until a hand is on the page, it stands where its address says, whatever happens above it: letters and pictures that come late, a window that gets another width, a tab
  // that was loaded behind another one. What lies under the same pixel afterwards may be another night (25 December 2026: 8 became 14). {home, put, turned, y, high, wide}
  let landed = null;

  // The part under the upper third of the screen is the one somebody is at.
  function look() {
    if (landed) return landed.home;
    const line_at = innerHeight * .38;
    // Somebody's half of a ticket lies above its place and belongs to it.
    const given = $("main > .pair.given");
    if (given) { const box = given.getBoundingClientRect(); if (box.top <= line_at && box.bottom > line_at) return given.nextElementSibling; }
    let best = null;
    for (const part of all("main > [data-stop]")) if (part.getBoundingClientRect().top <= line_at) best = part;
    const words_ = calm && best?.classList.contains("t00") && scrollY > 40 ? section("explore") : null;
    if (words_ && words_.getBoundingClientRect().top <= line_at) return words_;
    return best || $("main > [data-stop]");
  }
  function settle() {
    if (!ready || filming()) return;
    const next = look();
    if (next === stop_) return;
    stop_ = next;
    const n = here();
    const key = kind();
    document.body.dataset.n = String(n);
    write();
    if (key !== "about" || !owns(new URL(location.href))?.part) document.title = night.stops[key]?.[0] || document.title; // a section of the making-of has a title of its own
    if (n > 0 && !calm && !seen().includes(n)) { store.set(SEEN, [...seen(), n]); dispatchEvent(new Event("night:hearts")); }
    here_();
    show();
    dispatchEvent(new CustomEvent("night:place", { detail: { n, stop: key } }));
  }
  // The address follows the reader, so that a copied link points to where he is. Not while a jump of our own is still on its way.
  let later = 0;
  function write() {
    clearTimeout(later);
    const rest_ = moving - performance.now();
    if (rest_ > 0) { later = setTimeout(write, rest_ + 40); return; }
    const n = here();
    const key = kind();
    const now_ = owns(new URL(location.href));
    if (filming() || (now_?.key === key && !location.search && !(key === "list" && location.hash))) return; // /#list, as it was posted once, becomes /nights/
    history.replaceState({ ...history.state, at: spot_() }, "", address(key) + (kept_.get(n) || ""));
  }
  let frame = 0;
  // The bar at the window's side or a reading aid has moved the page, and nothing above it has changed: that is a hand, too. Right after a change of width it is the browser.
  addEventListener("scroll", () => {
    if (!landed || filming() || Math.abs(scrollY - landed.y) <= 4 || innerWidth !== landed.wide || $("main").offsetHeight !== landed.high) return;
    if (performance.now() - landed.turned < 900) landed.put(); else landed = null;
  });
  addEventListener("scroll", () => { if (!frame) frame = requestAnimationFrame(() => { frame = 0; settle(); shrink(); }); }, { passive: true });
  // A phone that is turned has other lines and other heights: what stood under the eye stands there again.
  let eye = null;
  let rested = 0;
  let wide_ = innerWidth;
  const see = (tries = 6) => {
    if (!ready || filming()) return;
    const at = innerHeight * .38;
    const node = document.elementFromPoint(innerWidth / 2, at)?.closest("main p, main h2, main h3, main li, main .film, main .ticket, main .in.top, main section");
    if (node) { const box = node.getBoundingClientRect(); eye = [node, box.height ? (at - box.top) / box.height : 0]; }
    else if (tries) rested = setTimeout(() => see(tries - 1), 200); // the pages are still changing over
  };
  addEventListener("scroll", () => { clearTimeout(rested); rested = setTimeout(see, 150); }, { passive: true });
  addEventListener("resize", () => {
    if (innerWidth === wide_) return;
    wide_ = innerWidth;
    if (landed && !filming()) { landed.turned = performance.now(); landed.put(); return; }
    if (!eye?.[0].isConnected || filming()) return;
    const [node, share_] = eye;
    moving = performance.now() + 700;
    scrollTo({ top: topOf(node) + share_ * node.offsetHeight - innerHeight * .38, behavior: "instant" });
  });
  // On a phone the bar is a thin line while one scrolls on; a little back, or a touch, and it is there again.
  const narrow = matchMedia("(max-width: 860px), (max-width: 960px) and (max-height: 520px)");
  let was_y = 0;
  let sum = 0;
  function shrink() {
    const y = scrollY;
    const d = y - was_y;
    was_y = y;
    if (calm || !narrow.matches || performance.now() < moving) { sum = 0; small(false); return; }
    sum = Math.sign(d) === Math.sign(sum) ? sum + d : d;
    if (sum > 60) small(true);
    else if (sum < -30 || y < 40) small(false);
  }
  const small = on => document.documentElement.classList.toggle("bar-small", on);
  document.addEventListener("click", event => { if (!event.target.closest?.("a, button, input, summary, canvas")) small(false); });
  addEventListener("focusin", event => { if (event.target.closest?.(".night-bar") && !event.target.closest(".nb-mini")) small(false); });

  // To a part of the page: near ones glide, far ones are simply there. The way back is the browser's own.
  function jump(key, { part = "", quiet = false, sudden = false } = {}) {
    landed = null;
    if (filming()) film(false, { stay: true });
    const goal = (part && document.getElementById(part)) || section(key);
    if (!goal) return false;
    // To the list with the globe: it stands at the place one was reading, or at the one that plays; both are marked.
    if (calm && key === "list" && !part && !quiet) {
      const n = here() || (playing() ? night.tracks[indexAt(place())].n : 0);
      const world = $(".globe", goal);
      if (n && world) { world.dataset.marked = n; world.nightGlobe?.show?.(n); }
      if (kind() === "list") quiet = true; // already there: only to its top
    }
    unfold(goal);
    const lift = part && !goal.matches("section") ? 52 : 0; // a section with a ground of its own begins at the edge
    const top = Math.max(0, Math.round(topOf(goal) - lift));
    const at = [key, Math.round(top - topOf(section(key)))];
    const url = address(key) + (part ? (key === "about" && night.parts?.[part] ? `${part}/` : `#${part}`) : kept_.get(Number(key)) || "");
    // A tap in the menu: its own entry becomes the way there, so one step back leads to where one was.
    if (history.state?.over) history.replaceState({ ...history.state, over: undefined, at }, "", url);
    else if (!quiet) { history.replaceState({ ...history.state, at: spot_() }, ""); history.pushState({ ...history.state, at }, "", url); }
    else history.replaceState({ ...history.state, at }, "", url);
    const far = Math.abs(top - scrollY) > innerHeight * 1.7;
    moving = performance.now() + (far ? 300 : 900);
    const scroll = () => scrollTo({ top, behavior: far || sudden || still.matches ? "instant" : "smooth" });
    if (far && !sudden && document.startViewTransition && !still.matches) {
      const change = document.startViewTransition(() => { scroll(); settle(); });
      // The next jump may cut this one short; that is no fault.
      for (const part_ of [change.ready, change.finished, change.updateCallbackDone]) part_?.catch(() => {});
    } else { scroll(); settle(); }
    // What lies above wakes after the jump and may change its height. For a moment the goal is held, until a hand is on the page.
    hold?.disconnect();
    if (far) {
      const until = performance.now() + 1600;
      const keep_ = () => { if (performance.now() < until && !filming()) { moving = Math.max(moving, performance.now() + 300); scrollTo({ top: Math.max(0, topOf(goal) - lift), behavior: "instant" }); } };
      hold = new ResizeObserver(keep_);
      const mine = hold;
      for (const type of ["wheel", "touchstart", "keydown"]) addEventListener(type, () => mine.disconnect(), { once: true, passive: true });
      setTimeout(() => mine.disconnect(), 1700);
      hold.observe($("main"));
    }
    if (!quiet) {
      const head = part ? goal : $("h1, h2", goal);
      if (head) { head.tabIndex = head.tabIndex < 0 ? -1 : head.tabIndex; head.focus({ preventScroll: true }); }
    }
    return true;
  }
  // Whatever lies behind a closed line opens when an address or a press leads into it.
  function unfold(node) { node.closest("li.more")?.classList.add("shown"); for (let fold = node.closest("details"); fold; fold = fold.parentElement.closest("details")) fold.open = true; }
  // For whoever wants to scroll through all of it.
  let whole_ = false;
  function everything(on) {
    whole_ = on;
    if (ready) landed = null;
    document.documentElement.classList.toggle("all-open", on);
    const at = spot_();
    for (const fold of all("main details.drawer, main details.whole, main .drawer details.q")) fold.open = on;
    for (const button of all(".show-all")) { button.setAttribute("aria-pressed", String(on)); $("b", button).textContent = say(on ? "on" : "off"); }
    const top = heightOf(at);
    if (ready && top !== null) { moving = performance.now() + 700; scrollTo({ top, behavior: "instant" }); }
  }
  let closing = 0;
  document.addEventListener("close", () => { closing = performance.now() + 400; }, true);
  // Which part an address means, when it is on this page.
  function owns(url) {
    if (url.origin !== location.origin) return null;
    const key = keyOf(url.pathname);
    // The film, from one track on: /movie/8/. It borrows its pictures from the page.
    const film_ = /^play(?:\/([1-9]|1[0-4]))?$/.exec(key);
    if (film_) return section("1") ? { key: "play", track: Number(film_[1] || url.searchParams.get("track")) || 0 } : null;
    // The front page of the band is not a part of the night.
    // A section of the making-of: /making-of/diagram/
    const [, room] = /^about\/([a-z-]+)$/.exec(key) || [];
    if (room) return section("about") ? { key: "about", part: document.getElementById(room) ? room : "" } : null;
    if (!key || !section(key)) return null;
    let part = url.hash.slice(1);
    // /8/#essay is /8/#essay-8
    if (part && !document.getElementById(part) && document.getElementById(`${part}-${key}`)) part = `${part}-${key}`;
    if (part === "list" || part === "lineup") return { key: "list", part: "" };
    return { key, part: document.getElementById(part) ? part : "" };
  }
  document.addEventListener("click", event => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const a = event.target.closest?.("a[href]");
    if (!a || a.target || a.closest(".nb-lang, .m-lang")) return;
    const raw = a.getAttribute("href");
    const goal = raw.startsWith("#") ? { key: a.closest("[data-stop]")?.dataset.stop || kind(), part: raw.slice(1) } : owns(new URL(a.href));
    if (!goal) {
      // To a page beside this one: the way back leads to the line somebody was at.
      if (ready && new URL(a.href).origin === location.origin) history.replaceState({ ...history.state, at: spot_() }, "");
      return;
    }
    event.preventDefault();
    const city = calm && a.closest(".ls li[data-n], .gl-big li[data-n]");
    const world = city && $(".globe", city.closest(".ls, .gl-big"))?.nightGlobe;
    if (world?.pick && world.seen() && !world.tease() && !filming()) { world.pick(Number(city.dataset.n)); return; }
    const row = a.closest(".all li[data-n]");
    $("dialog.all[open], dialog.gl-big[open]")?.close();
    // Somebody listens and picks a track from the list: he wants to hear it. Everywhere else the music goes on.
    if (row && playing()) { with_ = null; byHand = -1e9; go(night.tracks[Number(row.dataset.n) - 1].at); }
    if (calm && filming() && a.closest(".gl-big")) { land(goal.key); return; }
    if (goal.key === "play") {
      film(true, { track: goal.track });
      // Over to the movie: at the second the music is at; where nothing plays, the press is the start.
      if (a.closest(".two, .ways") && !playing()) { from = null; if (started()) audio.play().catch(() => {}); else start(moment); }
      return;
    }
    // The two ways of the start both begin with the music, or go on where it was. The nights begin right below: the page only moves down a little, to its first words.
    if (a.closest(".ways") || (a.closest(".two") && opening())) {
      from = null;
      if (!started()) start(place()); else if (!playing()) audio.play().catch(() => {});
      store.set(WAY, "page");
      byHand = performance.now();
      if (section("explore")) {
        jump("explore");
        // A browser that does not glide (or was stopped by the bar's change of height) goes there at once.
        const from_ = scrollY;
        setTimeout(() => { if (Math.abs(scrollY - from_) < 8) scrollTo({ top: topOf(section("explore")), behavior: "instant" }); }, 350);
      } else jump(goal.key);
      return;
    }
    jump(goal.key, { part: goal.part });
  }, true);
  addEventListener("popstate", event => {
    landed = null;
    hold?.disconnect();
    const top_ = $("dialog[open]");
    if (top_) { top_.close(); return; }
    if (performance.now() < closing) return; // only the entry of a closed dialog went
    const goal = owns(new URL(location.href));
    if (!goal) return;
    if (goal.key === "play") { film(true, { push: false, track: goal.track }); return; }
    if (filming()) film(false, { stay: true });
    const top = heightOf(event.state?.at);
    if (top !== null) { moving = performance.now() + 300; scrollTo({ top, behavior: "instant" }); settle(); }
    else jump(goal.key, { part: goal.part, quiet: true });
    // Back from a place somebody chose on the globe: the globe, and the city still marked.
    if (calm && event.state?.globe) { const n = event.state.globe; history.replaceState({ ...history.state, globe: undefined }, ""); globe(0, n); }
  });
  addEventListener("pagehide", () => { if (ready && !filming()) history.replaceState({ ...history.state, at: spot_() }, ""); });
  // For nav.js: this address is a part of the page that is already here.
  window.nightOwns = url => Boolean(owns(new URL(url, location.href)));

  // Only what is near lives: painting, film, ticket. What is far keeps its height and sleeps.
  let near_ = null;
  function nearness() {
    near_?.disconnect();
    near_ = new IntersectionObserver(entries => {
      for (const { target, isIntersecting } of entries) {
        target.classList.toggle("near", isIntersecting);
        if (isIntersecting) wake(target); else sleep(target);
      }
    }, { rootMargin: "110% 0px" });
    for (const part of all("main > section")) near_.observe(part);
  }
  function wake(part) {
    for (const video of all("[data-loop]", part)) if (!video.poster) video.poster = video.dataset[`poster${large.matches ? "Wide" : "Tall"}`];
    const n = Number(part.dataset.n);
    if (n > 0 && !filming()) move(n);
    window.nightTicket?.(part);
  }
  function sleep(part) {
    for (const video of all("[data-loop]", part)) if (video.src) { video.pause(); video.removeAttribute("src"); video.load(); }
    rest($(".wall", part));
    // Johannesburg's paint runs beside the text, on a canvas of its own.
    for (const canvas of all(":scope > canvas", part)) canvas.remove();
  }
  // The painting stands still again: its canvas goes, and with a copy of the picture everything that watched the old one.
  function rest(wall) {
    if (!wall || !$("canvas", wall)) return;
    for (const canvas of all("canvas", wall)) { try { canvas.getContext("webgl")?.getExtension("WEBGL_lose_context")?.loseContext(); } catch { /* it was a flat one */ } canvas.remove(); }
    wall.replaceWith(wall.cloneNode(true));
  }

  let was_here = false;
  const arrive = () => {
    night = read() || night;
    if (!$("main > [data-stop]")) { stop_ = null; ready = false; here_(); show(); return; }
    const { start: opened } = document.body.dataset;
    const back = window.nightBack; // the language was changed: the same place, the same height in it
    window.nightBack = null;
    ready = false;
    history.scrollRestoration = "manual";
    stop_ = section(owns(new URL(location.href))?.key) || section(opened) || section("stay-close");
    from = door();
    if (half?.side === "mine") kept_.set(half.n, location.hash);
    dragging = false;
    for (const node of all(".fold, .ln, .love, .share, .send, .to-big, .forget, .first")) node.hidden = false;
    // Whoever has scrolled while the scripts were still on their way keeps his line. Not after a reload: there the browser itself has scrolled, by the height of the whole page.
    const early = !was_here && !back && document.body.dataset.only && performance.getEntriesByType("navigation")[0]?.type === "navigate" ? scrollY : 0;
    // The part of this address has been alone on the screen until now. The rest unfolds above and below it, in the same moment as the page is set to it.
    document.documentElement.classList.add("scrolls");
    document.body.removeAttribute("data-only");
    const goal = owns(new URL(location.href));
    const kept_at = history.state?.at;
    // The line somebody was at counts only in the part the address names.
    const at = back ? [kind(), back.dy] : location.hash.startsWith("#for") ? null : kept_at && section(kept_at[0]) === stop_ ? kept_at : early && !goal?.part ? [kind(), early] : null;
    const part = goal?.part ? document.getElementById(goal.part) : null;
    if (part) unfold(part);
    if (new URLSearchParams(location.search).has("open")) everything(true);
    const home = stop_;
    const place_ = () => {
      const given = $("main > .pair.given");
      moving = Math.max(moving, performance.now() + 700); // landing is not reading on: the bar stays
      scrollTo({ top: given ? topOf(given) : heightOf(at) ?? topOf(part || home) - (part && !part.matches("section") ? 52 : 0), behavior: "instant" });
      if (landed) Object.assign(landed, { y: scrollY, high: $("main").offsetHeight, wide: innerWidth });
    };
    landed = { home, put: place_, turned: -Infinity };
    place_();
    // Letters, numbers and pictures above may still come and push: until somebody touches the page it stays where the address says.
    hold?.disconnect();
    const mine = landed;
    for (const type of ["wheel", "touchstart", "pointerdown", "keydown"]) addEventListener(type, () => { if (landed === mine) landed = null; }, { once: true, passive: true });
    hold = new ResizeObserver(() => { if (landed === mine && !filming()) place_(); });
    hold.observe($("main"));
    ready = true;
    if (opened !== "play") { stop_ = null; settle(); }
    turnShow();
    if (calm) fullShow();
    hearts();
    loops();
    parts();
    clocks();
    globes();
    nearness();
    counter();
    count();
    document.fonts?.ready.then(count);
    if (opened === "play") film(true, { push: false });
    // Whoever comes back to the start gets the way he used last: the movie goes on where he left it.
    else if (calm && !back && opened === "stay-close" && kept !== null && !was_here && store.get(WAY) === "film" && !location.search && !location.hash && performance.getEntriesByType("navigation")[0]?.type === "navigate") film(true, { push: false });
    was_here = true;
    welcome();
    show();
  };
  document.addEventListener("click", event => {
    const link = event.target.closest?.(".nb-lang div a, .m-lang a");
    if (link && stop_) window.nightBack = { dy: spot_()[1] };
  }, true);
  // The bouncer's clicker, the art director's script: once for the whole page.
  function counter() {
    if (!$(".ct")) return;
    const script = document.createElement("script");
    script.src = asset(`/${night.land}`);
    script.onload = () => script.remove();
    document.head.append(script);
  }

  // A silent film, a loop of 32 or 64 bars at 129 beats a minute. It runs only while it is seen, stands with reduced motion, and one press stops it. When the
  // music of its track plays, it keeps step with it, at every tempo: small differences are run in, large ones jumped.
  const LOOP = (64 * 4 * 60) / 129;
  function step_(film_) {
    const { video, n } = film_;
    const track = night.tracks[n - 1];
    if (track && "whole" in video.dataset) { along_(film_, track); return; }
    // In the movie a short loop stands with the music, too, and goes on with it.
    if ("stage" in video.dataset && started() && !still.matches && !("held" in video.dataset)) {
      film_.stands = !playing();
      if (film_.stands) { if (!video.paused) video.pause(); return; }
      if (video.paused) video.play().catch(() => {});
    }
    if (!track || !playing() || night.tracks[indexAt(place())] !== track || video.paused || video.seeking || video.readyState < 2) { if (video.playbackRate !== 1) video.playbackRate = 1; return; }
    const speed = track.bpm / 129;
    // 64 bars, or a short one of a few bars that goes round by itself
    const long = video.duration && video.duration < LOOP + 1.5 ? Math.max(1, Math.round((video.duration * 129) / 240)) * (240 / 129) : LOOP;
    // the loop out of a film that is as long as its song begins at a second of its own
    const beats = track.long ? place() - track.at - track.from : (place() - track.at - track.first) * speed - (track.film * 4 * 60) / 129;
    const want_ = ((beats % long) + long) % long;
    let off = want_ - video.currentTime;
    if (off > long / 2) off -= long;
    if (off < -long / 2) off += long;
    if (Math.abs(off) > .35) { video.currentTime = want_; video.playbackRate = speed; } else video.playbackRate = speed * (1 + Math.max(-.08, Math.min(.08, off * .5)));
  }
  // In the movie a film may be as long as its song (track.long): its second is the second of the track. A small difference is run in, after a jump it jumps too,
  // and as far ahead as the last jump took. When the music stands it stands; where nobody has started any it runs by itself and begins again.
  function along_(film_, track) {
    const { video } = film_;
    film_.stands = false;
    if (still.matches || "held" in video.dataset || !video.getAttribute("src") || video.readyState < 1) return;
    if (!started()) { video.loop = true; video.playbackRate = 1; return; }
    if (night.tracks[indexAt(place())] !== track) return; // the one before, on its way out
    video.loop = false;
    const end = video.duration - .1;
    const want_ = Math.min(Math.max(0, place() - track.at), end);
    const off = want_ - video.currentTime;
    const waits = audio.readyState < 3 && film_.heard === place(); // the line is slow: the music has no sound at this moment
    film_.heard = place();
    if (!playing() || waits || want_ >= end) {
      film_.stands = true;
      film_.jumped = false;
      video.pause();
      if (Math.abs(off) > .05 && !video.seeking) video.currentTime = want_;
      return;
    }
    if (video.paused) video.play().catch(() => {});
    if (video.seeking || video.readyState < 3) return;
    if (film_.jumped) { film_.jumped = false; if (Math.abs(off) < 3) film_.ahead = Math.min(2.5, Math.max(0, (film_.ahead ?? .1) + off)); }
    // A little ahead, as after a jump, when the sound takes a moment longer: it waits for the music.
    if (off < -.12 && off > -.6) { film_.stands = true; video.pause(); setTimeout(() => { if (video.isConnected) step_(film_); }, -off * 1000); return; }
    if (Math.abs(off) > .35) { film_.jumped = true; video.playbackRate = 1; video.currentTime = Math.min(end, want_ + (film_.ahead ?? .1)); } else video.playbackRate = Math.abs(off) < .03 ? 1 : 1 + Math.max(-.08, Math.min(.08, off * .5));
  }
  // Somebody jumps, stops or goes on: at once, not at the next look.
  for (const type of ["playing", "pause", "seeking", "seeked"]) audio.addEventListener(type, () => { for (const film_ of films) if (film_.video.isConnected && ("whole" in film_.video.dataset || "stage" in film_.video.dataset)) step_(film_); });
  const large = matchMedia("(min-aspect-ratio: 1/1)");
  let films = [];
  // In the scroll 32 bars, sharp enough for a phone's screen: HEVC for whoever knows it, at half the weight, H.264 for the others.
  const hevc = Boolean(document.createElement("video").canPlayType('video/mp4; codecs="hvc1.1.6.L93.B0"'));
  function reel(video) {
    const which = large.matches ? "wide" : "tall";
    // 1080 lines from 1600 pixels on: a phone held sideways has them, too, and must not look softer than upright
    const size = innerWidth * Math.min(2, devicePixelRatio) > 1600 && which === "wide" ? ["wideL", "wide"] : [which];
    const of = name => video.dataset["whole" in video.dataset ? `long${name[0].toUpperCase()}${name.slice(1)}` : name]; // the whole film, or the loop of the page
    for (const each of size) if (hevc ? of(`${each}H`) : of(`${each}S`) && of(`${which}H`)) return of(`${each}${hevc ? "H" : "S"}`);
    return (innerWidth <= 700 && of(`${which}S`)) || of(which) || of(`${which}S`);
  }
  // A phone that is turned gets the other film, at the same second; films that are not seen wait for their turn.
  large.addEventListener("change", () => {
    for (const { video, on } of films) {
      if (!video.isConnected || !video.dataset.wide) continue;
      const at = video.currentTime;
      const next = reel(video);
      video.poster = video.dataset[`poster${large.matches ? "Wide" : "Tall"}`] || video.poster;
      if (!video.getAttribute("src") || video.getAttribute("src") === next) continue;
      if (!(on?.() ?? true)) { video.removeAttribute("src"); video.load(); continue; }
      video.addEventListener("loadedmetadata", () => { video.currentTime = video.duration ? at % video.duration : 0; }, { once: true });
      video.src = next;
      video.play().catch(() => {});
    }
  });
  function loops() {
    for (const film_ of films) film_.watch.disconnect();
    films = [];
    for (const video of all("[data-loop]")) {
      const button = video.closest("button");
      // Whoever saves data, or sits on a slow line, sees the picture and starts the film himself.
      let stopped = still.matches || light();
      let seen_ = false;
      const run = seen => {
        seen_ = seen;
        if (!seen || stopped) { video.pause(); return; }
        if (!video.src) video.src = reel(video);
        video.play().catch(() => {});
      };
      const watch_ = new IntersectionObserver(entries => run(entries[entries.length - 1].isIntersecting), { rootMargin: "20% 0px" });
      watch_.observe(video);
      films.push({ video, n: Number(video.dataset.loop), watch: watch_, on: () => seen_ && !stopped && !filming(), run: () => run(seen_) });
      button.setAttribute("aria-pressed", String(stopped));
      button.addEventListener("click", () => { stopped = !stopped; button.setAttribute("aria-pressed", String(stopped)); run(true); });
    }
  }
  setInterval(() => {
    if (document.hidden) return;
    for (const film_ of films) if (film_.video.isConnected) { step_(film_); again(film_); }
  }, 250);
  // A film that should run and stands is asked again, and then fetched again: a slow line, a sleepy phone.
  function again(film_) {
    const { video } = film_;
    const wants = !("held" in video.dataset) && !film_.stands && (film_.on?.() ?? !still.matches); // held: a photograph of it lies on the screen (photo.js)
    if (!wants || !video.src || video.seeking) { film_.at = -1; film_.since = performance.now(); return; }
    if (video.currentTime !== film_.at) { film_.at = video.currentTime; film_.since = performance.now(); film_.tries = 0; return; }
    const waited = performance.now() - film_.since;
    if (waited < 2500 + (film_.tries || 0) * 2500 || (film_.tries || 0) > 6) return;
    film_.since = performance.now();
    film_.tries = (film_.tries || 0) + 1;
    if (film_.tries > 1 && video.readyState < 3) { const { src } = video; video.src = src; video.load(); }
    video.play().catch(() => {});
  }

  // After a tunnel the music goes on by itself; pictures that failed in it are asked for once more.
  addEventListener("online", () => {
    for (const picture of document.images) if (picture.complete && !picture.naturalWidth && picture.getAttribute("src")) { const src = picture.getAttribute("src"); picture.src = ""; picture.src = src; }
    // The signs for play, pause and heart stand in the style sheets. A browser remembers that a picture failed under its address, so they get a new one.
    const again = Date.now();
    const anew = rules => {
      for (const rule of rules) {
        if (rule.cssRules?.length) anew(rule.cssRules);
        if (rule.style) for (const name of ["-webkit-mask-image", "mask-image", "background-image"]) {
          const value = rule.style.getPropertyValue(name);
          if (/url\(.*\.webp/.test(value)) rule.style.setProperty(name, value.replace(/\.webp(\?[^")]*)?/g, `.webp?again=${again}`).replace(/url\((["']?)(?!["']|\/|https?:|data:)/g, "url($1/"), rule.style.getPropertyPriority(name));
        }
      }
    };
    for (const sheet of document.styleSheets) try { anew(sheet.cssRules); } catch { /* a sheet of somebody else */ }
  });

  // ----- the whole set as a film -----

  let name_ = 0;
  let hide = 0;
  // Over the page, at /play/. The page below rests meanwhile.
  function film(on, { push = true, track = 0, stay = false } = {}) {
    const box = $(".stage");
    if (!box || on === !box.hidden) return;
    if (calm) store.set(WAY, on ? "film" : "page");
    if (on) {
      const asked_ = new URLSearchParams(location.search);
      const chosen = track || (push ? 0 : Math.min(14, Math.max(0, Math.floor(Number(asked_.get("track") || document.body.dataset.track) || 0))));
      const n = chosen || (from === "second" ? night.tracks[indexAt(moment)].n : started() || calm ? night.tracks[indexAt(place())].n : 1);
      if (from !== "second") moment = calm && !chosen ? place() : night.tracks[n - 1].at;
      if (calm) document.title = night.stops[`play/${n}`]?.[0] || document.title; // before the address: Google reads both at once
      if (push) {
        const to = calm ? address(`play/${n}`) : `${address("play")}${chosen ? `?track=${chosen}` : ""}`;
        // From the menu its own entry becomes the film, as in jump: closing the menu would otherwise go back out of the film.
        if (history.state?.over) history.replaceState({ ...history.state, over: undefined }, "", to);
        else { history.replaceState({ ...history.state, at: spot_() }, ""); history.pushState({ ...history.state }, "", to); }
      }
      box.hidden = false;
      document.documentElement.classList.add("films");
      for (const wall of all("main .wall")) rest(wall);
      for (const video of all("main [data-loop]")) if (calm) free(video); else video.pause();
      if ($(".st-full")) $(".st-full").hidden = !full.can;
      $(".st-first [data-play]").dataset.set = "";
      if (chosen && started() && night.tracks[indexAt(place())].n !== chosen) go(moment);
      plain_ = started() && place() - night.tracks[n - 1].at > 1.5 ? n : 0;
      scene(n);
      welcome();
      controls(true);
      show();
      return;
    }
    const n = Number($(".st-pic").dataset.n) || 1;
    if (!calm && document.fullscreenElement) document.exitFullscreen(); // one full screen for the movie and the pages
    box.hidden = true;
    for (const video of all("video", $(".st-pic"))) if (calm) free(video);
    $(".st-pic").replaceChildren();
    delete $(".st-pic").dataset.n;
    document.documentElement.classList.remove("films");
    if (from === "second") from = null;
    if (calm) { stop_ = null; dispatchEvent(new Event("night:film")); setTimeout(() => { for (const { run } of films) run?.(); }, 60); }
    nearness();
    // The film ends where the music is.
    if (!stay) jump(String(n), { quiet: true });
    show();
  }
  // The screen stays on while the film of the night runs.
  let lock = null;
  async function awake() {
    const want_ = filming() && playing() && !document.hidden;
    try {
      if (want_ && !lock) { lock = await navigator.wakeLock?.request("screen"); lock?.addEventListener("release", () => { lock = null; }); }
      else if (!want_ && lock) { const old = lock; lock = null; await old.release(); }
    } catch { /* low battery, or a browser that does not know it */ }
  }
  // The calm film. A track opens with its painted sign, full window, for its first eight bars by the music's own clock; then the film comes up under it on the
  // beat. The next one is fetched before its time, so that nothing black stands between them.
  const signEnd = track => track.at + (8 * 4 * 60) / track.bpm;
  let plain_ = 0; // whoever comes over in the middle of a track goes straight into the film
  const signed_ = n => { if (plain_ === n) return false; const track = night.tracks[n - 1]; const at = started() ? place() : moment; return at >= track.at - .3 && at < signEnd(track) - .03; };
  let kick = 0; // the change that is due within the next second
  function make(n) {
    const place_ = section(String(n));
    const next = document.createElement("div");
    next.className = "st-scene";
    next.dataset.n = String(n);
    const loop = $("[data-loop]", place_);
    const video = document.createElement("video");
    for (const word of ["muted", "playsinline", "loop"]) video.setAttribute(word, "");
    Object.assign(video, { muted: true, loop: true, playsInline: true, preload: "auto", poster: loop.dataset[large.matches ? "posterWide" : "posterTall"] });
    for (const [key, value] of Object.entries(loop.dataset)) if (key !== "loop") video.dataset[key] = value;
    video.dataset.stage = "";
    if (night.tracks[n - 1].long) {
      video.dataset.whole = "";
      const from_ = () => (started() ? place() : moment) - night.tracks[n - 1].at;
      video.addEventListener("loadedmetadata", () => { if (from_() > .3 && from_() < video.duration - 1) video.currentTime = from_(); }, { once: true });
    }
    if (!still.matches) video.src = reel(video);
    const tr = document.createElement("section");
    tr.className = `tr near t${String(n).padStart(2, "0")}`;
    const wall = $(".wall", place_).cloneNode(true);
    const name = document.createElement("div");
    name.className = "wt-name";
    const title = document.createElement("div");
    title.className = "ti";
    title.append(...[...$(".hd .ti", place_).childNodes].map(node => node.cloneNode(true)));
    const where = document.createElement("p");
    where.textContent = $(".hd .wh", place_).textContent;
    const means = document.createElement("p");
    means.append(...[...$(".cd-sign", place_).childNodes].flatMap((node, i) => (i ? [" ", node.cloneNode(true)] : [node.cloneNode(true)])));
    for (const walk = document.createTreeWalker(means, NodeFilter.SHOW_TEXT); walk.nextNode();) walk.currentNode.data = walk.currentNode.data.replace(/(^|\s)(\p{L}) /gu, "$1$2\u00a0"); // no line ends with a lonely "A"
    const topics = document.createElement("p");
    topics.className = "wt-tags";
    topics.textContent = all(".in.top .tags a", place_).map(each => each.textContent).join(" ");
    name.append(title, where, means, topics);
    for (const img of [...all("img", wall), ...all("img", name)]) img.loading = "eager";
    tr.append(wall, name);
    for (const css of ["nt", "in"]) { const none = document.createElement("div"); none.className = css; none.hidden = true; tr.append(none); } // Johannesburg's painter asks for them
    next.append(video, tr);
    return next;
  }
  // A film that is not seen any more lets go of its line: a browser has only six to one house.
  const free = video => { if (!video) return; video.pause(); video.removeAttribute("src"); video.load(); };
  function calmScene(n) {
    const box = $(".st-pic");
    if (!box) return;
    if (box.dataset.n !== String(n)) {
      const old = [...box.children].filter(each => each.dataset.n !== String(n));
      box.dataset.n = String(n);
      if (plain_ !== n) plain_ = 0;
      const next = $(`.st-scene[data-n="${n}"]`, box) || make(n);
      if (box.classList.contains("dark")) for (const each of old) each.style.visibility = "hidden"; // after the black before track 8 the film before it must not come back for a moment
      next.style.visibility = "";
      box.classList.remove("dark");
      for (const one of all("[id]", box)) one.removeAttribute("id");
      next.classList.remove("goes"); // somebody came back before it had left: it stays
      if (!next.isConnected) box.append(next);
      const video = $("video", next);
      $(".tr", next).id = `track-${n}`;
      films = films.filter(each => each.video.isConnected && each.video !== video);
      films.push({ video, n, watch: { disconnect() {} } });
      if (!still.matches) video.play().catch(() => {});
      next.classList.toggle("signed", signed_(n));
      next.classList.toggle("named", signed_(n)); // photo.js keeps quiet while the painted name stands there
      if (signed_(n)) move(n);
      requestAnimationFrame(() => next.classList.add("on"));
      for (const each of old) { each.classList.add("goes"); setTimeout(() => { if (each.classList.contains("goes")) { free($("video", each)); each.remove(); } }, still.matches ? 0 : 900); }
      stop_ = section(String(n));
      document.body.dataset.n = String(n);
      if (from !== "second") along();
      dispatchEvent(new CustomEvent("night:film", { detail: { n } }));
    }
    beat();
  }
  // What the music says about the picture: the sign on or off, the black before track 8, the next film fetched, the next change on its beat.
  function beat() {
    const box = $(".st-pic");
    const n = Number(box?.dataset.n);
    const now_ = n && $(`.st-scene[data-n="${n}"]`, box);
    if (!now_) return;
    const track = night.tracks[n - 1];
    const sign = signed_(n);
    if (sign && !now_.classList.contains("signed")) { now_.classList.add("signed", "named"); move(n); }
    if (!sign && now_.classList.contains("signed")) {
      now_.classList.remove("signed", "named");
      setTimeout(() => { if (!now_.classList.contains("signed")) rest($(".wall", now_)); }, 2100);
    }
    if (!playing() || indexAt(place()) !== n - 1) return;
    const left = endOf(n - 1) - place();
    box.classList.toggle("dark", n === 7 && left < 2.4);
    if (n < 14 && left < 25 && !$(`.st-scene[data-n="${n + 1}"]`, box)) {
      const next = make(n + 1);
      box.append(next);
      const film_ = $("video", next);
      if (!still.matches) film_.play().then(() => setTimeout(() => { // stopped in the very moment in which it starts, WebKit's player runs on unseen, and at the change its twelfth second stands there
        if (Number(box.dataset.n) === n + 1) return;
        film_.pause();
        if ("whole" in film_.dataset) film_.currentTime = 0;
      }, 200)).catch(() => {});
    }
    const due = sign ? signEnd(track) - place() : left;
    if (!kick && due < 1) kick = setTimeout(() => {
      kick = 0;
      if (!playing() || !filming()) return;
      if (!sign && n < 14 && Math.abs(endOf(n - 1) - place()) < .4) calmScene(n + 1); else beat();
    }, Math.max(0, due * 1000));
  }
  function scene(n) {
    const box = $(".st-pic");
    if (calm) { calmScene(n); return; }
    if (!box || box.dataset.n === String(n)) return;
    box.dataset.n = String(n);
    const place_ = section(String(n));
    const next = document.createElement("div");
    next.className = "st-scene named";
    const old = [...box.children];
    for (const each of old) for (const one of [each, ...all("[id]", each)]) one.removeAttribute("id");
    const loop = $("[data-loop]", place_);
    const tr = document.createElement("section");
    tr.className = `tr near t${String(n).padStart(2, "0")}`;
    tr.id = `track-${n}`;
    const wall = $(".wall", place_)?.cloneNode(true);
    const name = document.createElement("div");
    name.className = "in top";
    name.innerHTML = '<div class="st-name"><div class="ti"></div><p class="wh"></p></div>';
    $(".ti", name).append(...[...$(".hd .ti", place_).childNodes].map(node => node.cloneNode(true)));
    $(".wh", name).textContent = $(".hd .wh", place_).textContent;
    for (const picture of [wall, name]) for (const img of picture ? all("img", picture) : []) img.loading = "eager";
    if (wall) tr.append(wall);
    tr.append(name);
    next.append(tr);
    if (loop) {
      const video = document.createElement("video");
      for (const word of ["muted", "playsinline", "loop"]) video.setAttribute(word, "");
      Object.assign(video, { muted: true, loop: true, playsInline: true, src: reel(loop), poster: loop.dataset[large.matches ? "posterWide" : "posterTall"] });
      for (const [key, value] of Object.entries(loop.dataset)) if (key !== "loop") video.dataset[key] = value;
      video.dataset.stage = "";
      next.classList.add("filmed");
      next.append(video);
      if (!still.matches) video.play().catch(() => {});
      films = films.filter(each => each.video.isConnected);
      films.push({ video, n, watch: { disconnect() {} } });
    }
    box.append(next);
    for (const each of old) setTimeout(() => each.remove(), still.matches ? 0 : 1500);
    requestAnimationFrame(() => next.classList.add("on"));
    if (!loop) move(n);
    clearTimeout(name_);
    name_ = setTimeout(() => next.classList.toggle("named", !loop), 7000);
  }
  // The calm film: a place on the globe leads on in the film, and the address goes with the night, without a step in the history.
  function land(key) {
    if (!calm || !filming() || !(Number(key) > 0)) { jump(key); return; }
    const { at } = night.tracks[Number(key) - 1];
    from = null;
    plain_ = 0;
    if (started()) go(at); else start(at);
    moment = at;
    scene(Number(key));
  }
  function along() {
    if (!calm || !filming() || $("dialog[open]")) return;
    const key = `play/${$(".st-pic").dataset.n}`;
    if (location.pathname === address(key) && (!location.search || from === "second")) return;
    history.replaceState({ ...history.state }, "", address(key));
    document.title = night.stops[key]?.[0] || document.title;
  }
  function controls(on) {
    const box = $(".stage");
    if (!box || calm) return;
    box.classList.toggle("ctl", on);
    clearTimeout(hide);
    if (on) hide = setTimeout(() => { if (playing() && !box.querySelector(".st-ctl :focus-visible")) box.classList.remove("ctl"); }, 5000);
  }
  document.addEventListener("click", event => {
    const hit = selector => event.target.closest?.(selector);
    if (calm || !hit(".stage")) return;
    if (hit(".st-tap")) { controls(!$(".stage").classList.contains("ctl")); return; }
    controls(true);
    if (hit(".st-play")) whole();
    else if (hit("[data-play], .st-leave")) return;
    else if (hit(".st-next, .st-prev")) { if (!started()) start(place()); step(hit(".st-next") ? 1 : -1); scene(night.tracks[indexAt(place())].n); }
    else if (hit(".st-full")) { if (document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen().catch(() => {}); }
  });
  document.addEventListener("focusin", event => { if (event.target.closest?.(".st-ctl")) controls(true); });

  // Johannesburg counts in every language, and each word is as wide as the screen: its size comes from its own width.
  function count() {
    for (const word of all(".count")) {
      word.style.fontSize = "";
      const room = word.parentElement.clientWidth;
      const size = parseFloat(getComputedStyle(word).fontSize);
      const range = document.createRange();
      range.selectNodeContents(word);
      const wide = range.getBoundingClientRect().width;
      if (wide > room - 2) word.style.fontSize = `${(size * (room - 4)) / wide}px`;
    }
  }
  addEventListener("resize", count);

  // The globe comes with its script and the outlines of the land only when somebody is near it.
  function globe_(then) {
    if (window.nightGlobe) { then(); return; }
    let script = $("script[data-globe-script]");
    if (!script) {
      window.nightGlobe = null;
      script = document.createElement("script");
      script.src = asset(`/${night.globe}`);
      script.dataset.globeScript = "";
      document.head.append(script);
    }
    script.addEventListener("load", then);
  }
  // The calm page's large one, over the page: closing it leads back to the same spot.
  // Into a place: its painted sign and its colours open out of its point on the globe until they fill the window, and there stands its page.
  function goInto(n, { wait = 0, at, done } = {}) {
    if (filming()) { $(".gl-big[open]")?.close(); land(String(n)); done?.(); return; }
    const from_globe = $(".gl-big[open]");
    const part = section(String(n));
    const sheet = document.createElement("div");
    sheet.className = "gl-into";
    const page = part.cloneNode(false);
    page.append(...["wall", "in"].map(css => $(`:scope > .${css}`, part)?.cloneNode(true)).filter(Boolean));
    page.classList.add("near");
    for (const node of [page, ...all("[id]", page)]) node.removeAttribute("id");
    for (const img of all("img", page)) img.loading = "eager";
    for (const canvas of all("canvas", page)) canvas.remove();
    sheet.append(page);
    sheet.inert = true;
    (from_globe || document.body).append(sheet);
    let over = false;
    const arrive_ = () => {
      if (over) return;
      over = true;
      goInto.now = null;
      clearTimeout(timer);
      sheet.style.clipPath = "none";
      sheet.style.visibility = "visible";
      if (from_globe) { history.replaceState({ ...history.state, over: undefined, globe: n, at: spot_() }, ""); document.body.append(sheet); from_globe.close(); }
      jump(String(n), { sudden: true });
      setTimeout(() => { sheet.remove(); done?.(); }, 120);
    };
    const timer = setTimeout(() => {
      if (still.matches) { arrive_(); return; }
      const [x, y] = at();
      const far = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
      sheet.style.visibility = "visible";
      const opens = sheet.animate([{ clipPath: `circle(0px at ${x}px ${y}px)` }, { clipPath: `circle(${Math.ceil(far)}px at ${x}px ${y}px)` }], { duration: 680, easing: "cubic-bezier(.5, 0, .7, .4)", fill: "forwards" });
      opens.onfinish = arrive_;
    }, wait);
    goInto.now = arrive_;
  }
  document.addEventListener("pointerdown", event => { if (goInto.now && !event.target.closest?.("canvas")) goInto.now(); }, true);
  function globe(n, mark = 0) {
    const view = $(".gl-big");
    const old = $(".globe", view);
    const box = old.cloneNode(true);
    box.dataset.n = String(n || (playing() ? night.tracks[indexAt(place())].n : 0));
    if (mark) box.dataset.marked = String(mark); else delete box.dataset.marked;
    old.replaceWith(box);
    view.showModal();
    globe_(() => window.nightGlobe(box));
  }
  function globes(where = document) {
    for (const box of all(".globe:not([data-large])", where)) {
      new IntersectionObserver((entries, watch_) => {
        if (!entries.some(entry => entry.isIntersecting)) return;
        watch_.disconnect();
        globe_(() => window.nightGlobe(box));
      }, { rootMargin: "700px 0px" }).observe(box);
    }
  }

  // The parts of the page stay in reach while one reads; the one on screen is marked.
  let watch = null;
  function parts() {
    watch?.disconnect();
    const links = new Map(all(".toc a").map(a => [a.getAttribute("href").slice(1), a]));
    const seen_ = new Set();
    watch = new IntersectionObserver(entries => {
      for (const { target, isIntersecting } of entries) if (isIntersecting) seen_.add(target.id); else seen_.delete(target.id);
      for (const [id, a] of links) a.toggleAttribute("data-on", seen_.has(id));
    }, { rootMargin: "-30% 0px -65% 0px" });
    for (const id of links.keys()) { const part = document.getElementById(id); if (part) watch.observe(part); }
  }

  // ----- the places that move: the art director's scripts, one for a place, run anew on every visit of their page -----

  // Pause in the movie holds the painted sign as well: its scripts ask for their next picture here (place.js, 06, 07, 08, 10).
  const halts = () => filming() && started() && !playing();
  window.signFrame = draw => requestAnimationFrame(function wait(now) { if (halts()) requestAnimationFrame(wait); else draw(now); });
  async function move(n = here()) {
    const files = night.moves[n];
    if (!files || still.matches) return;
    const page = $(`#track-${n} .wall`);
    if (!page || $("canvas", page)) return;
    for (const file of files) {
      const shared = file.startsWith("place.js");
      if (shared && window.place) continue;
      await new Promise(done => {
        const script = document.createElement("script");
        script.src = asset(`/${file}`);
        script.onload = script.onerror = done;
        document.head.append(script);
        if (!shared) script.addEventListener("load", () => script.remove());
      });
      if ($(`#track-${n} .wall`) !== page) return;
    }
    // Sisyphos: the light follows the kick of its own track.
    if (n === 8) window.fence08?.attach(audio, night.tracks[7].at + night.tracks[7].first);
    // Tbilisi: three times the hum almost goes out, and the star slips with it.
    if (n === 6) window.star06?.attach(audio, night.tracks[5].at + night.tracks[5].first);
  }
  // For ticket.js: the half somebody came with, the place in the set, and one sound at a time.
  window.night = { get base() { return night.base; }, get folder() { return night.folder; }, get pages() { return night.pages; }, get parts() { return night.parts; }, get stops() { return night.stops; }, say, status, now, clock, here, stop, playing, play: () => audio.play().catch(() => {}), place: () => (started() || kept !== null ? place() : null),
    half: () => half, forget: () => { half = null; }, data: () => night, track: () => night.tracks[indexAt(place())].n, midnight: () => night.tracks[midnight().i].n, loved, seen, asset };
  // The torn half of a place stands in its address as long as somebody is there.
  window.night.keep = (n, hash) => { if (hash) kept_.set(n, hash); else kept_.delete(n); if (here() === n) history.replaceState(history.state, "", address(kind()) + (hash || "")); };
  window.night.jump = jump;
  window.night.address = address;
  window.night.full = full;
  window.night.globe = globe;
  window.night.into = goInto;
  window.night.globes = globes;
  window.night.love = love;
  window.night.hearts = () => Object.entries(counts).reduce((sum, [key, k]) => sum + (key.startsWith("night/") ? k : 0), 0); // all hearts of the set
  window.night.heart = (button, n) => heart(button, `night/${n}`, loved().includes(n), say(loved().includes(n) ? "loved" : "love"));
  window.night.land = land;
  // From the last picture of the movie (last.js) into the first night, whose sign was on the first door: its track from the first beat, inside the press; what it gives
  // back brings the page there, when the picture is ready for it. Full screen stays.
  window.night.nights = () => {
    const [{ n, at, first }] = night.tracks;
    from = null;
    start(at + (first || 0));
    store.set(WAY, "page");
    return () => { byHand = performance.now(); jump(String(n), { sudden: true }); };
  };
  window.night.count = counted;
  // For watch.js, the hands of the film.
  window.night.film = { on: filming, leave: () => film(false), go, start, started, press: whole,
    // To this very second of the night, wherever it falls.
    seek: at => { from = null; plain_ = 0; moment = at; if (started()) go(at); else start(at); if (filming()) scene(night.tracks[indexAt(at)].n); else byHand = performance.now(); show(); }, playing, place, audio, section, send, moment: () => moment, plain: () => { from = null; },
    link: (n, second) => link(address(`play/${n}`), second ? `?t=${second}` : "") };
  window.night.spot = spot_;
  (window.sitePage || (init => init()))(arrive);
  // A link opened over a page that is already there changes only what stands behind the #. It has to be a door all the same.
  addEventListener("hashchange", () => { if (/^#(for|mine|from-)/.test(location.hash) && !kept_.get(here())) location.reload(); }); window.addEventListener("night:hearts", hearts);
  setInterval(() => { if (!document.hidden && from === "friend") welcome(); }, 1000);
  setInterval(() => { if (!document.hidden) clocks(); }, 20000);
  tally();
  document.addEventListener("visibilitychange", () => { if (!document.hidden) tally(); });
  // For a test only: what the player believes.
  window.nightState = () => ({ at: place(), playing: playing(), heard, src: audio.src, theirs: with_ && theirs(), ready: audio.readyState, audio });
})();
