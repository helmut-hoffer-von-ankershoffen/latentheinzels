// The line of the whole set, one bar to seek in: a click, a tap or a drag lands at that very second; its fourteen parts are seen as fine gaps, and the start of
// a track catches gently. The movie has it (watch.js), and the bar at the foot of every page (simple.js).
window.nightSeek = (bar, { at, seek, signal, gentle = false, moves = () => {} }) => {
  const night = window.night;
  const parts = [...bar.querySelectorAll("i")];
  const [knob, tip] = [".wt-knob", ".wt-tip"].map(css => bar.querySelector(css));
  const listen = (type, act) => bar.addEventListener(type, act, { signal });
  const tracks = () => night.data().tracks;
  const length = () => night.data().set.length;
  const span = i => [tracks()[i].at, tracks()[i + 1]?.at ?? length()];
  const indexOf = second => tracks().reduce((last, track, i) => (track.at <= second + .05 ? i : last), 0);
  const title = second => { const track = tracks()[indexOf(second)]; return `${track.title} ${night.clock(second - track.at)}`; };
  const xOf = second => { const i = indexOf(second); const [a, b] = span(i); return parts[i].offsetLeft + parts[i].offsetWidth * Math.min(1, (second - a) / (b - a)); };
  let aim = null; // the second under the finger while it is down
  let waits = null; // a finger that may still want to scroll
  function under(x) {
    const left = x - bar.getBoundingClientRect().left;
    let i = 0;
    parts.forEach((part, k) => { if (left >= part.offsetLeft - 1) i = k; });
    for (const k of [i, i + 1]) if (parts[k] && Math.abs(left - parts[k].offsetLeft) <= 6) return tracks()[k].at;
    const [a, b] = span(i);
    return Math.min(length() - 2, a + (b - a) * Math.max(0, Math.min(1, (left - parts[i].offsetLeft) / parts[i].offsetWidth)));
  }
  function tick() {
    const now = at();
    const seen = aim ?? now;
    parts.forEach((part, i) => {
      const [a, b] = span(i);
      if (!part.style.flexGrow) part.style.flexGrow = String(b - a);
      part.firstElementChild.style.transform = `scaleX(${Math.max(0, Math.min(1, (seen - a) / (b - a)))})`;
    });
    knob.style.left = `${xOf(seen)}px`;
    bar.setAttribute("aria-valuenow", String(Math.floor(now)));
    const track = tracks()[indexOf(now)];
    bar.setAttribute("aria-valuetext", `${track.title}, ${night.clock(now - track.at)}`);
    moves(seen);
  }
  function point(second, down) {
    tip.textContent = title(second);
    const half = tip.offsetWidth / 2;
    const edge = bar.getBoundingClientRect();
    tip.style.left = `${Math.max(half + 6 - edge.left, Math.min(innerWidth - 6 - edge.left - half, xOf(second)))}px`;
    bar.classList.toggle("held", down);
    bar.classList.add("shows");
    if (down) { aim = second; tick(); }
  }
  const leave = () => { aim = null; waits = null; bar.classList.remove("held", "shows"); };
  // Where the finger was, the note on where the music is may stand now: the click that follows a tap is not for it.
  const swallow = event => { event.preventDefault(); event.stopImmediatePropagation(); };
  const land = (second, touch) => {
    leave();
    if (touch) { addEventListener("click", swallow, { capture: true, once: true }); setTimeout(() => removeEventListener("click", swallow, true), 450); }
    seek(second);
    tick();
  };
  listen("pointerdown", event => {
    if (event.button) return;
    // On a page a finger that goes up or down scrolls, one that goes across seeks.
    if (gentle && event.pointerType !== "mouse") { waits = { x: event.clientX, y: event.clientY }; return; }
    event.preventDefault();
    bar.setPointerCapture(event.pointerId);
    point(under(event.clientX), true);
  });
  listen("pointermove", event => {
    if (waits && Math.abs(event.clientX - waits.x) > 6) { waits = null; bar.setPointerCapture(event.pointerId); aim = under(event.clientX); }
    if (aim !== null || (event.pointerType === "mouse" && !waits)) point(under(event.clientX), aim !== null);
  });
  listen("pointerup", event => { if (waits) { if (Math.abs(event.clientY - waits.y) < 10) land(under(event.clientX), true); else leave(); } else if (aim !== null) land(aim, event.pointerType !== "mouse"); });
  listen("pointercancel", () => { leave(); tick(); });
  listen("pointerleave", () => { if (aim === null) leave(); });
  listen("keydown", event => {
    const now = at();
    const wide = event.shiftKey ? 30 : 5;
    const i = indexOf(now);
    const goal = { ArrowRight: now + wide, ArrowLeft: now - wide, ArrowUp: now + wide, ArrowDown: now - wide, PageUp: tracks()[Math.min(13, i + 1)].at, PageDown: tracks()[Math.max(0, i - 1)].at, Home: 0, End: tracks()[13].at }[event.key];
    if (goal === undefined) return;
    event.preventDefault();
    event.stopPropagation();
    seek(Math.max(0, Math.min(length() - 2, goal)));
    tick();
  });
  return tick;
};
