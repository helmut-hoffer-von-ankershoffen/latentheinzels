// The machine of /about/: what flows goes one step on with every beat, the gears one tooth. While the music plays its clock counts the beats, otherwise the
// machine idles. It moves only while somebody sees it, and not at all for whoever wants less motion. A part lights its whole way and says what it really is; a press holds it, so that
// one can reach the links.
(() => {
  const still = matchMedia("(prefers-reduced-motion: reduce)");
  function machine(signal) {
    const box = document.querySelector(".ma");
    if (!box) return;
    const line = box.querySelector(".ma-say");
    const sheets = [...box.querySelectorAll(".ma-sheet")].map(sheet => {
      const moves = sheet.querySelector(".ma-moves");
      return { sheet, moves, gap: Number(moves.dataset.gap), flows: sheet.querySelectorAll(".fl"), turns: [...sheet.querySelectorAll("[data-turn]")].map(node => [node, Number(node.dataset.turn)]),
        lights: [...sheet.querySelectorAll("[data-blink]")], falls: [...sheet.querySelectorAll("[data-fall]")].map(node => [node, Number(node.dataset.fall)]),
        soft: [...sheet.querySelectorAll("[data-quiver]")].map(node => [node, node.dataset.quiver]) };
    });

    // ----- the beat -----
    const known = { at: 0, t: 0 };
    function beat(now) { // beats since the machine began, and how many seconds one lasts
      const film = window.night?.film;
      const at = film?.playing?.() ? film.place() : null;
      if (at === null || at === undefined) return [now / 1860, 1.86];
      const guess = known.at + (now - known.t) / 1000; // between two reports of the browser the clock goes on by itself
      let second = guess;
      if (Math.abs(guess - at) > .05 || now - known.t > 4000) { known.at = at; known.t = now; second = at; }
      const tracks = window.night.data().tracks;
      const track = tracks.findLast?.(each => each.at <= second) || tracks[0];
      const one = 60 / (track.bpm || 129);
      return [(second - track.at - track.first) / one, one];
    }
    let frame = 0;
    let seen = false;
    let last = null;
    let from = 0; // a jump in the music does not turn the machine back
    let before = null;
    const lazy = matchMedia("(max-width: 1099px), (pointer: coarse)");
    let skip = 0;
    function step(now) {
      frame = requestAnimationFrame(step);
      if (lazy.matches && (skip ^= 1)) return; // thirty pictures a second are enough on a phone
      const [count, one] = beat(now);
      const k = Math.floor(count);
      const part = Math.min(1, ((count - k) * one) / (one > 1 ? 1.86 : .3)); // a kick, then rest; idle it glides
      const eased = one > 1 ? part : 1 - (1 - part) ** 3;
      const far = k + eased;
      if (before === null || Math.abs(far - before) > 2) from += (before ?? far) - far;
      before = far;
      const place = Math.round((far + from) * 200) / 200;
      const { flows, turns, gap, lights, falls, soft } = sheets.find(each => each.sheet.offsetParent) || sheets[0];
      // The brain is the one soft thing in here: it quivers after the kick, and only breathes while nothing plays.
      const since = (count - k) * one;
      const shake = one > 1 ? Math.sin(now / 1100) * .3 : Math.exp(-since / .17) * Math.cos(since * 30);
      for (const [node, foot] of soft) node.setAttribute("transform", `translate(${foot}) scale(${(1 + .035 * shake).toFixed(4)} ${(1 - .05 * shake).toFixed(4)}) translate(${foot.replace(/-?[\d.]+/g, x => -x)})`);
      if (place === last) return;
      if (Math.floor(place) !== Math.floor(last ?? -1)) lights.forEach((node, i) => { const x = Math.sin((Math.floor(place) + 1) * 12.99 + i * 78.2) * 43758.5; node.style.opacity = x - Math.floor(x) < .45 ? ".2" : "1"; });
      const drop = place - Math.floor(place);
      for (const [node, deep] of falls) { node.setAttribute("transform", `translate(0 ${(drop * deep).toFixed(1)})`); node.style.opacity = String(Math.min(1, 3 - 3 * drop)); }
      last = place;
      const offset = String(-(place * gap) % (gap * 1000));
      for (const flow of flows) flow.style.strokeDashoffset = offset;
      for (const [node, turn] of turns) node.setAttribute("transform", `rotate(${((place * turn) % 360).toFixed(2)})`);
    }
    function run() {
      const go = seen && !still.matches && !document.hidden;
      if (go && !frame) frame = requestAnimationFrame(step);
      if (!go && frame) { cancelAnimationFrame(frame); frame = 0; }
    }
    const eye = new IntersectionObserver(entries => { seen = entries.at(-1).isIntersecting; run(); });
    eye.observe(box);
    document.addEventListener("visibilitychange", run, { signal });
    still.addEventListener("change", run, { signal });
    signal.addEventListener("abort", () => { eye.disconnect(); cancelAnimationFrame(frame); });

    // ----- a part, its way, and what it really is -----
    const more = box.querySelector(".ma-more");
    const now_ = box.querySelector(".ma-now");
    const close = box.querySelector(".ma-close");
    const list = box.querySelector(".ma-list");
    list.hidden = true;
    const notes = new Map([...list.querySelectorAll("[data-note]")].map(node => [node.dataset.note, { says: node.querySelector("p").textContent, real: node.querySelector(".ma-real") }]));
    const mouse = matchMedia("(hover: hover)").matches;
    for (const node of list.querySelectorAll(".ma-hold")) node.hidden = !mouse;
    const plain = `${line.textContent} ${mouse && innerWidth >= 1100 ? line.dataset.point : line.dataset.tap}`;
    line.textContent = plain;
    let held = null; // the part that was pressed stays lit
    let lit = null;
    // The words stand beneath the drawing. If that is outside of the window they come up to its lower edge, or to the upper one when the part itself is down there.
    function put() {
      more.style.transform = "";
      if (!lit) return;
      const free = innerHeight - (document.querySelector(".night-bar")?.offsetHeight || 0);
      const own = more.getBoundingClientRect();
      if (own.bottom <= free) return;
      const part = lit.getBoundingClientRect();
      const top = Math.max(0, box.getBoundingClientRect().top);
      const goal = part.bottom > free - own.height && part.top > top + own.height ? top : Math.max(top, free - own.height);
      more.style.transform = `translateY(${Math.round(Math.min(0, goal - own.top))}px)`;
    }
    function light(hot) {
      if (hot === lit && hot) return;
      lit = hot;
      for (const { sheet } of sheets) {
        const mine = hot && sheet.contains(hot);
        sheet.classList.toggle("lit", Boolean(mine));
        const edges = mine ? hot.dataset.on.split(" ") : [];
        const parts = mine ? hot.dataset.with.split(" ") : [];
        for (const node of sheet.querySelectorAll("[data-e]")) node.classList.toggle("on", edges.includes(node.dataset.e));
        for (const node of sheet.querySelectorAll("[data-p]")) node.classList.toggle("on", parts.includes(node.dataset.p));
      }
      const note = hot && notes.get(hot.dataset.hot);
      const words = note ? note.says : plain;
      if (line.textContent !== words) line.textContent = words;
      now_.replaceChildren(...(note ? [note.real] : []));
      more.classList.toggle("tells", Boolean(note));
      put();
    }
    function hold(hot, keys) {
      held = held === hot ? null : hot;
      for (const each of box.querySelectorAll(".hot")) each.setAttribute("aria-pressed", String(each === held));
      more.classList.toggle("held", Boolean(held));
      close.hidden = !held;
      light(held);
      put();
      if (held && keys) (now_.querySelector("a") || close).focus({ preventScroll: true });
    }
    function drop(back) {
      if (!held && !lit) return;
      const was = held || lit;
      const inside = more.contains(document.activeElement);
      if (held) hold(held); else light(null);
      if (back && inside) was.focus({ preventScroll: true });
    }
    for (const hot of box.querySelectorAll(".hot")) {
      hot.setAttribute("tabindex", "0");
      hot.setAttribute("role", "button");
      hot.setAttribute("aria-label", hot.dataset.name);
      hot.setAttribute("aria-pressed", "false");
      hot.addEventListener("pointerenter", event => { if (event.pointerType === "mouse" && !held) light(hot); }, { signal });
      hot.addEventListener("pointerleave", event => { if (event.pointerType === "mouse" && !held) light(null); }, { signal });
      hot.addEventListener("focus", () => { if (!held && hot.matches(":focus-visible")) light(hot); }, { signal });
      hot.addEventListener("blur", () => { if (!held) light(null); }, { signal });
      hot.addEventListener("click", () => hold(hot, false), { signal });
      hot.addEventListener("keydown", event => { if (event.key === "Enter" || event.key === " ") { event.preventDefault(); hold(hot, true); } }, { signal });
    }
    close.addEventListener("click", () => drop(true), { signal });
    document.addEventListener("keydown", event => { if (event.key === "Escape") drop(true); }, { signal });
    document.addEventListener("click", event => { if (held && !event.target.closest(".hot, .ma-more, .night-bar")) drop(false); }, { signal });
    for (const type of ["scroll", "resize"]) addEventListener(type, () => { if (lit) put(); }, { signal, passive: true });
  }
  (window.sitePage || (init => init(new AbortController().signal)))(machine);
})();
