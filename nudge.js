// No music plays: by chance, now and then, somebody points to the play button. Mostly it is Guardrail's own hand, with the leather at its wrist, which comes over the edge of the
// bar and taps the air with 129 beats a minute; at times one of the band's small people, who floats in along the bar with an arrow. "There is music to this." A press on either
// is a press on Play, the cross sends them away for this visit. Whoever stopped the music himself is asked later and more rarely. Nothing is stored. Screen readers have the
// button itself.
(() => {
  if (window.nightNudge) return;
  const WORDS = { en: ["There is music to this.", "Send him away"], de: ["Dazu gibt es Musik.", "Wegschicken"], fr: ["Il y a une musique pour ça.", "Le renvoyer"], zh: ["这里有配乐。", "让他离开"] };
  const WHO = [["plate", 308, "right"], ["glass", 190, "below"], ["broom", 211, "right"]]; // the small ones: the figure, its width at a height of 360, where it comes from
  const FROM = ["above", "along", "corner"]; // where the hand comes from: above, along the bar, below the window's left corner
  // Seconds, from and to: chance picks between them. How often the hand comes, and how often it errs at first. A test may change them.
  const rule = { fresh: { first: [8, 15], between: [30, 70] }, paused: { first: [45, 80], between: [90, 180] }, stay: 8, rest: 1, free: 1.5, hand: 2 / 3, errs: 1 / 5, taps: [2, 4], who: null, from: null };
  const between = ([a, b]) => a + Math.random() * (b - a);
  const one = list => list[Math.floor(Math.random() * list.length)];
  const BEAT = 60 / 129;
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  const $ = (selector, from = document) => from.querySelector(selector);
  const now = () => performance.now() / 1000;
  let times = 0;
  let heard = false; // music has played in this visit
  let plays = false;
  let away = false; // the cross
  let next = now() + between(rule.fresh.first); // not before this moment
  let before = ""; // who came last, and from where
  let taken = now(); // when something else last had the screen
  let moved = -Infinity;
  let here = null; // {box, until, from}: he is on the screen

  const seen = node => { const r = node?.getBoundingClientRect(); return r && r.width && r.height ? r : null; };
  // The triangle he points to, wherever the bar has it at this moment; on the smallest phones the button has none.
  const mark = () => ["nb-play .mark", "nb-mini .mark", "nb-play", "nb-mini"].map(css => seen($(`.night-bar .${css}`))).find(r => r && r.top < innerHeight && r.bottom <= innerHeight + 1);
  // Something else has the screen: the movie, a window, a menu or a photograph, "Take a picture", or Guardrail, who holds out his earplugs at the start (choose.js says so).
  const busy = () => document.hidden || Boolean(window.nightHands?.()) || Boolean($("dialog[open], .stage:not([hidden]), .ph-hint, .nb-lang[open], .gd-done")) || !mark();
  // The question about Analytics may stand meanwhile. Whoever comes stands over it, but never on something in it that can be pressed.
  const asked = () => [...document.querySelectorAll(".consent :is(button, a)")].map(seen).filter(Boolean);
  const meets = (a, b) => a.left < b.right + 6 && a.right > b.left - 6 && a.top < b.bottom + 6 && a.bottom > b.top - 6;

  function build(who) {
    const [say, off] = WORDS[document.documentElement.lang.slice(0, 2)] || WORDS.en;
    const box = document.createElement("div");
    box.className = "nudge";
    box.setAttribute("aria-hidden", "true");
    const cross = `<button type="button" class="nu-off" tabindex="-1" title="${off}"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></svg></button>`;
    if (who.hand) {
      box.classList.add("hand", who.from);
      box.classList.toggle("errs", who.errs);
      box.innerHTML = `<span class="nu-way"><span class="nu-aim"><button type="button" class="nu-go nu-point" tabindex="-1"><img alt="" width="420" height="401"></button></span></span><span class="nu-say"><button type="button" class="nu-go" tabindex="-1">${say}</button>${cross}</span>`;
    } else box.innerHTML = `<svg class="nu-arrow" viewBox="0 0 40 52"><path d="M37 9C22 8 11 17 10 42M2.5 33.5 10 43.5l8.5-9"/><path d="M37 9C22 8 11 17 10 42M2.5 33.5 10 43.5l8.5-9"/></svg>
      <span class="nu-lane"><span class="nu-way"><span class="nu-nod"><img alt="" width="${who.width}" height="360"></span></span></span><span class="nu-say">${say}</span>
      <button type="button" class="nu-go" tabindex="-1"></button>${cross}`;
    $("img", box).src = window.night.asset(who.hand ? "/assets/choose/point.webp" : `/assets/night/art/fig-${who.name}.webp`);
    for (const button of box.querySelectorAll("button")) button.addEventListener("mousedown", event => event.preventDefault()); // what has the focus keeps it
    for (const go of box.querySelectorAll(".nu-go")) go.addEventListener("click", () => { leave(); $(".night-bar .nb-play").click(); }); // the very button he points to
    $(".nu-off", box).addEventListener("click", () => { away = true; leave(); });
    return box;
  }
  // The fingertip stands about 14 pixels from the triangle, up and to the right of it, so that the finger lies over the bar's upper edge and on none of its words.
  function hold(box, triangle, camera) {
    const plain = triangle.width > 60; // the smallest phones have no triangle
    const x = plain ? triangle.left + 34 : triangle.left + triangle.width / 2 + 9;
    const y = plain ? triangle.top + 6 : triangle.top - 11;
    box.style.left = `${x}px`;
    box.style.top = `${y}px`;
    const low = y - parseFloat(getComputedStyle(box).getPropertyValue("--big")) * .66; // the lower edge of the words: as a rule they stand above the camera
    box.style.setProperty("--room", `${(camera && camera.top < low + 2 ? camera.right - 60 : innerWidth - 12) - x}px`);
  }
  // On the upper edge of the bar, the arrow over the triangle; to the right as far as the camera. Where the button is on the right, all of it the other way round.
  function stand() {
    const [triangle, bar] = [mark(), $(".night-bar").getBoundingClientRect()];
    if (!triangle) return;
    const camera = [...document.querySelectorAll(".ph-cam")].map(seen).find(r => r && r.bottom > bar.top - 80 && r.top < bar.top);
    if (here.who.hand) { hold(here.box, triangle, camera); return; }
    let at = triangle.width > 60 ? triangle.left + 20 : triangle.left + triangle.width / 2;
    const turned = at > innerWidth * .55;
    if (turned && camera) at = Math.min(at, camera.right - 66);
    const side = turned ? Math.max(0, innerWidth - at - 10) : Math.max(0, at - 10);
    const free = turned ? innerWidth - side : (camera ? camera.right - 48 : innerWidth) - side; // the camera beats, its right edge stands
    here.box.classList.toggle("turned", turned);
    const style = { left: turned ? "auto" : `${side}px`, right: turned ? `${side}px` : "auto", bottom: `${innerHeight - bar.top}px`, "--room": `${free - 12}px` };
    for (const [key, value] of Object.entries(style)) here.box.style.setProperty(key, value);
  }
  // By chance, but never the same twice in a row: the hand comes back from another side, a small one is another one.
  function pick() {
    const hand = { hand: true, errs: Math.random() < rule.errs && !calm.matches, taps: Math.round(between([rule.taps[0] - .49, rule.taps[1] + .49])) };
    if (rule.who ? rule.who === "hand" : Math.random() < rule.hand || asked().length) return { ...hand, from: rule.from || one(FROM.filter(from => from !== before)) }; // over the question only the hand has room
    const [name, width, from] = one(WHO.filter(([each]) => each !== before));
    return { name, width, from };
  }
  // So many taps to the beat, then three beats of rest.
  function tap(box, taps) {
    if (calm.matches) return;
    const beats = taps + 3;
    const keys = [];
    for (let i = 0; i < taps; i++) keys.push({ offset: i / beats, transform: "none", easing: "cubic-bezier(.4, 0, 1, .7)" }, { offset: (i + .38) / beats, transform: "translate(-6px, 8px) rotate(-2.5deg)", easing: "cubic-bezier(0, .5, .4, 1)" });
    keys.push({ offset: taps / beats, transform: "none" }, { offset: 1, transform: "none" });
    $(".nu-point", box).animate(keys, { duration: beats * BEAT * 1000, iterations: Infinity });
  }
  async function come() {
    const who = pick();
    const box = build(who);
    here = { box, who, until: Infinity, from: scrollY };
    await $("img", box).decode().catch(() => {});
    if (here?.box !== box) return;
    if (window.night.playing() || away || busy() || !$("img", box).naturalWidth) { here = null; return; }
    if (!who.hand) box.classList.add(who.from);
    document.body.append(box);
    stand();
    const [, ...parts] = [box, ...box.querySelectorAll(who.hand ? ".nu-aim, .nu-say" : ".nu-say")];
    if (asked().some(each => parts.some(part => meets(place(part, box), each)))) { box.remove(); here = null; next = now() + 3; return; } // it waits until the question is answered
    times += 1;
    before = who.hand ? who.from : who.name;
    void box.offsetWidth;
    box.classList.add("on");
    let arrives = calm.matches ? 0 : 1.7; // the way takes 1.7 seconds
    if (who.hand) {
      const there = () => { if (here?.box !== box) return; box.classList.add("there"); tap(box, who.taps); };
      if (who.errs) { setTimeout(() => box.classList.remove("errs"), (arrives + .7) * 1000); arrives += 1.4; }
      if (arrives) setTimeout(there, arrives * 1000); else there();
    }
    here.until = now() + rule.stay + arrives;
  }
  // Where a part of the hand will be once it has come: without the way it still has to go.
  function place(part, box) {
    const way = $(".nu-way", box);
    const kept = way.style.cssText;
    const errs = box.classList.contains("errs");
    way.style.transition = "none"; way.style.transform = "none"; box.classList.remove("errs");
    const { left, top, right, bottom } = part.firstElementChild && part.matches(".nu-aim") ? part.firstElementChild.getBoundingClientRect() : part.getBoundingClientRect();
    way.style.cssText = kept; box.classList.toggle("errs", errs);
    return { left, top, right, bottom };
  }
  function leave(at_once) { // the way he came; at once where something else opens
    if (!here) return;
    const { box } = here;
    here = null;
    next = now() + between(rule[heard ? "paused" : "fresh"].between);
    if (calm.matches || at_once) { box.remove(); return; }
    box.classList.remove("on", "there");
    setTimeout(() => box.remove(), 1500);
  }
  addEventListener("scroll", () => { moved = now(); if (here?.box.isConnected) stand(); }, { passive: true });
  setInterval(() => {
    if (!window.night?.film) return;
    const playing = window.night.playing();
    if (playing) { heard = true; plays = true; } else if (plays) { plays = false; next = now() + between(rule.paused.first); } // stopped by the visitor, or at its end
    if (busy()) taken = now();
    if (here) {
      if (here.until === Infinity) return;
      if (busy()) leave(true);
      else if (playing || !here.box.isConnected || now() > here.until || Math.abs(scrollY - here.from) > innerHeight * 1.5) leave();
      else if (asked().some(each => [...here.box.querySelectorAll(".nu-point, .nu-say")].some(part => meets(part.getBoundingClientRect(), each)))) leave(); // the question came later
      else stand();
      return;
    }
    if (playing || away || now() < next || now() - moved < rule.rest || now() - taken < rule.free) return;
    come();
  }, 250);

  window.nightNudge = { rule, soon: () => { next = 0; }, pick, state: () => ({ times, heard, away, here: Boolean(here), in: Math.round((next - now()) * 10) / 10, who: here && { ...here.who } }) };
})();
