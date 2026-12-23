// /about/: the sounds are one quiet button each; the raw take and the finished track change places in the middle of a bar. An answer that an address names stands open.
// Without this script the browser's own players stand there and every answer opens all the same.
(() => {
  function about(signal) {
    const page = document.querySelector(".mk");
    if (!page) return;
    const set = () => window.night?.film; // the player of the whole set (night.js)
    let on = null; // the group that plays
    let held = false; // the set waits for it
    const groups = [...page.querySelectorAll("[data-sound]")].map(box => ({ box, line: box.querySelector(".mk-run b"), buttons: [...box.querySelectorAll("button")], takes: [...box.querySelectorAll("audio")], i: 0 }));
    function show(group) {
      const plays = on === group;
      group.box.toggleAttribute("data-on", plays);
      group.buttons.forEach((button, i) => button.setAttribute("aria-pressed", String(plays && group.i === i)));
    }
    function rest(again) {
      const group = on;
      if (!group) return;
      on = null;
      for (const take of group.takes) take.pause();
      show(group);
      if (held && again) set()?.audio.play().catch(() => {});
      held = false;
    }
    function press(group, i) {
      if (on === group && group.i === i) { rest(true); return; }
      const swap = on === group;
      if (on && !swap) { const waits = held; rest(false); held = waits; }
      const take = group.takes[i];
      const before = group.takes[group.i];
      if (!on && set()?.playing()) { held = true; window.night.stop(); }
      if (before !== take) { take.currentTime = before.currentTime; before.pause(); }
      if (take.ended) take.currentTime = 0;
      on = group;
      group.i = i;
      for (const other of group.takes) if (other !== take && other.preload !== "auto") { other.preload = "auto"; other.load(); }
      take.play().catch(() => rest(true));
      show(group);
    }
    for (const group of groups) {
      group.takes.forEach((take, i) => {
        take.hidden = true;
        take.src = take.getAttribute("src"); // nav.js brings the page out of a parser, and there a player gives up its file
        group.buttons[i].hidden = false;
        group.buttons[i].addEventListener("click", () => press(group, i), { signal });
        take.addEventListener("timeupdate", () => { if (group.i === i && take.duration) group.line.style.transform = `scaleX(${take.currentTime / take.duration})`; }, { signal });
        take.addEventListener("ended", () => { for (const each of group.takes) each.currentTime = 0; group.line.style.transform = ""; if (on === group) rest(true); }, { signal });
      });
    }
    // One sound at a time: the set begins, this one ends.
    set()?.audio.addEventListener("play", () => { held = false; rest(false); }, { signal });
    signal.addEventListener("abort", () => rest(true));
    const named = () => { const row = location.hash.length > 1 && document.getElementById(decodeURIComponent(location.hash.slice(1))); if (row && row.matches?.(".mk details")) { row.open = true; row.scrollIntoView({ block: "start", behavior: "instant" }); } };
    addEventListener("hashchange", named, { signal });
    named();
    // Every section has an address of its own: it follows the reader, so that a copied or shared link opens where he is.
    const { parts = {}, base = "/", folder = "", pages = {} } = window.night || {};
    const home = `${base}${folder}${pages.about || ""}`;
    const title = window.night?.stops?.about?.[0] || document.title;
    let there = 0;
    const follow = () => {
      there = 0;
      if (!location.pathname.startsWith(home) || location.hash || document.querySelector("dialog[open]")) return;
      const line = innerHeight * .38;
      const now = scrollY < 40 ? "" : Object.keys(parts).filter(id => { const node = document.getElementById(id); return node && node.getBoundingClientRect().top <= line; }).pop() || "";
      const to = home + (now ? `${now}/` : "");
      if (to === location.pathname) return;
      history.replaceState(history.state, "", to);
      document.title = now ? parts[now] : title;
    };
    addEventListener("scroll", () => { clearTimeout(there); there = setTimeout(follow, 180); }, { signal, passive: true });
  }
  // The small faces under a finger: the first tap says the name, the second goes there, one elsewhere takes the name away. A mouse and the keyboard have it from the style sheet.
  function names(signal) {
    let finger = false;
    addEventListener("pointerdown", event => { finger = event.pointerType === "touch"; }, { signal, capture: true });
    addEventListener("click", event => {
      const face = event.target.closest?.(".mk-crowd > a");
      const said = face?.classList.contains("shows");
      for (const one of document.querySelectorAll(".mk-crowd > .shows")) if (one !== face) one.classList.remove("shows");
      if (!face || !finger || said) return;
      event.preventDefault();
      event.stopImmediatePropagation();
      face.classList.add("shows");
    }, { signal, capture: true });
  }
  // All hearts of the set, from the shared counter. While it does not answer, the block is not there.
  function hearts(signal) {
    const box = document.querySelector(".mk-hearts");
    if (!box) return;
    const show = () => { const n = window.night?.hearts?.() || 0; box.hidden = !n; box.querySelector("b").textContent = n.toLocaleString(document.documentElement.lang); };
    addEventListener("night:counts", show, { signal });
    show();
  }
  (window.sitePage || (init => init(new AbortController().signal)))(signal => { about(signal); hearts(signal); names(signal); });
})();
