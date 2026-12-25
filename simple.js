// The two nights of the calm page that move. Melbourne: a bill comes out of its slot. Tokyo: a dancer made of nothing but knees; the thumb is the step.
// The page learns the reader's own rhythm of scrolling, does it as well, does it better, shows it to another one, and needs nobody any more. Then the floor follows the thumb, late, together.
// It only listens to the scrolling and never touches it. The rhythm stays in this script's memory and is gone with the page.
(() => {
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  const CARD = ["#ff7a3c", "#5ecdf2", "#ece81a", "#c9a2ee", "#b7e02a", "#ff74c8", "#ffb84d", "#8fb4ff"];
  const WHITE = "#f7f4ff"; const VIOLET = "#7a1cf0"; const PALE = "#b98cff"; const RED = "#e02434"; const COAT = "#403b4a";
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const mix = (a, b, t) => a + (b - a) * t;

  // ----- the thumb: every 270 pixels of the page are one bend of the knees. What is kept: the last seconds of it, without the long pauses -----
  const STEP = 270; const depth = y => .5 - .5 * Math.cos((2 * Math.PI * y) / STEP);
  let trace = []; let clock = 0; let lastAt = 0; let lastY = 0;
  addEventListener("scroll", () => {
    const now = performance.now(); const y = scrollY;
    if (Math.abs(y - lastY) > 2600) { lastY = y; lastAt = now; return; } // a jump, no step
    clock += Math.min(now - lastAt, 620); lastAt = now; lastY = y;
    trace.push({ t: clock, d: depth(y) });
    while (trace.length > 2 && clock - trace[0].t > 6500) trace.shift();
  }, { passive: true });
  function learned() { // the reader's dance as it was: times and depths; if there is too little of it, a plain one at the speed of the set
    const long = trace.length > 24 ? trace[trace.length - 1].t - trace[0].t : 0;
    if (long < 1500) { const beat = 60000 / 129 * 2; return { plain: true, long: beat * 4, at: t => .5 - .5 * Math.cos((2 * Math.PI * t) / beat), hits: [.5, 1.5, 2.5, 3.5].map(x => x * beat) }; }
    const from = trace[0].t; const points = trace.map(p => ({ t: p.t - from, d: p.d })); const hits = [];
    for (let i = 1; i < points.length - 1; i++) if (points[i].d > .72 && points[i].d >= points[i - 1].d && points[i].d > points[i + 1].d && (!hits.length || points[i].t - hits[hits.length - 1] > 90)) hits.push(points[i].t);
    const total = long + 420;
    const at = t => { t %= total; let a = 0; let b = points.length - 1; if (t >= points[b].t) return points[b].d * (1 - (t - points[b].t) / 420); while (b - a > 1) { const m = (a + b) >> 1; if (points[m].t <= t) a = m; else b = m; } const k = (t - points[a].t) / Math.max(1, points[b].t - points[a].t); return mix(points[a].d, points[b].d, k); };
    return { long: total, at, hits: hits.length > 1 ? hits : [total * .3, total * .7] };
  }
  // The same rhythm, only better: every hit on time and all the way down, a small one between two, the heel comes up.
  function better(dance, t) {
    t %= dance.long; let d = .06; let heel = 0; let side = 0;
    const { hits } = dance;
    for (let i = 0; i < hits.length; i++) {
      const next = hits[i + 1] ?? hits[0] + dance.long; const gap = next - hits[i]; const w = Math.min(230, gap * .5);
      const x = (t - hits[i]) / w; if (Math.abs(x) < 1) { const b = .5 + .5 * Math.cos(Math.PI * x); d = Math.max(d, b * 1.04); side += (i % 2 ? 1 : -1) * b; }
      if (gap > 380) { const y = (t - hits[i] - gap / 2) / (w * .7); if (Math.abs(y) < 1) { const b = .5 + .5 * Math.cos(Math.PI * y); d = Math.max(d, b * .5); heel = Math.max(heel, b); } }
    }
    return { d, heel, side };
  }

  // ----- a dancer: wide trousers and canvas shoes, and nothing above the belt. facing: 0 to us, -1 or 1 to the side -----
  const DARK = [8, 6, 12]; const hex = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
  const tone = new Map(); // a colour, k of the way into the dark
  const shade = (c, k) => { const q = Math.round(k * 20); const key = c + q; if (!tone.has(key)) tone.set(key, `rgb(${hex(c).map((v, i) => Math.round(mix(v, DARK[i], q / 20))).join(" ")})`); return tone.get(key); };
  function shoe(g, x, floor, dir, size, colour, dim, roll) { // the heel comes up, the toe stays
    const u = size * dir; g.save(); g.translate(x + .2 * u, floor); g.rotate(dir * roll); g.translate(-.2 * u, 0);
    g.fillStyle = shade(colour, dim); g.beginPath(); g.moveTo(-.082 * u, -.02 * size); g.lineTo(-.088 * u, -.135 * size); g.lineTo(.062 * u, -.14 * size); g.quadraticCurveTo(.085 * u, -.092 * size, .15 * u, -.082 * size); g.quadraticCurveTo(.222 * u, -.068 * size, .218 * u, -.02 * size); g.fill();
    g.fillStyle = shade("#f7f4ff", dim); g.fillRect(Math.min(-.092 * u, .226 * u), -.034 * size, .318 * size, .034 * size);
    if (size > 90) { g.beginPath(); g.moveTo(.158 * u, -.03 * size); g.quadraticCurveTo(.16 * u, -.066 * size, .19 * u, -.072 * size); g.quadraticCurveTo(.222 * u, -.06 * size, .22 * u, -.03 * size); g.fill(); g.strokeStyle = g.fillStyle; g.lineWidth = size * .011; g.beginPath(); for (const i of [0, 1, 2]) { g.moveTo((.062 + i * .027) * u, (-.122 + i * .016) * size); g.lineTo((.094 + i * .027) * u, (-.086 + i * .008) * size); } g.stroke(); }
    g.restore();
  }
  function legs(g, x, floor, size, colour, { d = 0, heel = 0, side = 0, facing = 0, dim = 0, shoes = "#f7f4ff", wide = 1 } = {}) {
    const L = size * .425; const hip = floor - size * (.93 - .30 * d); const mid = x + side * size * .03 + (facing ? -facing * size * .06 * d : 0); const T = size * .098 * wide; const cloth = shade(colour, dim); const line = shade(colour, Math.min(1, dim + .62)); const fine = size > 90;
    const top = hip - size * .12; const a = size * (facing ? .088 : .118) * wide; const lean = facing * size * .02 * d;
    for (const s of facing ? [-facing, facing] : [-1, 1]) {
      const hx = mid + s * size * (facing ? .008 : .062); const fx = x + s * size * (facing ? .1 : .15 + .035 * d); const lift = heel * size * .075 * (s > 0 ? 1 : .3); const fy = floor - size * .085 - lift; const out = facing || s;
      const dx = fx - hx; const dy = fy - hip; const len = Math.min(Math.hypot(dx, dy), L * 1.99); const h = Math.sqrt(Math.max(0, L * L - (len / 2) ** 2)); const nx = (dy / len) * out; const ny = (-dx / len) * out; const kx = hx + dx / 2 + nx * h; const ky = hip + dy / 2 + ny * h;
      shoe(g, fx, floor, out, size, shoes, dim, (lift / size) * 4.6);
      const n = (ax, ay, bx, by) => { const l = Math.hypot(bx - ax, by - ay) || 1; return [-(by - ay) / l, (bx - ax) / l]; }; const [ux, uy] = n(hx, hip, kx, ky); const [vx, vy] = n(kx, ky, fx, fy); const K = T * .74; const M = T * .98; // thigh, knee, hem: wide trousers
      g.fillStyle = cloth; g.beginPath(); g.moveTo(hx + ux * T, hip + uy * T); g.lineTo(kx + ux * K, ky + uy * K); g.lineTo(kx - ux * K, ky - uy * K); g.lineTo(hx - ux * T, hip - uy * T); g.fill();
      g.beginPath(); g.arc(kx, ky, K, 0, 7); g.fill();
      g.beginPath(); g.moveTo(kx + vx * K, ky + vy * K); g.lineTo(fx + vx * M, fy + vy * M); g.lineTo(fx - vx * M, fy - vy * M); g.lineTo(kx - vx * K, ky - vy * K); g.fill();
      if (fine) { // the folds behind the knee, the pocket on the thigh, the hem
        const inn = -Math.sign(ux * nx + uy * ny) || 1; g.strokeStyle = line; g.lineWidth = Math.max(1, size * .011); g.lineCap = "round"; g.beginPath();
        for (const [q, len_] of [[.0, 1.15], [.11, .8], [-.11, .7]]) { const px = q < 0 ? kx + (hx - kx) * -q * 1.6 : kx + (fx - kx) * q * 1.6; const py = q < 0 ? ky + (hip - ky) * -q * 1.6 : ky + (fy - ky) * q * 1.6; g.moveTo(px + ux * K * inn * .96, py + uy * K * inn * .96); g.lineTo(px + ux * K * inn * (.96 - len_), py + uy * K * inn * (.96 - len_)); }
        const at = (p, w) => [mix(hx, kx, p) + ux * w * inn * -1, mix(hip, ky, p) + uy * w * inn * -1]; const [p1, p2, p3, p4] = [at(.4, T * .82), at(.4, T * .1), at(.74, T * .05), at(.74, T * .74)]; g.moveTo(...p1); g.lineTo(...p2); g.lineTo(...p3); g.lineTo(...p4); g.moveTo(...at(.5, T * .79)); g.lineTo(...at(.5, T * .09));
        g.moveTo(fx + vx * M * .95 + (kx - fx) * .1, fy + vy * M * .95 + (ky - fy) * .1); g.lineTo(fx - vx * M * .95 + (kx - fx) * .1, fy - vy * M * .95 + (ky - fy) * .1); g.stroke();
      }
    }
    g.fillStyle = cloth; g.beginPath(); g.moveTo(mid - a + lean, top); g.lineTo(mid + a + lean, top); g.lineTo(mid + a * (facing ? 1.2 : 1.42), hip - T * .1); g.lineTo(mid + a * (facing ? 1.15 : 1.3), hip + T * .5); if (!facing) g.lineTo(mid, hip + size * .13); g.lineTo(mid - a * (facing ? 1.15 : 1.3), hip + T * .5); g.lineTo(mid - a * (facing ? 1.2 : 1.42), hip - T * .1); g.closePath(); g.fill();
    if (fine) { g.strokeStyle = line; g.lineWidth = Math.max(1, size * .011); g.beginPath(); g.moveTo(mid - a * 1.03 + lean, top + size * .042); g.lineTo(mid + a * 1.03 + lean, top + size * .042); if (!facing) { g.moveTo(mid, top + size * .042); g.lineTo(mid, hip + size * .1); } g.stroke(); }
  }

  function tokyo(signal) {
    const place = document.querySelector(".tr.knees"); const box = place?.querySelector(".kn"); const canvas = box?.querySelector("canvas");
    if (!canvas) return;
    place.classList.add("moves");
    const steps = [...box.querySelectorAll(".k")]; const g = canvas.getContext("2d"); let W = 0; let H = 0; let bar = 60; let seen = false; let raf = 0;
    // Whoever is very big does not fit on the floor: the rest of him stands behind the words, up to the edge of the screen and past it.
    const high = document.createElement("div"); high.className = "high"; high.setAttribute("aria-hidden", "true"); const upper = document.createElement("canvas"); high.append(upper); box.prepend(high);
    function him() {
      const w = W * .2; const x = W * .74; const h = Math.max(0, innerHeight - H) + 2; const k = Math.min(2, devicePixelRatio || 1); upper.width = Math.round(W * k); upper.height = Math.round(h * k); upper.style.height = `${h}px`; const u = upper.getContext("2d"); u.scale(k, k);
      const shape = (c, ...p) => { u.fillStyle = c; u.beginPath(); p.forEach(([a, b], i) => (i ? u.lineTo(a, b) : u.moveTo(a, b))); u.fill(); };
      shape(COAT, [x - w * 1.5, 0], [x + w * 1.5, 0], [x + w * 1.25, h + 1], [x - w * 1.25, h + 1]);
      const y = Math.max(w * .56, h - w * 1.85); // the camera on his chest, on its strap, and both hands at it
      u.strokeStyle = "#0b0810"; u.lineWidth = w * .085; u.beginPath(); for (const s of [-1, 1]) { u.moveTo(x + s * w * .52, y - w * .2); u.lineTo(x + s * w * .16, y - w * 2.6); } u.stroke();
      for (const s of [-1, 1]) { shape("#575064", [x + s * w * 1.5, 0], [x + s * w * 1.02, 0], [x + s * w * 1.0, y - w * .1], [x + s * w * .62, y + w * .12], [x + s * w * .74, y + w * .62], [x + s * w * 1.5, y + w * .34]); shape("#c79a5e", [x + s * w * .50, y - w * .16], [x + s * w * .82, y - w * .12], [x + s * w * .88, y + w * .42], [x + s * w * .5, y + w * .46]); }
      u.fillStyle = "#0b0810"; u.fillRect(x - w * .58, y - w * .3, w * 1.16, w * .74); u.fillStyle = "#cfc8de"; u.fillRect(x - w * .58, y - w * .3, w * 1.16, w * .17); u.fillRect(x - w * .2, y - w * .44, w * .4, w * .16);
      const ring = (r, c) => { u.fillStyle = c; u.beginPath(); u.arc(x, y + w * .12, w * r, 0, 7); u.fill(); }; ring(.31, "#cfc8de"); ring(.25, "#0b0810"); ring(.17, "#3a0f86"); u.fillStyle = "#f7f4ff"; u.beginPath(); u.arc(x - w * .06, y + w * .05, w * .045, 0, 7); u.fill();
    }
    const size = () => { const r = canvas.getBoundingClientRect(); const k = Math.min(2, devicePixelRatio || 1); W = r.width; H = r.height; canvas.width = Math.round(W * k); canvas.height = Math.round(H * k); g.setTransform(k, 0, 0, k, 0, 0); bar = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--bar")) || 60; him(); draw(); };
    const which = () => { const line = innerHeight * .15; let n = 0; for (const s of steps) if (s.getBoundingClientRect().top <= line) n = Number(s.dataset.k); return n; };
    const now = { me: .5, meSize: 1, it: 1.5, two: 2.2, beside: -.4, floor: 0, zoom: 1, big: 0, turned: 0, itSize: .64 };
    const goals = [
      { me: .5, meSize: 1, it: 1.5, two: 2.2, itSize: .64 }, { me: .26, meSize: .64, it: .745, two: 2.2, itSize: .64 }, { me: .2, meSize: .5, it: .69, two: 2.2, itSize: .78 }, { me: .12, meSize: .3, it: .47, two: .86, turned: 1, itSize: .66 },
      { me: .27, meSize: .64, it: 1.6, two: 2.4, beside: .74, itSize: .6 }, { me: .5, meSize: .62, it: 1.8, two: 2.6, beside: .72, floor: 1 }, { me: .5, meSize: .62, it: 1.8, two: 2.6, beside: .72, floor: 1, zoom: .34 }, { me: .5, meSize: .62, it: 1.8, two: 2.6, beside: .72, floor: 1, zoom: .34, big: 1 }, { me: .5, meSize: .62, it: 1.8, two: 2.6, beside: .72, floor: 1, zoom: .34, big: 1 },
    ];
    let dance = learned(); let began = 0; let step = 0; let photo = null; const past = []; let when = 0;
    const late = ms => { for (let i = past.length - 1; i >= 0; i--) if (past[i].t <= when - ms) return past[i].d; return past[0]?.d ?? 0; };
    function change(n) {
      if (n >= 1 && step < 1) { dance = learned(); began = performance.now(); }
      if (n >= 7 && (!photo || step < 7)) develop();
      place.classList.toggle("leaves", n >= 5);
      step = n;
    }
    // Some moments out of the reader's own last seconds: what the camera has seen of him.
    function poses(n) { const mine = learned(); return Array.from({ length: n }, (_, i) => mine.at(mine.plain ? ((i * .37 + .2) % 1) * mine.long : (i + .5) / n * (mine.long - 10))); }
    // His photograph: the last seconds, one over the other, and the newest in colour.
    const paper = place.querySelector(".po-front > canvas");
    function develop() {
      if (!paper) return; photo = poses(8); const w = paper.clientWidth || 300; const h = paper.clientHeight || w * 1.5; const k = Math.min(2, devicePixelRatio || 1); paper.width = w * k; paper.height = h * k; const u = paper.getContext("2d"); u.scale(k, k);
      u.fillStyle = "#08060c"; u.fillRect(0, 0, w, h); const light = u.createRadialGradient(w * .62, h * .5, 0, w * .62, h * .5, w * .8); light.addColorStop(0, "#3c1480"); light.addColorStop(1, "#08060c"); u.fillStyle = light; u.fillRect(0, 0, w, h); u.fillStyle = "#15091f"; u.fillRect(0, h - w * .1, w, w * .1);
      const bx = w * .3; const by = h * .17; const br = w * .15; u.fillStyle = "rgb(122 28 240 / .16)"; for (const q of [.35, .8, 1.25, 1.7, 2.2]) { u.beginPath(); u.moveTo(bx, by); u.lineTo(bx + Math.cos(q) * h * 1.3, by + Math.sin(q) * h * 1.3); u.lineTo(bx + Math.cos(q + .13) * h * 1.3, by + Math.sin(q + .13) * h * 1.3); u.fill(); }
      u.fillStyle = "#6e5bb0"; u.fillRect(bx - 1, 0, 2, by); u.fillStyle = "#cfc8de"; u.beginPath(); u.arc(bx, by, br, 0, 7); u.fill(); u.save(); u.beginPath(); u.arc(bx, by, br, 0, 7); u.clip(); // the ball, and everybody in it, very small
      for (let i = -5; i < 6; i++) for (let j = -5; j < 6; j++) { u.fillStyle = shade((i * 3 + j * 5) % 4 ? "#b98cff" : "#f7f4ff", clamp(.12 + (i + j + 6) * .062 + ((i * 7 + j * 3) & 3) * .07)); u.fillRect(bx + i * br * .19, by + j * br * .19, br * .165, br * .165); } u.restore();
      const n = photo.length; photo.forEach((d, i) => { const last = i === n - 1; legs(u, w * (.13 + .56 * i / (n - 1)) + (last ? w * .03 : 0), h - w * .05, w * 1.2, last ? WHITE : i % 2 ? PALE : VIOLET, { d, facing: 1, dim: last ? 0 : .74 - .5 * i / n, shoes: last ? RED : "#f7f4ff", wide: .8 }); });
    }
    function draw() {
      if (!W) return;
      const me = depth(scrollY); const t = performance.now() - began; const floor = H - bar - 14; const tall = Math.min(H - bar - 44, W * .84);
      g.clearRect(0, 0, W, H);
      const { zoom } = now; const still = calm.matches;
      if (now.big > .02) { // one is very big, and does not clap
        const w = W * .2; const x = W * .74; g.globalAlpha = clamp(now.big);
        for (const s of [-1, 1]) { g.fillStyle = "#2a2732"; g.fillRect(x + s * w * .62 - w * .46, 0, w * .92, floor - w * .2); g.fillStyle = "#57505f"; g.fillRect(x + s * w * .62 - w * (s < 0 ? .72 : .5), floor - w * .3, w * 1.22, w * .3); }
        g.fillStyle = COAT; g.beginPath(); g.moveTo(x - w * 1.25, 0); g.lineTo(x + w * 1.25, 0); g.lineTo(x + w * 1.16, H * .57); g.lineTo(x + w * .05, H * .585); g.lineTo(x, H * .3); g.lineTo(x - w * .05, H * .585); g.lineTo(x - w * 1.16, H * .57); g.fill();
        g.globalAlpha = 1;
      }
      const ground = mix(floor, floor - tall * .06, 1 - zoom); const base = tall * zoom;
      if (now.floor > .02) { // the whole floor: pairs, in the colours of the set, all late, all together
        const d = still ? me : late(230); const rows = zoom < .9 ? 3 : 1;
        for (let r = rows - 1; r >= 0; r--) { const n = Math.min(16, Math.max(4, Math.ceil(W / (base * .72)) + 1)); const shrink = 1 - r * .17;
          for (let i = 0; i < n * 2; i++) { const pair = i >> 1; const x = W * .5 + ((i - n + .5) + (i % 2 ? -.14 : .14)) * base * .36 * shrink * now.floor; if (r === 0 && Math.abs(x - W * .5) < base * .2) continue; legs(g, x, ground - r * base * .22, base * now.meSize * .98 * shrink, CARD[(pair + r * 3) % CARD.length], { d, dim: 1 - now.floor * (1 - r * .3), shoes: r ? "#f7f4ff" : CARD[(pair * 3 + 5) % CARD.length] }); } }
      }
      if (now.beside < 1.2 && now.beside > -.3 && now.floor < .6) legs(g, W * now.beside, ground, base * now.meSize, CARD[0], { d: still ? me : late(190), dim: now.floor });
      const b = still ? { d: .9, heel: 0, side: 0 } : step <= 1 ? { d: dance.at(t) } : better(dance, step >= 3 ? (Math.floor(t / dance.long) % 2 ? 0 : t) : t);
      if (now.it < 1.35) legs(g, W * now.it, ground, base * now.itSize, VIOLET, { ...b, facing: now.turned > .5 ? 1 : 0 });
      if (now.two < 1.35) { const c = still ? { d: .4 } : better(dance, Math.floor(t / dance.long) % 2 ? t : 0); legs(g, W * now.two, ground, base * now.itSize, PALE, { ...c, facing: -1 }); }
      legs(g, W * now.me, ground, base * now.meSize, WHITE, { d: me, shoes: RED });
    }
    const sky = document.createElement("div"); sky.className = "sky"; high.after(sky);
    const ball = place.querySelector(".ball");
    function frame() {
      raf = 0; if (!seen || document.hidden) return;
      const n = which(); if (n !== step) change(n);
      const goal = { beside: -.4, floor: 0, zoom: 1, big: 0, turned: 0, itSize: .6, ...goals[step] };
      for (const key in now) now[key] = calm.matches ? goal[key] : mix(now[key], goal[key], .09);
      when = performance.now(); past.push({ t: when, d: depth(scrollY) }); if (past.length > 90) past.shift();
      high.style.opacity = clamp(now.big); upper.style.transform = `translateY(${Math.min(0, box.getBoundingClientRect().bottom - innerHeight)}px)`; place.classList.toggle("tall", now.big > .3);
      // The ball comes down with its words, and the next words push it up again, as far as the thumb goes.
      const next = steps[7].getBoundingClientRect().top; const push = Math.min(0, next - (ball ? ball.offsetTop + ball.offsetHeight : innerHeight * .65) - 8);
      place.classList.toggle("balls", steps[6].getBoundingClientRect().top < innerHeight * .13 && next > innerHeight * -.1); place.classList.toggle("pushed", push < 0); sky.style.setProperty("--up", `${push}px`); steps[6].firstElementChild.style.transform = push ? `translateY(${push}px)` : "";
      draw();
      if (!calm.matches) raf = requestAnimationFrame(frame);
    }
    const go = () => { if (!raf) raf = requestAnimationFrame(frame); };
    const io = new IntersectionObserver(q => { seen = q[q.length - 1].isIntersecting; if (seen) { size(); go(); } }, { rootMargin: "10% 0px" }); io.observe(canvas);
    signal.addEventListener("abort", () => { io.disconnect(); cancelAnimationFrame(raf); seen = false; });
    addEventListener("resize", size, { signal }); document.addEventListener("visibilitychange", go, { signal });
    if (calm.matches) addEventListener("scroll", go, { passive: true, signal });
    // The film is what the mirror ball shows. It comes down large where the words speak of it; a tap makes it the whole screen, another a ball again.
    if (ball) sky.append(ball);
    ball?.addEventListener("click", e => { e.stopPropagation(); e.preventDefault(); ball.classList.toggle("open"); ball.querySelector("video")?.play?.().catch(() => {}); }, { capture: true, signal });
    // His photograph has a back. The side that lies down cannot be reached by keys.
    const pola = place.querySelector(".pola"); const [front, back] = pola.querySelectorAll(".po"); pola.classList.add("on");
    const turn = (to, by) => { pola.classList.toggle("turned", to); front.inert = to; back.inert = !to; if (by) (to ? back : front).querySelector(".po-turn").focus({ preventScroll: true }); };
    turn(false);
    for (const b of pola.querySelectorAll(".po-turn")) b.addEventListener("click", () => turn(!pola.classList.contains("turned"), true), { signal });
    const wanted = hash => { const part = hash && hash.length > 1 && document.getElementById(hash.slice(1)); if (part && pola.contains(part)) turn(back.contains(part)); };
    document.addEventListener("click", e => { const a = e.target.closest?.("a[href*='#']"); if (a) wanted(a.hash); }, { capture: true, signal }); wanted(location.hash);
  }

  // ----- the Shorts stand open. The one that is seen plays, one at a time; the Shorts are silent pictures, their sound sign is the music of their night -----
  const SOUND = '<svg viewBox="0.8 0 24 24" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4z"/><path class="wave" d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/><path class="mute" d="M16 9l6 6M22 9l-6 6"/></svg>';
  function shorts(signal) {
    const night = window.night;
    const items = [...document.querySelectorAll("main .clips li:has(> [data-clip])")];
    if (!items.length || !night?.film) return;
    const line = navigator.connection;
    const waits = calm.matches || line?.saveData || /2g/.test(line?.effectiveType || "");
    const seen = new Map(); // how much of each is in view
    let on = null; // the one that plays
    const video = item => item.querySelector("video");
    function rest(item) {
      const film = video(item);
      if (on === item) on = null;
      if (!film) return;
      film.remove(); film.pause(); film.removeAttribute("src"); film.load(); // a browser has only six lines to one house
    }
    function run(item) {
      if (on === item && video(item)) return;
      if (on) rest(on);
      on = item;
      const button = item.querySelector("[data-clip]");
      const film = document.createElement("video");
      for (const word of ["muted", "playsinline"]) film.setAttribute(word, "");
      Object.assign(film, { muted: true, playsInline: true, preload: "auto", src: button.dataset.clip });
      film.addEventListener("playing", () => film.classList.add("on"));
      film.addEventListener("ended", () => next(item));
      button.append(film);
      film.play().catch(() => {});
    }
    // Several in view, in a row: one after the other.
    const ready = () => items.filter(item => (seen.get(item) || 0) >= .6);
    function next(item) { const list = ready(); const after = list[(list.indexOf(item) + 1) % list.length]; if (!after) return; if (after === item) { const film = video(item); film.currentTime = 0; film.play().catch(() => {}); } else run(after); }
    function choose() {
      if (document.querySelector("dialog[open], .stage:not([hidden])") || document.hidden) { if (on) rest(on); return; }
      const list = ready();
      if (on && !list.includes(on)) rest(on);
      if (waits || !list.length || on) return;
      run(list[0]);
    }
    for (const item of items) {
      const button = document.createElement("button");
      button.type = "button"; button.className = "sh-sound"; button.innerHTML = SOUND;
      button.setAttribute("aria-pressed", "false"); button.setAttribute("aria-label", night.say("short_sound"));
      button.dataset.tune = item.closest("[data-stop]").dataset.n; // night.js plays or stops this night's own music
      item.append(button);
      if (waits) { const sign = document.createElement("i"); sign.className = "sh-play"; sign.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>'; item.append(sign); }
    }
    const watch = new IntersectionObserver(entries => { for (const { target, intersectionRatio } of entries) seen.set(target.closest("li"), intersectionRatio); choose(); }, { threshold: [0, .3, .6, .9] });
    for (const item of items) watch.observe(item.querySelector("[data-clip] > img"));
    const timer = setInterval(choose, 500); // a window over the page, the film, a hidden tab
    signal.addEventListener("abort", () => { watch.disconnect(); clearInterval(timer); if (on) rest(on); });
  }

  // Melbourne: the slot lets the paper out as far as somebody scrolls; at its end nothing covers it any more.
  function melbourne(signal) {
    const bill = document.querySelector(".tr.bill"); const card = bill?.querySelector(".card"); if (!card) return;
    const foot = document.createElement("i"); foot.className = "foot"; card.append(foot);
    const end = new IntersectionObserver(q => bill.classList.toggle("done", q[q.length - 1].isIntersecting || q[q.length - 1].boundingClientRect.top < 0), { rootMargin: "0px 0px -92px 0px" }); end.observe(foot);
    signal.addEventListener("abort", () => end.disconnect());
  }
  // The way on to Hard Felt's newsletter stands under every night's essay in the page, but a visitor meets it once: in the first night he comes to. It opens far below what he sees.
  function letter(signal) {
    const all = [...document.querySelectorAll(".hfl[data-night]")];
    let there = false;
    const look = () => {
      if (there || !all.length || document.documentElement.classList.contains("films")) return;
      const one = all.find(each => each.dataset.night === document.body.dataset.n);
      if (!one || one.parentElement.getBoundingClientRect().bottom < innerHeight * 1.5) return; // from below: the text he reads would move
      one.hidden = false;
      there = true;
    };
    addEventListener("night:place", look, { signal });
    const timer = setInterval(look, 1000);
    signal.addEventListener("abort", () => clearInterval(timer));
  }
  // On 31 December, by the visitor's own calendar, the start page has a line that leads to /midnight/.
  function tonight() {
    const day = new Date();
    const line = document.querySelector(".cv-tonight");
    if (line) line.hidden = !(day.getMonth() === 11 && day.getDate() === 31);
  }
  // The bar at the foot of every page stays while pages change: its line is made once.
  const foot = document.querySelector(".nb-line.wt-line");
  if (foot && window.nightSeek && window.night?.film) {
    const { film } = window.night;
    const tick = window.nightSeek(foot, { gentle: true, at: () => film.place(), seek: film.seek });
    addEventListener("night:line", tick);
    addEventListener("resize", tick);
    tick();
  }
  (window.sitePage || (init => init(new AbortController().signal)))(signal => { melbourne(signal); tokyo(signal); shorts(signal); tonight(); letter(signal); });
})();
