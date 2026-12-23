// Whoever stays where he is learns that there is more: after three seconds on the first screen of a page or a night, after ten further down, a small painted arrow comes over the bar and
// dips with the beat, down, up, or both, as there is more. It goes with the first movement. A press moves the page by most of a screen. Keys and screen readers need nothing of this.
(() => {
  if (window.nightScroll) return;
  const rule = { top: 3, below: 10, more: .25, step: .82 }; // seconds; how much of a screen must be left; how far a press goes
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  const now = () => performance.now() / 1000;
  const root = document.documentElement;
  const box = document.createElement("div");
  box.className = "more-way";
  box.setAttribute("aria-hidden", "true");
  box.innerHTML = ["up", "down"].map(way => `<button type="button" tabindex="-1" class="${way}"><svg viewBox="0 0 24 24"><path d="M12 3.5v16M5 12.5l7 7 7-7"/></svg></button>`).join("");
  for (const button of box.children) {
    button.addEventListener("mousedown", event => event.preventDefault());
    button.addEventListener("click", () => scrollBy({ top: innerHeight * rule.step * (button.className === "up" ? -1 : 1), behavior: calm.matches ? "instant" : "smooth" }));
  }
  let rest = now(); // since when nothing moves
  let at = scrollY;
  let page = location.pathname;
  const hide = () => { box.classList.remove("on"); };
  const shown = node => { const r = node?.getBoundingClientRect(); return r && r.width && r.height && r.bottom > 0 && r.top < innerHeight && getComputedStyle(node).visibility !== "hidden" && Number(getComputedStyle(node).opacity) > .1 ? r : null; };
  // Something else has the screen, or already says the same (the sentence under the two buttons of the start).
  const busy = () => document.hidden || root.classList.contains("films") || Boolean(document.querySelector("dialog[open], .stage:not([hidden]), .ph-hint, .nb-lang[open], .gd-done")) || Boolean(window.nightNudge?.state().here)
    || Boolean(shown(document.querySelector(".gd-low")));
  // The first screen of a page or of a night: a large title stands in it.
  const first = () => scrollY < innerHeight * .6 || [...document.querySelectorAll("main h1, main h2")].some(h => parseFloat(getComputedStyle(h).fontSize) > 38 && shown(h));
  const moved = () => { rest = now(); hide(); };
  addEventListener("scroll", () => { if (Math.abs(scrollY - at) > 4) { at = scrollY; moved(); } }, { passive: true });
  for (const type of ["wheel", "touchmove", "resize"]) addEventListener(type, moved, { passive: true });
  setInterval(() => {
    if (location.pathname !== page) { page = location.pathname; at = scrollY; moved(); }
    if (busy()) { moved(); return; }
    if (box.classList.contains("on") || now() - rest < rule.top || (now() - rest < rule.below && !first())) return;
    const up = scrollY > innerHeight * rule.more;
    const down = root.scrollHeight - innerHeight - scrollY > innerHeight * rule.more;
    if (!up && !down) return;
    box.children[0].hidden = !up;
    box.children[1].hidden = !down;
    const low = [document.querySelector(".night-bar"), document.querySelector(".consent")].map(shown).filter(r => r && r.top < innerHeight && r.bottom > innerHeight * .6).map(r => r.top);
    box.style.bottom = `${Math.max(0, innerHeight - Math.min(innerHeight, ...low)) + 8}px`;
    if (!box.isConnected) document.body.append(box);
    void box.offsetWidth;
    box.classList.add("on");
  }, 250);
  window.nightScroll = { rule, on: () => box.classList.contains("on"), box };
})();
