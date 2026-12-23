// The points of a chart say what they are when somebody touches them, or walks along them with the arrow keys. Without this file everything is still there to read.
(() => {
  const wake = (plot) => {
    if (plot.dataset.awake) return;
    plot.dataset.awake = "1";
    const svg = plot.querySelector("svg");
    const points = [...plot.querySelectorAll(".x-pt")].sort((a, b) => a.dataset.x - b.dataset.x || b.dataset.y - a.dataset.y);
    if (!points.length) return;
    const say = document.createElement("p");
    say.className = "ch-say";
    say.setAttribute("aria-live", "polite");
    say.textContent = plot.dataset.hint;
    plot.after(say);
    for (const p of points) p.querySelector("title")?.remove(); // the line below says it already
    let now = -1;
    const show = (i) => {
      if (i === now) return;
      points[now]?.classList.remove("x-on");
      now = i;
      points[now].classList.add("x-on");
      say.textContent = points[now].dataset.say;
      plot.setAttribute("aria-valuenow", now + 1);
      plot.setAttribute("aria-valuetext", points[now].dataset.say);
    };
    const nearest = (e) => {
      const box = svg.getBoundingClientRect();
      let best = 0, far = Infinity;
      points.forEach((p, i) => {
        const d = Math.hypot(box.left + box.width * p.dataset.x / 100 - e.clientX, (box.top + +p.dataset.y - e.clientY) * 0.5);
        if (d < far) { far = d; best = i; }
      });
      show(best);
    };
    plot.addEventListener("pointermove", (e) => { if (e.pointerType === "mouse") nearest(e); });
    plot.addEventListener("click", nearest);
    plot.tabIndex = 0;
    plot.setAttribute("role", "slider");
    plot.setAttribute("aria-label", svg.getAttribute("aria-label"));
    plot.setAttribute("aria-valuemin", 1);
    plot.setAttribute("aria-valuemax", points.length);
    plot.setAttribute("aria-valuenow", 1);
    plot.setAttribute("aria-valuetext", plot.dataset.hint);
    plot.addEventListener("keydown", (e) => {
      const to = { ArrowRight: now + 1, ArrowUp: now + 1, ArrowLeft: now - 1, ArrowDown: now - 1, Home: 0, End: points.length - 1 }[e.key];
      if (to === undefined) return;
      e.preventDefault();
      e.stopPropagation(); // the night has its own arrow keys
      show(Math.max(0, Math.min(points.length - 1, to)));
    });
  };
  const all = () => document.querySelectorAll(".ch-plot").forEach(wake);
  all();
  // the night changes its pages without loading them anew
  new MutationObserver(all).observe(document.body, { childList: true, subtree: true });
})();
