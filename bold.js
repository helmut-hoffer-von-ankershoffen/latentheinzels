// Guardrail counts. Every ticket is for two, whoever holds the phone is one more: the number is odd, and it is right only while you hide.
// Or while there are two of you. All he knows stands in this browser under one key; at breakfast he shows it, and the goat may have it.
(() => {
  const KEY = "stay-close-night";
  const CARD = ["#f3b39d", "#ff7a3c", "#5ecdf2", "#ece81a", "#c9a2ee", "#b7e02a", "#a9d8c4", "#4a63ff", "#f23a2a", "#ff74c8", "#ffb84d", "#b9a4ff", "#ff6656", "#8fb4ff"];
  const CITY = ["the door", "Kiritimati", "Melbourne", "Tokyo", "Shanghai", "Goa", "Tbilisi", "Johannesburg", "Berlin", "London", "São Paulo", "New York", "San Francisco", "Honolulu", "Berlin"];
  // ----- the words -----
  const W = {
    rule: "Every ticket is for two. The number has to be even.",
    again: "You again. The number still has to be even.",
    door: "This ticket admits two. You are one.", door2: "You again. The ticket still admits two.",
    more: { 0: "One. The ticket is for two.", 1: "Still one too many.", 2: "One too many at the bar.", 3: "One too many in the mirror ball.", 4: "One too many. I won’t say who.", 5: "One stomach too few.", 6: "One too many in the pool.",
      7: "One too many. Hold still.", 8: "One too many on the payroll.", 9: "One too many, since the Pacific.", 10: "One hand is still free.", 13: "Still one too many. I have stopped minding." },
    how: ["Put your thumb on the white one.", "Press the white one, and hold."],
    room: ["There is room for a second thumb. Not yours.", "There is room for a second hand, on any key. Not yours."],
    ok: "Correct.", you: "Ah. You.",
    two: "Correct. Nobody missing.", stay: "Stay like that.", letgo: "One of you let go.",
    away: "You were gone from {a} to {b}. The number was right.",
    // while you hide, and when you come back
    on: { 0: ["Nobody came.", "Come in."], 1: ["Now I count the chairs.", "There you are."], 2: ["Only your glass is left.", "You came back for the glass."], 3: ["", "A little late. Like everybody."],
      4: ["I saw nobody.", "I still saw nobody."], 5: ["That is good.", "For whom?"], 6: ["Hold on to it.", "It slipped."], 7: ["And", "you."],
      8: ["It works without you.", "I said correct. I didn’t say good."], 9: ["It is quiet.", "Click."], 10: ["Don’t look down.", "Known fault. Lets go."], 13: ["No. Come back.", "Better."] },
    car: "Correct. For eleven blocks.", mine: "You still have my clicker.",
    yours: "The clicker is yours for one song. Count the people in your room.", press: "Press once for each.", off: "{a}. I get {b}. I’m off duty. I count, too.",
    words: ["Nobody", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten", "Eleven", "Twelve"],
    glass: { 2: ["Paid for.", "You leave it there."], 3: ["You forgot this in Melbourne.", "You forgot it again."], 4: ["The barman carried it down the stairs.", "He carries it up again."],
      5: ["Still cold. In this heat.", "The AI has noted that."], 6: ["No photographs. Drinks are allowed.", "The glass holds on, too."], 7: ["Three, two, one. Cheers.", "Not yet, then."],
      8: ["This has been looking for you since Melbourne.", "It isn’t angry."], 9: ["It knows what you like.", "It likes you anyway."], 10: ["You have a hand free.", "Now you have two."],
      11: ["Nobody ordered this.", "Somebody will get the bill."], 12: ["It has put its seat belt on.", "It waits in the car."], 13: ["It insists.", "Until breakfast, then."] },
    glassName: "A full glass. Leave it.",
    near: "To you: shorter than in {city}. I have made the letters smaller all night. You came closer.",
    far: "To you: no idea. You have only just come.",
    lean: "10:59. I have made the letters big again. You can lean back.",
    plates: "Still one too many. I can’t tell which.", take: "Take a plate.", egg: "That one is yours. Somebody has peeled you an egg.",
    notes: "The page about you, which the goat has not eaten yet", only: "Only you can see this. It has never left your browser.",
    n: { came: "{t}, {city}. Came in alone.", floors: "Stayed for {n} midnights.", hid1: "Hid once. The number was right. I didn’t like it.", hid: "Hid {n} times. The number was right each time. I didn’t like it.",
      two: "{in} there were two of you, for {s}.", door: "At the door", in: "In {city}", glass1: "Left a paid drink standing.", glass: "Left the same drink standing {n} times.", away: "Gone for {m}, in {city}. I did not ask.", room: "Has my clicker. It says {n}." },
    goat: "Give it to the goat", gone: "There is no copy.", off4: "Off for {m}. I did not ask.",
    paid: ["Somebody has paid for this. It was not me.", "You leave it there."],
    sec: ["one second", "{n} seconds"], min: ["a minute", "{n} minutes"],
  };
  const fill = (s, v) => s.replace(/\{(\w+)\}/g, (_, k) => v[k] ?? "");
  const some = (pair, n) => (n === 1 ? pair[0] : fill(pair[1], { n }));
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  const thumb = matchMedia("(pointer: coarse)").matches ? 0 : 1;
  const hour = t => new Date(t).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });

  // ----- what he knows -----
  const read = () => { try { return JSON.parse(localStorage.getItem(KEY)); } catch { return null; } };
  let me = read();
  // Forgotten means forgotten: after the goat, or after "forget" elsewhere on the site, nothing is written for the rest of the visit.
  let kept = false; let off = false;
  const save = () => {
    me.last = Date.now();
    try { if (kept && localStorage.getItem(KEY) === null) off = true; if (off) return; localStorage.setItem(KEY, JSON.stringify(me)); kept = true; } catch { /* then he forgets */ }
  };
  const fresh = nights => ({ nights, came: Date.now(), seen: [], hid: 0, two: null, left: [], away: [], room: 0 });
  if (!me || !Array.isArray(me.seen)) me = fresh(1);
  else if (Date.now() - me.last > 288e5) me = fresh((me.nights || 1) + 1); // eight hours: another night

  const make = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; };
  const after = (ms, f, signal) => { const t = setTimeout(() => { if (!signal.aborted) f(); }, ms); return t; };
  const once = (node, f, signal, share = .6) => { const io = new IntersectionObserver(q => { if (q.some(x => x.isIntersecting)) { io.disconnect(); f(); } }, { threshold: share }); io.observe(node); signal.addEventListener("abort", () => io.disconnect()); };

  // All fourteen places lie in one page. Each gets its nodes at once, with their final height; numbers and lines are drawn when they come near.
  function page(signal) {
    if (!document.documentElement.lang.startsWith("en")) return;
    const live = {};
    // At the door: one, and a ticket for two. The rule is learnt here, before the first floor.
    const door = document.querySelector(".tr.t00 .admits");
    if (door && !document.querySelector(".t00 .b-count")) { const c = count(0, signal); door.before(c.node); close(c.node, c.draw, signal, "60%"); }
    for (const place of document.querySelectorAll(".tr[data-n]")) {
      const n = Number(place.dataset.n);
      const story = place.querySelector(".nt");
      if (!(n >= 1 && n <= 14) || !story || place.querySelector(".b-count")) continue;
      const slot = place.querySelector(".bold-after") || story;
      const put = (...nodes) => (slot === story ? story.after(...nodes) : slot.append(...nodes));
      const here = () => (live[n].draw ? live[n].draw() : null);
      if (n === 11) put(clicker(signal));
      else if (n === 12) put(car(signal));
      else if (n === 14) live[n] = breakfast(place, put, signal);
      else { live[n] = count(n, signal); put(live[n].node); }
      live[n] ||= {};
      letters(n, story, live[n]);
      if (n > 1 && n < 14) glass(n, place, signal);
      story.classList.add("b-size");
      close(place, () => { live[n].read?.(); here(); }, signal, "60%");
    }
    let stand = 0;
    const enter = n => { clearTimeout(stand); if (n >= 1 && n <= 14) stand = after(900, () => seen(n), signal); };
    addEventListener("night:place", e => enter(Number(e.detail?.n)), { signal });
    enter(Number(document.body.dataset.n));
    away(live, signal);
  }
  const seen = n => { if (!n || me.seen.includes(n)) return; me.seen.push(n); save(); };
  // The floors up to this one, in the order they were walked.
  const floors = n => { if (!n) return []; const all = me.seen.filter(x => x < 14); const i = all.indexOf(n); return n === 14 ? all : i < 0 ? [...all, n] : all.slice(0, i + 1); };
  function close(node, f, signal, margin) { const io = new IntersectionObserver(q => { if (q[q.length - 1].isIntersecting) f(); }, { rootMargin: `${margin} 0px` }); io.observe(node); signal.addEventListener("abort", () => io.disconnect()); }

  // ----- the number -----
  function digits(node, v) { node.replaceChildren(...String(v).split("").map(d => make("span", "", d))); node.classList.remove("b-click"); void node.offsetWidth; node.classList.add("b-click"); }
  function count(n, signal) {
    const node = make("section", "b-count");
    node.setAttribute("aria-label", "Guardrail counts");
    const big = make("p", "b-n"); big.setAttribute("aria-hidden", "true");
    const row = make("div", "b-row");
    const crowd = make("span", "b-crowd");
    const you = make("button", "b-you"); you.type = "button"; you.append(make("b", "b-s3")); you.style.setProperty("--c", CARD[n]);
    you.setAttribute("aria-label", "You. Press and hold.");
    const place = make("span", "b-place"); place.append(make("b", "b-s1")); place.style.setProperty("--c", CARD[n]);
    row.append(crowd, you, place);
    const say = make("p", "b-say"); say.setAttribute("role", "status");
    const how = make("p", "b-how");
    const word = make("div", "b-word"); word.append(say, how); node.append(big, word, row);
    let odd = 3; let cold = true; let drawn = false;
    let timers = [];
    const later = (ms, f) => timers.push(after(ms, f, signal));
    const stop = () => { timers.forEach(clearTimeout); timers = []; };
    const speak = (v, ...lines) => { digits(big, v); say.textContent = lines.shift(); lines.filter(Boolean).forEach((l, i) => later(1500 * (i + 1), () => { say.textContent = l; })); };
    const idle = () => { const back = me.nights > 1; say.textContent = !n ? (back ? W.door2 : W.door) : cold ? (back ? W.again : W.rule) : W.more[n]; how.textContent = me.hid ? W.room[thumb] : W.how[thumb]; };
    function draw() {
      if (drawn) return;
      const walked = floors(n);
      odd = 2 * walked.length + 1; cold = !n || (walked.length === 1 && !me.hid);
      crowd.replaceChildren(...walked.map((f, i) => { const p = make("i", `b-p b-h${i % 4}`); p.style.setProperty("--c", CARD[f]); p.append(make("b", `b-s${i % 4}`), make("b", `b-s${(i + 2) % 4}`)); return p; }));
      node.classList.toggle("b-open", me.hid > 0);
      digits(big, calm.matches ? odd : odd - 1); node.classList.toggle("b-wait", !calm.matches); idle();
    }
    // Two for the ticket, a breath, and one more.
    once(row, () => { seen(n); draw(); drawn = true; if (!calm.matches) later(700, () => { digits(big, odd); node.classList.remove("b-wait"); }); }, signal);
    const [hide, back] = W.on[n] || ["", ""];
    let held = 0; let since = 0;
    const tap = () => { try { navigator.vibrate?.(9); } catch { /* not every phone */ } };
    function set(to) {
      if (to === held) return;
      const from = held; held = to; stop(); tap(); node.classList.remove("b-wait");
      node.classList.toggle("b-one", to === 1); node.classList.toggle("b-two", to === 2);
      if (to === 2) { since = Date.now(); speak(odd + 1, W.two); later(3000, () => { say.textContent = W.stay; }); how.textContent = ""; return; }
      if (from === 2) {
        const s = Math.max(1, Math.round((Date.now() - since) / 1000));
        if (!me.two || s >= me.two.s) me.two = { n, s };
        save(); held = 0; node.classList.remove("b-one"); speak(odd, W.letgo, W.more[n]); how.textContent = W.room[thumb]; return;
      }
      if (to === 1) { me.hid += 1; save(); if (n === 7 && !cold) speak(odd - 1, hide); else if (n === 13 && !cold) speak(odd - 1, hide); else speak(odd - 1, W.ok, hide); later(1200, () => node.classList.add("b-open")); how.textContent = ""; return; }
      if (cold) speak(odd, W.you, n === 7 ? "" : back); else speak(odd, back);
      later(1700, () => { how.textContent = W.room[thumb]; node.classList.add("b-open"); });
    }
    // Thumbs. A short tap shows the even number long enough to be read.
    const down = new Map(); let first = 0; let wait = 0;
    row.addEventListener("pointerdown", e => {
      if (e.button) return;
      const mine = e.target.closest(".b-you");
      if (!down.size && !mine) return;
      clearTimeout(wait); if (!down.size) first = Date.now();
      down.set(e.pointerId, 1); try { row.setPointerCapture(e.pointerId); } catch { /* gone already */ }
      set(Math.min(2, down.size));
    }, { signal });
    const up = e => { if (!down.delete(e.pointerId)) return;
      // The thumb only wanted to scroll: nobody has hidden.
      if (e.type === "pointercancel" && held === 1 && Date.now() - first < 700) { me.hid -= 1; save(); stop(); held = 0; node.classList.remove("b-one"); node.classList.toggle("b-open", me.hid > 0); digits(big, odd); idle(); return; } const rest = Math.max(0, 900 - (Date.now() - first)); if (held === 2) { down.clear(); set(1); } else if (!down.size) wait = after(rest, () => set(0), signal); };
    for (const type of ["pointerup", "pointercancel"]) row.addEventListener(type, up, { signal });
    row.addEventListener("contextmenu", e => e.preventDefault(), { signal });
    // A thumb that holds may sink and wander: from a quarter of a second on that is no scroll.
    row.addEventListener("touchmove", e => { if (held && Date.now() - first > 250) e.preventDefault(); }, { passive: false, signal });
    // Keys: space or enter hides you; any other key, by somebody else, is the second hand.
    let key = "";
    you.addEventListener("keydown", e => { if (e.key !== " " && e.key !== "Enter") return; e.preventDefault(); if (e.repeat || key) return; key = e.key; first = Date.now(); set(1); }, { signal });
    document.addEventListener("keydown", e => { if ((key || (held === 1 && down.size)) && !e.repeat && e.key !== key && e.key.length === 1 && !e.metaKey && !e.ctrlKey) { e.preventDefault(); e.stopPropagation(); set(2); } }, { signal, capture: true });
    document.addEventListener("keyup", e => { if (e.key === key) { key = ""; if (held === 2) set(1); else after(Math.max(0, 900 - (Date.now() - first)), () => set(0), signal); } else if (held === 2 && e.key.length === 1) { key = ""; down.clear(); set(1); } }, { signal });
    you.addEventListener("blur", () => { if (key) { key = ""; set(held === 2 ? 1 : 0); } }, { signal });
    you.addEventListener("click", e => { if (e.detail === 0 && !key && !held && Date.now() - first > 1500) { set(1); later(2600, () => set(0)); } }, { signal });
    return { node, draw, gone: (a, b) => { stop(); say.textContent = fill(W.away, { a: hour(a), b: hour(b) }); } };
  }

  // ----- San Francisco: two on the back seat. It is even by itself -----
  function car(signal) {
    const node = make("section", "b-count b-car");
    const big = make("p", "b-n"); digits(big, 2);
    const how = make("p", "b-how");
    const row = make("div", "b-row"); row.setAttribute("aria-hidden", "true");
    const p = make("i", "b-p"); p.append(make("b", "b-s0"), make("b", "b-s3")); row.append(p);
    const word = make("div", "b-word"); word.append(make("p", "b-say", W.car), how); node.append(big, word, row);
    close(node, () => { how.textContent = me.room ? W.mine : ""; }, signal, "0px");
    return node;
  }

  // ----- New York: he has put the clicker down -----
  function clicker(signal) {
    const node = make("section", "b-count b-clicker");
    const press = make("button", "b-press"); press.type = "button"; press.setAttribute("aria-label", W.press);
    const reel = make("span", "b-reel");
    const show = v => reel.replaceChildren(...String(v).padStart(4, "0").split("").map(d => make("i", "", d)));
    let v = me.room || 0; let done = v > 0; let t = 0; show(v); press.append(reel);
    const say = make("p", "b-say", W.yours); say.setAttribute("role", "status");
    const word = x => W.words[x] || String(x);
    press.addEventListener("click", () => {
      if (done) { v = 0; done = false; }
      v = Math.min(9999, v + 1); show(v); clearTimeout(t); say.textContent = W.yours;
      node.classList.remove("b-down"); void node.offsetWidth; node.classList.add("b-down");
      try { navigator.vibrate?.(9); } catch { /* not every phone */ }
      t = after(2600, () => { done = true; me.room = v; save(); say.textContent = fill(W.off, { a: word(v), b: word(v + 1).toLowerCase() }); }, signal);
    }, { signal });
    node.append(press, say, make("p", "b-how", W.press));
    return node;
  }

  // ----- the glass that was paid for in Melbourne: every floor one step nearer to the beginning of the page -----
  function glass(n, box, signal) {
    // From the foot of the place upwards, a step nearer every two or three floors. Never in the closed drawer, never on the figure.
    const at = [".place", ".place", ".pair", ".pair", ".pair", ".bold-after", ".bold-after", ".bold-after", ".clips", ".clips", ".clips", ".clips"].slice(n - 2).concat(".bold-after", ".b-count", ".pair");
    const host = at.map(x => box.querySelector(x)).find(Boolean);
    host.classList.add("b-host");
    let words = W.glass[n];
    const node = make("div", `b-bar b-on-${host.classList[0]}`);
    const text = make("p", "b-tab", words[0]); text.setAttribute("role", "status");
    const b = make("button", "b-glass"); b.type = "button"; b.setAttribute("aria-label", W.glassName);
    b.append(make("i", "b-drink"), make("i", "b-rim")); b.style.setProperty("--full", `${Math.max(0, 62 - (n - 2) * 5.6)}%`);
    node.append(text, b); host.before(node);
    // Whoever has not met it before does not get told what they forgot.
    once(node, () => { if (!b.disabled && !me.seen.some(x => (n === 3 ? x === 2 : x > 1 && x < n))) { words = n === 2 ? words : W.paid; text.textContent = words[0]; } }, signal, 0);
    b.addEventListener("click", () => {
      if (!me.left.includes(n)) me.left.push(n);
      save(); text.textContent = words[1]; b.disabled = true; b.classList.add("b-off");
    }, { signal });
  }

  // ----- the letters: 24 pixels on the island, 15 at Waikiki (bold.css). He says so once, to whoever has walked it -----
  function letters(n, story, live) {
    const inner = story.firstElementChild?.matches("div:not(.dia)") ? story.firstElementChild : story;
    const strip = Boolean(story.closest(".over"));
    const line = (cls, text) => { const p = make("p", cls); const t = strip ? p.appendChild(make("span")) : p; t.textContent = text; return [p, t]; };
    if (n === 13) {
      const [p, t] = line("b-near", W.far); inner.append(p);
      live.read = () => { const from = me.seen.find(x => x < 13); t.textContent = from ? fill(W.near, { city: CITY[from] }) : W.far; };
    }
    if (n === 14) {
      inner.prepend(line("", W.lean)[0]);
      const river = [...inner.querySelectorAll("p")].find(p => p.textContent.startsWith("11:05"));
      if (river && !strip) { river.classList.add("b-wet"); river.append(make("i", "b-ring")); }
    }
  }

  // ----- gone for a while: the number was right -----
  function away(live, signal) {
    let left = 0;
    const rule = () => {
      const g = me.away.find(x => x.n === 4); if (!g) return;
      const p = [...document.querySelectorAll('.tr[data-n="4"] .nt p')].find(x => /^1\./.test(x.textContent)); if (!p || p.querySelector("s")) return;
      const t = p.querySelector("span") || p;
      t.replaceChildren(make("s", "", t.textContent), " ", make("b", "b-note", fill(W.off4, { m: some(W.min, g.m) })));
    };
    rule();
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) { left = Date.now(); return; }
      const n = Number(document.body.dataset.n); const ms = Date.now() - left;
      if (!left || ms < 6e4 || !(n > 0 && n < 14)) return;
      const old = me.away.find(x => x.n === n); const m = Math.round(ms / 6e4);
      if (old) old.m = Math.max(old.m, m); else me.away.push({ n, m });
      save(); live[n]?.gone?.(left, Date.now()); rule();
    }, { signal });
  }

  // ----- breakfast: all the same, his notes, and the goat -----
  function breakfast(place, put, signal) {
    const node = make("section", "b-count b-last");
    const big = make("p", "b-n");
    const table = make("button", "b-table"); table.type = "button"; table.setAttribute("aria-label", W.take);
    const say = make("p", "b-say", W.plates); say.setAttribute("role", "status");
    const word = make("div", "b-word"); word.append(say); node.append(big, word, table); put(node);
    const plate = (i, more = "") => { const p = make("i", "b-plate" + more); const b = make("b", `b-d${i % 4}`); b.style.rotate = `${(i * 137) % 360}deg`; p.append(b); return p; };
    const lay = () => {
      if (table.dataset.laid) return;
      const total = 2 * Math.max(1, floors(14).length) + 1;
      digits(big, total); table.replaceChildren(...Array.from({ length: total }, (_, i) => plate(i)));
      table.dataset.p = total < 4 ? 2 : total < 6 ? 3 : total < 16 ? 4 : 6; table.dataset.k = total < 9 ? 4 : total < 19 ? 6 : 8;
    };
    once(table, () => { lay(); table.dataset.laid = "1"; after(1600, () => table.append(plate(table.children.length, " b-new")), signal); }, signal, .5);
    table.addEventListener("click", e => {
      const all = [...table.children]; let best = all[all.length - 1];
      if (e.detail) { let d = 1e9; for (const p of all) { const r = p.getBoundingClientRect(); const x = Math.hypot(r.x + r.width / 2 - e.clientX, r.y + r.height / 2 - e.clientY); if (x < d) { d = x; best = p; } } }
      all.forEach(p => p.classList.toggle("b-egg", p === best)); say.textContent = W.egg;
    }, { signal });

    const notes = make("section", "b-notes");
    const list = make("ul");
    const only = make("p", "b-how", W.only);
    const goat = make("button", "b-goat", W.goat); goat.type = "button";
    const end = make("p", "b-say"); end.setAttribute("role", "status");
    notes.append(make("h2", "", W.notes), only, list, goat, end);
    const slot = place.querySelector(".bold"); if (slot) slot.append(notes); else node.after(notes);
    let eaten = false;
    const write = () => {
      if (eaten) return;
      list.replaceChildren();
      const line = (s, v = {}) => list.append(make("li", "", fill(s, v)));
      const walked = floors(14);
      line(W.n.came, { t: hour(me.came), city: CITY[me.seen[0] || 14] });
      if (walked.length > 1) line(W.n.floors, { n: walked.length });
      if (me.hid) line(me.hid === 1 ? W.n.hid1 : W.n.hid, { n: me.hid });
      if (me.two) line(W.n.two, { in: me.two.n ? fill(W.n.in, { city: CITY[me.two.n] }) : W.n.door, s: some(W.sec, me.two.s) });
      if (me.left.length) line(me.left.length === 1 ? W.n.glass1 : W.n.glass, { n: me.left.length });
      const g = [...me.away].sort((a, b) => b.m - a.m)[0];
      if (g) line(W.n.away, { m: some(W.min, g.m), city: CITY[g.n] });
      if (me.room) line(W.n.room, { n: String(me.room).padStart(4, "0") });
    };
    goat.addEventListener("click", () => {
      eaten = true; notes.style.minHeight = `${notes.offsetHeight}px`;
      me = fresh(1); off = true; try { localStorage.removeItem(KEY); } catch { /* nothing there */ }
      goat.disabled = true;
      const eat = () => {
        const li = list.lastElementChild;
        if (!li) { notes.querySelector("h2").remove(); only.remove(); goat.remove(); end.textContent = W.gone; end.tabIndex = -1; end.focus({ preventScroll: true }); return; }
        if (calm.matches) { li.remove(); eat(); return; }
        const text = li.textContent;
        if (text.length > 6) { li.textContent = text.slice(0, -Math.ceil(text.length / 4)); after(55, eat, signal); } else { li.remove(); after(120, eat, signal); }
      };
      eat();
    }, { signal });
    return { draw: () => { lay(); write(); } };
  }

  (window.sitePage || (init => init(new AbortController().signal)))(page);
})();
