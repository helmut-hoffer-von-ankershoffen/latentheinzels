// A ticket for two. You tear it with your thumb; the wobble of the thumb is the edge; you keep the beginning and one person gets the end.
// Name, edge and the second of the music are written into the link and nowhere else. Nobody has to: the whole page is open without it.
(() => {
  const night = window.night;
  if (!night) return;
  const [W, H, CX, N] = [680, 872, 340, 36];
  const LETTERS = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz-_";
  const NS = "http://www.w3.org/2000/svg";
  const still = matchMedia("(prefers-reduced-motion: reduce)");
  const $ = (selector, from = document) => from.querySelector(selector);
  // Every place has its ticket. The one a hand is on is `ticket`; what belongs to it is looked for in its own block.
  const made = new Map(); // block → ticket
  const own = selector => ticket.pair.querySelector(selector);
  // On the cover the button to tear it stands under Play, outside of the ticket's block.
  const admits = () => own(".admits") || $("#start .admits");
  const blockOf = node => node?.closest?.(".pair") || (node?.closest?.(".admits, .tear") ? $("#start .pair, main > .pair.given") : null);

  // ----- paper: the same thumb grows the same fibres on both phones -----

  function rng(a) {
    return () => {
      a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function edge(points, when, n) {
    const r = rng(when * 31 + n);
    const row = (length, shift = 0) => Array.from({ length }, () => r() - shift);
    const [fine, wide, a, b] = [row(H + 9, .5), row(100, .5), row(H + 9), row(H + 9)];
    const between = (list, f) => {
      const k = Math.min(list.length - 1, Math.max(0, Math.floor(f)));
      return list[k] + ((list[k + 1] ?? list[k]) - list[k]) * (f - k);
    };
    return {
      x: y => CX + (points.length ? between(points, (y / H) * (N - 1)) * .8 : 0) + between(wide, y / 7) * 8 + fine[y | 0] * 2.4,
      left: y => Math.max(.8, between(a, y / 9) * 8 - 1.5 + a[y | 0] * 1.6),
      right: y => Math.max(.8, between(b, y / 11) * 7 - 1.8 + b[y | 0] * 1.6),
    };
  }

  const part = (tag, attributes, into) => {
    const made = document.createElementNS(NS, tag);
    for (const [name, value] of Object.entries(attributes)) made.setAttribute(name, value);
    into?.append(made);
    return made;
  };

  // Three pieces of one drawing: below the tear it is still whole, above it two sides open like paper does.
  function press(svg) {
    svg.querySelectorAll(".sheet, .piece, .cut").forEach(old => old.remove());
    const defs = $("defs", svg);
    const { n } = svg.dataset;
    const pieces = {};
    for (const side of ["low", "left", "right"]) {
      const clip = part("clipPath", { id: `cut-${n}-${side}`, class: "cut" }, defs);
      const shape = part("polygon", { points: "0,0" }, clip);
      const piece = part("g", { class: `piece ${side}` }, svg);
      part("use", { href: `#face-${n}`, "clip-path": `url(#cut-${n}-${side})` }, piece);
      const fibre = side === "low" ? null : part("polygon", { class: "fibre", points: "0,0" }, piece);
      pieces[side] = { piece, shape, fibre };
    }
    return pieces;
  }
  function draw(pieces, line, to, open) {
    // The two sides bend away from each other, most at the top: that part of the paper is seen from the side and looks narrower.
    const spots = [];
    const wide = open.gap || 0;
    const rows = [];
    for (let y = 0; y < to; y += 4) rows.push(y);
    rows.push(Math.min(to, H));
    for (const y of rows) spots.push([line.x(y), y, wide * Math.pow(Math.max(0, 1 - y / Math.max(1, to)), 1.3)]);
    const path = list => list.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(" ");
    const [one, two] = [spots.map(([x, y, w]) => [x - w, y]), spots.map(([x, y, w]) => [x + w, y])];
    const [tip, foot] = spots[spots.length - 1];
    const seam = to > 0 ? foot - 1 : -4;
    pieces.low.shape.setAttribute("points", to >= H ? "0,0" : `-20,${seam} ${W + 20},${seam} ${W + 20},${H + 4} -20,${H + 4}`);
    pieces.left.shape.setAttribute("points", `-20,-4 ${path(one)} -20,${foot}`);
    pieces.right.shape.setAttribute("points", `${W + 20},-4 ${path(two)} ${W + 20},${foot}`);
    pieces.left.fibre.setAttribute("points", `${path(one)} ${path([...one].reverse().map(([x, y]) => [x - line.left(y), y]))}`);
    pieces.right.fibre.setAttribute("points", `${path(two)} ${path([...two].reverse().map(([x, y]) => [x + line.right(y), y]))}`);
    pieces.left.piece.setAttribute("transform", `translate(${-open.away || 0} 0) rotate(${-open.turn} ${tip.toFixed(1)} ${foot})`);
    pieces.right.piece.setAttribute("transform", `translate(${open.away || 0} 0) rotate(${open.turn} ${tip.toFixed(1)} ${foot})`);
  }

  // ----- the ticket of this page -----

  let ticket = null; // {pair, box, svg, n, points, when, to, pieces, line}
  const FIRST = 72; // how far it is torn when it lies there
  const turn = to => Math.min(3.2, to / 240);
  const gap = to => 11 + Math.min(20, to * .04);

  function redraw() {
    ticket.line = edge(ticket.points, ticket.when, ticket.n);
    draw(ticket.pieces, ticket.line, ticket.to, { turn: turn(ticket.to), gap: gap(ticket.to) });
  }
  // The picture becomes paper as soon as somebody is near.
  function paper(box) {
    let svg = $(".tt", box);
    if (svg) return svg;
    const { ticket: n } = box.dataset;
    const id = n + (box.dataset.uid || "");
    svg = part("svg", { class: "tt", viewBox: `-12 0 704 ${H}`, width: 704, height: H, "aria-hidden": "true", focusable: "false", "data-n": id });
    const face = part("g", { id: `face-${id}` }, part("defs", {}, svg));
    part("image", { href: night.asset(`/assets/night/art/${String(n).padStart(2, "0")}-front.webp`), width: W, height: H, preserveAspectRatio: "xMidYMid slice" }, face);
    $(".tt-still", box).replaceWith(svg);
    return svg;
  }
  function whole(pair) {
    const box = $(".ticket", pair);
    const svg = paper(box);
    svg.setAttribute("viewBox", `-12 0 704 ${H}`);
    box.dataset.state = "whole";
    ticket = { pair, box, svg, n: Number(box.dataset.ticket), points: [0, 0], when: Math.floor(night.now() / 60), to: FIRST, pieces: press(svg) };
    made.set(pair, ticket);
    // It lies there with a first small tear at the top. That says what to do; no sentence has to.
    redraw();
    for (const each of [".tk-side", ".tk-give", ".tk-keeps", ".tk-half"]) own(each).hidden = true;
    admits().hidden = false;
    $(".tear", admits()).hidden = false;
    // Between the first ticket and the last one only the sentence for whom it is stands there. A press on it gives the half away.
    if (own(".for-whom")) pair.classList.add("brief");
    place();
  }

  // Only downwards. Paper has no undo.
  function rip(y, dx) {
    const from = ticket.to;
    if (from <= FIRST) ticket.when = Math.floor(night.now() / 60);
    ticket.to = Math.min(H, Math.max(from, Math.min(y, from + 90)));
    if (ticket.to === from) return;
    const k = Math.min(N - 1, Math.floor((ticket.to / H) * (N - 1)) + 1);
    const value = Math.max(-31, Math.min(31, Math.round(dx * .5)));
    const { points } = ticket;
    const [begin, before] = [points.length, points[points.length - 1]];
    for (let j = begin; j <= k; j++) points[j] = Math.round(before + ((value - before) * (j - begin + 1)) / (k - begin + 1));
    hiss(ticket.to - from);
    navigator.vibrate?.(4);
    redraw();
    if (ticket.to >= H - 8) done();
  }
  function done() {
    held = null;
    ticket.to = H;
    while (ticket.points.length < N) ticket.points.push(ticket.points[ticket.points.length - 1]);
    hiss(80);
    const code = `.${""}.${ticket.points.slice(0, N).map(v => LETTERS[v + 32]).join("")}.${ticket.when.toString(36)}.0.0`;
    const finish = () => {
      night.keep(ticket.n, `#mine${code}`);
      settle({ side: "mine", name: "", edge: code.split(".")[2], when: ticket.when, code }, true);
    };
    if (still.matches) { finish(); return; }
    const begin = performance.now();
    const fall = time => {
      const k = Math.min(1, (time - begin) / 560);
      draw(ticket.pieces, ticket.line, H, { turn: turn(H) + k * 5, gap: gap(H), away: k * k * 420 });
      if (k < 1) requestAnimationFrame(fall);
      else finish();
    };
    requestAnimationFrame(fall);
  }
  // One half on this phone, printed at the same size on every phone, its torn side towards the other one. Where the other half was there is room for words.
  function settle(half, fresh, block = ticket.pair) {
    const box = $(".ticket", block);
    const svg = paper(box);
    const n = Number(box.dataset.ticket);
    const points = [...half.edge].map(letter => LETTERS.indexOf(letter) - 32);
    const mine = half.side === "mine";
    ticket = { pair: block, box, svg, n, points, when: half.when, to: H, pieces: press(svg), half };
    made.set(block, ticket);
    ticket.line = edge(points, half.when, n);
    draw(ticket.pieces, ticket.line, H, { turn: 0 });
    ticket.pieces[mine ? "right" : "left"].piece.remove();
    ticket.pieces.low.piece.remove();
    svg.setAttribute("viewBox", mine ? `-12 0 392 ${H}` : `300 0 392 ${H}`);
    box.dataset.state = half.side;
    if (!own(".for-whom")) block.classList.remove("brief");
    else { if (mine && !fresh) away(block); block.classList.toggle("brief", mine && !fresh); }
    own(".tk-side").hidden = false;
    // Whoever was given a half meets it first, above the place, with the one press that matters under it.
    // Whoever tore one has it where the thumb was.
    if (!mine && !block.classList.contains("given")) {
      const stop = block.closest(".stop");
      block.classList.add("given", `t${String(n).padStart(2, "0")}`);
      own(".tk-half").before($(".door", stop), $(".play", stop));
      stop.before(block);
      block.dataset.given = "";
    }
    const back = own(".tk-back");
    own(".tk-for").textContent = !mine && back ? back.textContent : "";
    own(".tk-for").lang = back?.lang || "";
    const when = new Intl.DateTimeFormat(night.data().lang.replace(/^en$/, "en-GB"), { day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" }).format(half.when * 60000);
    own(".tk-say").textContent = mine ? night.say("mine") : half.name ? night.say("yours_name", { name: half.name }) : night.say("yours");
    own(".tk-more").textContent = mine ? "" : night.say("torn", { date: when });
    admits().hidden = true;
    own(".tk-give").hidden = !mine;
    own(".tk-keeps").hidden = !mine;
    own(".tk-half").hidden = false;
    if (mine) {
      own(".tk-give input").value = half.name;
      label();
      if (fresh && alone) own(".tk-give input").focus({ preventScroll: true });
    }
  }

  // Given away: from the next visit on the place says so.
  function away(block) {
    const line = $(".for-whom", block);
    if (!line) return;
    block.dataset.away = "";
    $("b", line).textContent = night.say("given_away");
    $("b", line).removeAttribute("lang");
    $("small", line).hidden = true;
  }

  // It is on its way: field and button have done their work.
  function gone(given) {
    const said = $(".tk-say", given.pair);
    said.textContent = night.say("given_away");
    $(".tk-give label", given.pair).hidden = true;
    $(".tk-give .give", given.pair).hidden = true;
    $(".tk-keeps", given.pair).hidden = true;
  }

  // The button says what it does, with the name somebody wrote.
  function label() {
    const name = own(".tk-give input").value.trim();
    own(".tk-give .give").textContent = name ? night.say("give_to", { name }) : night.say("give");
  }
  // Whatever is touched, its ticket is the one meant.
  const take = event => { const found = made.get(blockOf(event.target)); if (found) ticket = found; return Boolean(found); };
  document.addEventListener("input", event => { if (event.target.matches?.(".tk-give input") && take(event)) label(); });

  const written = name => encodeURIComponent(name).replace(/[.!'()*~]/g, sign => `%${sign.charCodeAt(0).toString(16).toUpperCase()}`);
  async function give() {
    const ticket_ = ticket;
    const { half, n, pair: block } = ticket;
    const name = own(".tk-give input").value.trim().slice(0, 40);
    const [, , line, when] = half.code.split(".");
    // The second counts from the press: this is where the giver is now.
    const at = night.place();
    const [second, moment] = night.playing() ? [Math.round(at * 10), Math.round(night.now() * 10)] : [Math.round((n ? night.data().tracks[n - 1].at : 0) * 10), 0];
    const code = `.${written(name)}.${line}.${when}.${second.toString(36)}.${moment.toString(36)}`;
    ticket.half = { ...half, name, code };
    night.keep(n, `#mine${code}`);
    const path = night.address(n || "stay-close");
    const url = `${location.origin}${path}#for${code}`;
    const text = name ? night.say("message_name", { name }) : night.say("message");
    if (navigator.share) {
      try { await navigator.share({ text, url }); away(block); gone(ticket_); return; } catch (error) { if (error.name === "AbortError") return; }
    }
    try {
      await navigator.clipboard.writeText(`${text} ${url}`);
      away(block);
      night.status(night.say(moment ? "copied" : "copied_still", { to: name ? night.say("to", { name }) : "" }), 12000);
    } catch {
      // A browser inside another app may refuse both. Then the link is there to be copied by hand.
      const box = $(".night-link");
      $("input", box).value = url;
      box.showModal();
      $("input", box).select();
    }
  }

  // ----- the thumb -----

  let held = null;
  const spot = event => {
    const box = ticket.svg.getBoundingClientRect();
    const scale = 704 / box.width;
    return [(event.clientX - box.left) * scale - 12 - CX, (event.clientY - box.top) * scale];
  };
  document.addEventListener("pointerdown", event => {
    const grip = event.target.closest?.(".grip");
    if (!grip || !take(event) || ticket.half) return;
    wake();
    alone = false;
    held = event.pointerId;
    ticket.lift = spot(event)[1] - ticket.to;
    ticket.side = 0;
    ticket.last_x = spot(event)[0];
    grip.setPointerCapture(event.pointerId);
  });
  document.addEventListener("pointermove", event => {
    if (held !== event.pointerId || !ticket) return;
    for (const one of event.getCoalescedEvents?.().length ? event.getCoalescedEvents() : [event]) {
      if (held === null) return;
      const [dx, y] = spot(one);
      // Down along the seam, or pulled apart to the side: paper tears both ways.
      ticket.side += Math.max(0, Math.abs(dx - ticket.last_x) - 5) * .8;
      ticket.last_x = dx;
      rip(y - Math.min(0, ticket.lift) + ticket.side, dx);
    }
  });
  // Paper tears only downwards. A thumb that goes up over the beginning of the tear wants the page.
  let first = null;
  addEventListener("touchstart", event => { first = event.target.closest?.(".grip") && event.touches.length === 1 ? { x: event.touches[0].clientX, y: event.touches[0].clientY, goes: "" } : null; }, { passive: true, capture: true });
  document.addEventListener("touchmove", event => {
    if (!first) return;
    const touch = event.touches[0];
    first.goes ||= touch.clientY < first.y - Math.abs(touch.clientX - first.x) ? "page" : "paper";
    if (first.goes === "paper" && event.cancelable) event.preventDefault();
  }, { passive: false });
  const release = event => {
    if (held !== event.pointerId) return;
    held = null;
    if (ticket.to < H) {
      $(".tk-word", admits()).textContent = night.say("stays");
      place();
    }
  };
  document.addEventListener("pointerup", release);
  document.addEventListener("pointercancel", release);
  // The grip sits where the tear is, so the rest of the ticket scrolls like any page.
  function place() {
    const grip = own(".grip");
    if (grip) grip.style.setProperty("--y", String(ticket.to / H));
  }
  // The button tears it too: for a keyboard, a screen reader, or a hand that cannot.
  let alone = false; // torn by the button: the focus goes on to the name. After a thumb it stays away, or a keyboard would cover the paper.
  function byItself() {
    wake();
    alone = true;
    const lean = Math.random() * 40 - 20;
    if (still.matches) { while (ticket && !ticket.half && ticket.to < H - 8) { const y = ticket.to + 60; rip(y, lean); if (ticket.to >= H) break; } return; }
    const step = () => {
      if (!ticket || ticket.half || ticket.to >= H) return;
      rip(ticket.to + 13 + Math.random() * 9, lean + Math.sin(ticket.to / 70) * 34 + Math.random() * 10);
      if (ticket.to < H - 8) requestAnimationFrame(step);
    };
    step();
  }

  // ----- the halves of the music: two files that run by the clock of the world, so two phones need no line between them -----

  const loopOf = n => night.data().tracks[n - 1].loop; // eight bars of that track
  const LEAD = .2; // seconds of the loop's end before its beginning, for decoders that add a little silence
  let sound = null;
  let running = null; // {n, a, b}
  const loaded = new Map();

  function wake() {
    sound ||= new (window.AudioContext || window.webkitAudioContext)();
    if (sound.state !== "running") sound.resume();
    return sound;
  }
  function hiss(amount) {
    if (!sound || sound.state !== "running") return;
    const length = .05 + Math.min(.12, amount / 500);
    const noise = sound.createBufferSource();
    noise.buffer = sound.createBuffer(1, Math.ceil(sound.sampleRate * length), sound.sampleRate);
    const data = noise.buffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
    const [band, gain] = [sound.createBiquadFilter(), sound.createGain()];
    band.type = "bandpass";
    band.frequency.value = 2400 + Math.random() * 2600;
    gain.gain.value = Math.min(.5, .08 + amount / 90);
    noise.connect(band).connect(gain).connect(sound.destination);
    noise.start();
  }
  function load(n, side) {
    const key = `${n}-${side}`;
    if (!loaded.has(key)) {
      const file = fetch(`/media/night/half-${key}.mp3`).then(answer => {
        if (!answer.ok) throw new Error(String(answer.status));
        return answer.arrayBuffer();
      });
      loaded.set(key, file.then(bytes => new Promise((done, fail) => { sound.decodeAudioData(bytes, done, fail); })).catch(error => { loaded.delete(key); throw error; }));
    }
    return loaded.get(key);
  }
  async function run(n, sides) {
    wake();
    // The mute switch of an iPhone silences this kind of sound unless the page says that it is music.
    try { navigator.audioSession.type = "playback"; } catch { /* other browsers need nothing */ }
    if (running && running.n !== n) quiet();
    running ||= { n };
    await Promise.all(sides.map(async side => {
      if (running?.[side]) return;
      const mine = running;
      const buffer = await load(n, side);
      if (running !== mine || mine[side]) return;
      const [source, gain] = [sound.createBufferSource(), sound.createGain()];
      Object.assign(source, { buffer, loop: true, loopStart: LEAD, loopEnd: LEAD + loopOf(n) });
      gain.gain.value = 0;
      source.connect(gain).connect(sound.destination);
      const soon = .06;
      const wall = night.now() + soon + (sound.outputLatency || 0);
      source.start(sound.currentTime + soon, LEAD + (wall % loopOf(n)));
      mine[side] = { source, gain };
    }));
    return running;
  }
  const level = (side, on) => running?.[side]?.gain.gain.setTargetAtTime(on ? .9 : 0, sound.currentTime, .012);
  function quiet() {
    for (const side of ["a", "b"]) { try { running?.[side]?.source.stop(); } catch { /* it had not begun */ } }
    running = null;
    for (const button of document.querySelectorAll('.hear[aria-pressed="true"]')) { button.textContent = night.say("hear_half"); button.setAttribute("aria-pressed", "false"); }
    for (const sheet of document.querySelectorAll(".ticket.sounds")) { sheet.classList.remove("sounds"); sheet.style.removeProperty("--push"); }
  }
  document.addEventListener("soundcloud:play", quiet);
  document.addEventListener("film:play", quiet);

  // The halves stop the set and give it back, as the film does.
  let rest = false;
  function borrow() { if (night.playing()) { rest = true; night.stop(); } }
  function giveBack() { if (rest) { rest = false; night.play(); } }
  async function hear() {
    if (running) { quiet(); giveBack(); return; }
    borrow();
    const side = ticket.half.side === "mine" ? "a" : "b";
    own(".hear").textContent = night.say("stop");
    own(".hear").setAttribute("aria-pressed", "true");
    ticket.box.classList.add("sounds");
    try {
      if (await run(ticket.n || 8, [side])) level(side, true);
    } catch { quiet(); night.status(night.say("fail"), 5000); }
  }
  // Out of step? The paper is pushed like a record: it runs a little faster or slower while the hand moves.
  let push = null;
  document.addEventListener("pointerdown", event => { if (running && event.target.closest?.(".ticket.sounds")) push = event.clientX; });
  document.addEventListener("pointermove", event => {
    if (push === null) return;
    const speed = Math.max(-.08, Math.min(.08, (event.clientX - push) * .003));
    for (const side of ["a", "b"]) if (running?.[side]) running[side].source.playbackRate.value = 1 + speed;
    $(".ticket.sounds")?.style.setProperty("--push", `${Math.max(-24, Math.min(24, event.clientX - push))}px`);
  });
  const steady = () => {
    push = null;
    $(".ticket.sounds")?.style.removeProperty("--push");
    for (const side of ["a", "b"]) if (running?.[side]) running[side].source.playbackRate.value = 1;
  };
  document.addEventListener("pointerup", steady);
  document.addEventListener("pointercancel", steady);

  document.addEventListener("contextmenu", event => { if (event.target.closest?.(".grip")) event.preventDefault(); });
  document.addEventListener("keydown", event => {
    if (event.key === "Enter" && !event.isComposing && event.target.matches?.(".tk-give input") && take(event)) { event.preventDefault(); give(); }
  });

  // ----- the light -----

  let looking = [];
  function look() {
    const eyes = $(".eyes");
    eyes.classList.remove("bright", "up");
    eyes.showModal();
    looking = [setTimeout(() => eyes.classList.add("bright"), 22000), setTimeout(() => eyes.classList.add("up"), 27000)];
    eyes.onclose = () => looking.forEach(clearTimeout);
  }

  document.addEventListener("click", event => {
    const hit = selector => event.target.closest?.(selector);
    if (hit(".look")) { look(); return; }
    if (hit(".eyes button")) { $(".eyes").close(); return; }
    if (!hit(".tear, .give, .hear, .again, .open-tk")) return;
    prepare(blockOf(event.target));
    take(event);
    if (hit(".open-tk")) {
      const mine = ticket;
      mine.pair.classList.remove("brief");
      wake();
      // It lies there for a moment, then it tears. A thumb that is quicker tears it itself.
      if (!mine.half) setTimeout(() => { if (ticket === mine && !mine.half && mine.to <= FIRST && held === null) byItself(); }, 700);
      return;
    }
    if (hit(".tear")) byItself();
    else if (hit(".give")) give();
    else if (hit(".hear")) hear();
    else { quiet(); night.forget(); night.keep(ticket.n, ""); whole(ticket.pair); $(".tear", admits()).focus({ preventScroll: true }); }
  });

  // ----- every document -----

  function prepare(pair) {
    if (!pair || made.has(pair) || !$(".ticket", pair)) return;
    const before = ticket;
    whole(pair);
    if (before) ticket = before;
  }
  // night.js calls this for every part of the page that comes near.
  window.nightTicket = part_ => { for (const pair of part_.querySelectorAll(".pair")) { prepare(pair); if ("away" in pair.dataset) pair.classList.add("brief"); } };
  function arrive() {
    if (running) quiet();
    made.clear();
    ticket = null;
    const half = night.half();
    const pair = half && $(`.pair[data-n="${half.n}"]`);
    if (pair && $(".ticket", pair)) {
      settle(half, false, pair);
      if (half.side === "for") requestAnimationFrame(() => scrollTo({ top: pair.getBoundingClientRect().top + scrollY, behavior: "instant" }));
    }
    for (const part_ of document.querySelectorAll("main > .near")) window.nightTicket(part_);
    const button = $(".look");
    if (button) button.hidden = false;
  }
  (window.sitePage || (init => init()))(arrive);
  window.ticketState = () => ({ to: ticket?.to, half: ticket?.half, running: running && Object.keys(running) });
})();
