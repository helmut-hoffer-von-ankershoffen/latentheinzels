// The globe: fourteen places, one ink on the ground of the page. Loaded when somebody comes near it, drawn only when something changes.
// A tap on a point turns the globe there and says its name; a second tap, or the button, goes there, and the music goes on.
(() => {
  const night = window.night;
  if (!night || window.nightGlobe) return;
  const still = matchMedia("(prefers-reduced-motion: reduce)");
  const RAD = Math.PI / 180;
  const RED = "#ff3a28";
  // A hemisphere cannot be cut out of Asia as a whole: what lies behind the edge pulls a straight line across the front. So the land comes in tiles of 15 degrees (tenths here).
  function tiles(flat) {
    const ring = []; for (let i = 0; i < flat.length; i += 2) ring.push([flat[i], flat[i + 1]]);
    const side = (list, axis, v, sign) => { const out = []; for (let i = 0; i < list.length; i++) { const [a, z] = [list[i], list[(i + 1) % list.length]]; const [p, q] = [(a[axis] - v) * sign, (z[axis] - v) * sign]; if (p >= 0) out.push(a); if ((p >= 0) !== (q >= 0)) { const f = p / (p - q); out.push([a[0] + (z[0] - a[0]) * f, a[1] + (z[1] - a[1]) * f]); } } return out; };
    const out = []; const T = 150; const E = .6;
    const xs = ring.map(q => q[0]); const [x0, x1] = [Math.floor(Math.min(...xs) / T) * T, Math.max(...xs)];
    for (let x = x0; x < x1; x += T) { const band = side(side(ring, 0, x - E, 1), 0, x + T + E, -1); if (band.length < 3) continue; const ys = band.map(q => q[1]); for (let y = Math.floor(Math.min(...ys) / T) * T; y < Math.max(...ys); y += T) { const one = side(side(band, 1, y - E, 1), 1, y + T + E, -1); if (one.length > 2) out.push(one.flat()); } }
    return out;
  }
  let land = null; // rings of [lon, lat] in degrees
  const paper = document.createElement("canvas"); // the land is printed here first, with the holes a copier leaves
  let grain = null;

  const load = async () => {
    if (land) return;
    const rings = await (await fetch(night.asset("/assets/night/globe/land.json"))).json();
    land = rings.flatMap(tiles).map(list => {
      const ring = [];
      for (let i = 0; i < list.length; i += 2) {
        const [a, b] = [[list[i] / 10, list[i + 1] / 10], [list[(i + 2) % list.length] / 10, list[(i + 3) % list.length] / 10]];
        const steps = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1])) / 5));
        for (let k = 0; k < steps; k++) ring.push([(a[0] + ((b[0] - a[0]) * k) / steps) * RAD, (a[1] + ((b[1] - a[1]) * k) / steps) * RAD]);
      }
      return ring;
    });
    grain = document.createElement("canvas");
    grain.width = grain.height = 160;
    const g = grain.getContext("2d");
    let seed = 27;
    const r = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 420; i++) { const s = r() * 1.5 + .3; g.globalAlpha = .35 + r() * .65; g.fillRect(r() * 160, r() * 160, s, s * (1 + r())); }
  };

  // Where the sun stands when it is midnight at a place, on the last night of the year.
  const sunOf = utc => ({ lon: -((((24 - utc) % 24) + 24) % 24 - 12) * 15, lat: -23.1 });
  const near = (a, b) => ((((b - a) % 360) + 540) % 360) - 180; // the short way round

  window.nightGlobe = box => {
    if (box.nightGlobe) return;
    // The calm page: one small globe on every card, printed in the card's own ink, already turned to its place. A tap on a point lands there, a tap beside
    // the points opens the large one with all the names. It draws only while it is on the screen.
    const calm = box.hasAttribute("data-calm");
    const live = box.hasAttribute("data-live"); // the one beside the list of all tracks
    const big = live || box.hasAttribute("data-large");
    const upright = matchMedia("(orientation: portrait) and (max-width: 999px)");
    const tease = () => live && upright.matches; // on a phone its upper part rises above the list; a tap opens the large one
    let shown = !calm;
    const canvas = box.querySelector("canvas");
    const pen = canvas.getContext("2d");
    const { tracks } = night.data();
    const here = Number(box.dataset.n);
    const tour = box.hasAttribute("data-tour");
    const colour = getComputedStyle(box);
    const [ink, ground, soft] = ["--ink", "--ground", "--soft"].map(name => colour.getPropertyValue(name).trim() || "#ece6e1");
    const mark = (calm && colour.getPropertyValue("--mark").trim()) || RED;
    const topic = colour.getPropertyValue("--topic").trim() || ink;
    let view = null; // {lon, lat, sun, zoom}
    let size = 0;
    let chosen = here || 1;
    let run = 0;
    let walked = 0; // on the start page: how far the midnight has come
    const spots = tracks.map(track => ({ n: track.n, place: track.place, lat: track.spot[0], lon: track.spot[1], utc: track.spot[2], name: track.name || track.place, club: track.club, short: track.short, tags: track.tags || [], hour: track.hour, off: track.off }));
    const aim = n => { const s = spots[n - 1]; const sun = calm ? { lon: s.lon + 180 } : sunOf(n === 14 ? s.utc - 10.5 : s.utc); return { lon: s.lon, lat: Math.max(-38, Math.min(42, s.lat * .75)), sun: sun.lon }; };

    function point(lon, lat) {
      const [l, p, p0] = [(lon - view.lon) * RAD, lat * RAD, view.lat * RAD];
      return [Math.cos(p) * Math.sin(l), -(Math.cos(p0) * Math.sin(p) - Math.sin(p0) * Math.cos(p) * Math.cos(l)), Math.sin(p0) * Math.sin(p) + Math.cos(p0) * Math.cos(p) * Math.cos(l)];
    }
    function where(n, R, C) {
      const s = spots[n - 1];
      const [x, y, z] = point(s.lon, s.lat);
      const at = [C + x * R, C + y * R, z];
      // Bar 25 lies in the same city as Sisyphos. It is morning there: its point stands beside the other on a short line, a thumb away.
      if (n === 14 && !calm) { at[3] = at[0]; at[4] = at[1]; at[0] += 46 * size.k; at[1] -= 30 * size.k; }
      return at;
    }

    function draw() {
      if (!land || !view || !shown) return;
      const { w, k } = size;
      const C = w / 2;
      const R = (C - 10 * k) * view.zoom;
      pen.clearRect(0, 0, w, w);
      pen.save();
      pen.beginPath();
      pen.arc(C, C, Math.min(R, C), 0, 7);
      pen.clip();
      pen.fillStyle = ink;
      pen.globalAlpha = .1;
      pen.fillRect(0, 0, w, w);
      pen.globalAlpha = 1;
      // the land, printed once
      const p = paper.getContext("2d");
      if (paper.width !== w) { paper.width = paper.height = w; }
      p.globalCompositeOperation = "source-over";
      p.clearRect(0, 0, w, w);
      p.fillStyle = ink;
      const [sl, cl] = [Math.sin(view.lat * RAD), Math.cos(view.lat * RAD)];
      for (const ring of land) {
        let any = false;
        const path = [];
        for (const [lon, lat] of ring) {
          const l = lon - view.lon * RAD;
          const c = Math.cos(lat);
          let [x, y] = [c * Math.sin(l), -(cl * Math.sin(lat) - sl * c * Math.cos(l))];
          const z = sl * Math.sin(lat) + cl * c * Math.cos(l);
          if (z > 0) any = true;
          else { const d = Math.hypot(x, y) || 1; x /= d; y /= d; }
          path.push(x, y);
        }
        if (!any) continue;
        p.beginPath();
        for (let i = 0; i < path.length; i += 2) p.lineTo(C + path[i] * R, C + path[i + 1] * R);
        p.fill();
      }
      p.globalCompositeOperation = "destination-out";
      p.save();
      p.scale(k, k);
      p.fillStyle = p.createPattern(grain, "repeat");
      p.fillRect(0, 0, w, w);
      p.restore();
      pen.globalAlpha = .82;
      pen.drawImage(paper, 0, 0);
      pen.globalAlpha = 1;
      shade(C, R);
      // the way of the midnight, always to the west
      if (tour) {
        pen.strokeStyle = RED;
        pen.lineWidth = 2 * k;
        for (let n = 1; n < 13; n++) {
          if (n > walked) break;
          const [a, b] = [spots[n - 1], spots[n]];
          let turn = near(a.lon, b.lon);
          if (turn > 0) turn -= 360;
          const part = Math.min(1, walked - n);
          pen.beginPath();
          let on = false;
          for (let i = 0; i <= 40 * part; i++) {
            const [x, y, z] = point(a.lon + (turn * i) / 40, a.lat + ((b.lat - a.lat) * i) / 40);
            if (z > .02) { if (on) pen.lineTo(C + x * R, C + y * R); else pen.moveTo(C + x * R, C + y * R); on = true; } else on = false;
          }
          pen.stroke();
        }
      }
      pen.restore();
      pen.strokeStyle = ink;
      pen.lineWidth = 2 * k;
      if (view.zoom <= 1) { pen.beginPath(); pen.arc(C, C, R, 0, 7); pen.stroke(); }
      if (calm) { if (big) world(C, R); else dots(C, R); return; }
      const [seen, loved] = [night.seen(), night.loved()];
      for (const { n } of [...spots].sort((a, b) => (a.n === chosen) - (b.n === chosen))) {
        const [x, y, z, x0, y0] = where(n, R, C);
        if (z < .02 || Math.hypot(x - C, y - C) > C) continue;
        if (x0 !== undefined) { pen.beginPath(); pen.moveTo(x0, y0); pen.lineTo(x, y); pen.strokeStyle = ink; pen.lineWidth = 2 * k; pen.stroke(); }
        const now = n === here;
        const r = (n === chosen ? 9 : 6) * k;
        if (loved.includes(n)) heart(x, y, r * 1.35, now ? RED : ground);
        else {
          pen.beginPath();
          pen.arc(x, y, r, 0, 7);
          pen.fillStyle = now ? RED : seen.includes(n) || n <= walked ? ink : ground;
          pen.fill();
          pen.strokeStyle = now || !seen.includes(n) ? ink : ground;
          pen.lineWidth = 2.5 * k;
          pen.stroke();
        }
        if (n === chosen) { pen.beginPath(); pen.arc(x, y, r + 6 * k, 0, 7); pen.strokeStyle = RED; pen.lineWidth = 3 * k; pen.stroke(); }
        // its number, as in the list; the chosen one says its name
        const word = n === chosen ? `${n}. ${spots[n - 1].place}` : String(n);
        const px = (n === chosen ? (box.classList.contains("small") ? 15 : 19) : 13) * k;
        if (box.classList.contains("small")) continue; // the small globe has no room for words: the name stands under it
        pen.font = `700 ${px}px Archivo, "Helvetica Neue", Arial, sans-serif`;
        const left = x > w * .62;
        pen.textAlign = left ? "right" : "left";
        pen.textBaseline = "middle";
        const at = x + (left ? -1 : 1) * (r + (n === chosen ? 13 : 6) * k);
        pen.lineWidth = 5 * k;
        pen.lineJoin = "round";
        pen.strokeStyle = ground;
        pen.strokeText(word, at, y);
        pen.fillStyle = ink;
        pen.fillText(word, at, y);
      }
    }
    // Its own place in the mark's colour, the others small.
    function dots(C, R) {
      const { k, w } = size;
      const at = spots.map(({ n }) => ({ n, p: where(n, R, C) })).filter(({ p }) => p[2] > .06 && Math.hypot(p[0] - C, p[1] - C) < C).sort((a, b) => (a.n === chosen) - (b.n === chosen));
      const disc = (x, y, r, fill, edge) => { pen.beginPath(); pen.arc(x, y, r + edge * k, 0, 7); pen.fillStyle = fill === "#fff" ? ink : "#fff"; pen.fill(); pen.beginPath(); pen.arc(x, y, r, 0, 7); pen.fillStyle = fill; pen.fill(); };
      for (const { n, p } of at) if (n === chosen) disc(p[0], p[1], 6 * k, mark, 2.5); else disc(p[0], p[1], 3.5 * k, "#fff", 1.5);
    }

    // ----- the large globe, and the one beside the list: it turns, it can be pointed at, and a city chosen on it leads into its place -----

    const dot = n => (n === 14 ? 8 : n); // both clubs of Berlin lie on one point
    let pointed = 0; // under the pointer, or whose row is
    let picked = 0; // chosen: on the way there
    let pickedAt = 0;
    let marked = 0; // where somebody has been last, or what plays
    let passing = 0; // the city midnight touched last
    const glows = new Map();
    const sides = new Map(); // where a name stood last: it stays there as long as there is room
    let labels = []; // [n, left, top, right, bottom], to be hit like the dots
    function world(C, R) {
      const { k, w } = size;
      const now = performance.now();
      const few = tease();
      const hot = dot(picked || pointed || marked);
      const at = spots.slice(0, 13).map(({ n }) => ({ n, p: where(n, R, C) })).filter(({ p }) => p[2] > .06 && Math.hypot(p[0] - C, p[1] - C) < C).sort((a, b) => (a.n === hot) - (b.n === hot));
      const ring = (x, y, r, alpha, width) => { pen.globalAlpha = alpha; pen.beginPath(); pen.arc(x, y, r, 0, 7); pen.strokeStyle = mark; pen.lineWidth = width * k; pen.stroke(); pen.globalAlpha = 1; };
      for (const { n, p: [x, y] } of at) {
        const glow = Math.max(0, 1 - (now - (glows.get(n) ?? -1e9)) / 1400);
        if (glow) { pen.globalAlpha = glow * .55; pen.beginPath(); pen.arc(x, y, (7 + 9 * glow) * k, 0, 7); pen.fillStyle = mark; pen.fill(); pen.globalAlpha = 1; }
        const own = n === hot;
        pen.beginPath(); pen.arc(x, y, (own ? 9.5 : 5) * k, 0, 7); pen.fillStyle = ink; pen.fill();
        if (own) { pen.beginPath(); pen.arc(x, y, 7 * k, 0, 7); pen.fillStyle = mark; pen.fill(); }
        if (picked && n === dot(picked)) { const t = Math.min(1, (now - pickedAt) / 450); if (t < 1) ring(x, y, (10 + 24 * t) * k, 1 - t, 2.5); }
      }
      labels = [];
      pen.textBaseline = "middle"; pen.textAlign = "left"; pen.lineJoin = "round";
      const taken = at.map(({ p }) => [p[0] - 7 * k, p[1] - 7 * k, p[0] + 7 * k, p[1] + 7 * k]);
      const type = (weight, px) => `${weight} ${px * k}px Archivo, "Helvetica Neue", Arial, "PingFang SC", sans-serif`;
      const roomy = w / k > 380;
      // The marked one first, then from the middle outwards: who stands nearer to the edge gives way.
      const order = [...at].sort((a, b) => (b.n === hot) - (a.n === hot) || (b.n === passing && few) - (a.n === passing && few) || (b.n === 8) - (a.n === 8) || (b.n === 9) - (a.n === 9) || b.p[2] - a.p[2]);
      const FIRST = { 8: [4, 0, 8, 5, 2], 9: [1, 6, 9, 7, 3] }; // neighbours: Berlin's name to the right and above, London's to the left
      for (const { n, p: [x, y] } of order) {
        const own = n === hot;
        const s = spots[n - 1];
        const two = n === 8;
        // [text, weight, size, soft]
        const city = [s.place, own ? 700 : 600, 15, false];
        const club = [two ? `${s.club}, ${spots[13].club}` : s.short, 500, 13, true];
        let sets;
        if (own && !few) sets = [[[two ? `${s.place}: ${club[0]}` : `${s.place}, ${s.short}`, 700, 15, false], [`${night.say("in_berlin", { hour: s.hour })} · ${s.off}`, 500, 13, true], [s.tags.join(" "), 600, 13, topic]]];
        else if (few && !own && n !== passing) sets = [[city]];
        else sets = [...(roomy && !few ? [[city, club, [s.tags[0] || "", 600, 13, topic]], [city, [s.tags[0] || "", 600, 13, topic]]] : []), [city, club], [city]];
        for (const lines of sets) {
          const wides = lines.map(([word, weight, px]) => { pen.font = type(weight, px); return pen.measureText(word).width; });
          const long = Math.max(...wides);
          const high = lines.length * 17 * k;
          const gap = 12 * k;
          const h = high / 2;
          const boxes = [[x + gap, y], [x - gap - long, y], [x - long / 2, y - h - 11 * k], [x - long / 2, y + h + 11 * k], [x + gap, y - h], [x + gap, y + h], [x - gap - long, y - h], [x - gap - long, y + h], [x + gap, y - h - 14 * k], [x - gap - long, y - h - 14 * k]];
          const seq = FIRST[n] ? [...FIRST[n], ...boxes.keys()] : [...boxes.keys()];
          const rim = (a, b) => view.zoom > 1.01 || Math.hypot(a - C, b - C) < R - 3 * k;
          const fits = ([a, b]) => a > 0 && a + long < w && b - h > 0 && b + h < w && rim(a, b - h) && rim(a + long, b - h) && rim(a, b + h) && rim(a + long, b + h) && !taken.some(([c, d, e, f]) => a < e && a + long > c && b - h < f && b + h > d);
          const key = `${n}/${lines.length}/${lines[1]?.[0]}`;
          const last = sides.get(key);
          let i = last !== undefined && fits(boxes[last]) ? last : seq.find(m => fits(boxes[m])) ?? -1;
          if (i < 0) { if (!own || lines !== sets[sets.length - 1]) continue; i = x > C ? 1 : 0; }
          if (!own) sides.set(key, i);
          const a = Math.max(3 * k, Math.min(w - long - 3 * k, boxes[i][0]));
          const b = Math.max(h, Math.min(w - h, boxes[i][1]));
          taken.push([a - 3 * k, b - h, a + long + 3 * k, b + h]);
          labels.push([n, a, b - h, a + long, b + h]);
          lines.forEach(([word, weight, px, soft_], m) => {
            const at_ = b - h + (m + .5) * 17 * k;
            pen.font = type(weight, px);
            pen.globalAlpha = picked && !own ? .35 : 1;
            pen.lineWidth = 4.5 * k; pen.strokeStyle = ground; pen.strokeText(word, i === 1 || i === 6 || i === 7 || i === 9 ? a + long - wides[m] : i === 2 || i === 3 ? a + (long - wides[m]) / 2 : a, at_);
            if (soft_ === true) pen.globalAlpha *= .8;
            pen.fillStyle = soft_ && soft_ !== true ? soft_ : ink; pen.fillText(word, i === 1 || i === 6 || i === 7 || i === 9 ? a + long - wides[m] : i === 2 || i === 3 ? a + (long - wides[m]) / 2 : a, at_);
          });
          pen.globalAlpha = 1;
          break;
        }
      }
    }
    function heart(x, y, r, fill) {
      pen.beginPath();
      pen.moveTo(x, y + r);
      pen.bezierCurveTo(x - r * 1.9, y - r * .35, x - r * .75, y - r * 1.45, x, y - r * .4);
      pen.bezierCurveTo(x + r * .85, y - r * 1.35, x + r * 1.8, y - r * .2, x, y + r);
      pen.fillStyle = fill;
      pen.fill();
      pen.strokeStyle = ink;
      pen.lineWidth = 2 * size.k;
      pen.stroke();
    }
    // The night side, and a thin line where it is midnight.
    function shade(C, R) {
      const sun = point(view.sun, -23.1);
      const [sx, sy, sz] = sun;
      const flat = Math.hypot(sx, sy) || 1e-6;
      const [ux, uy] = [sx / flat, sy / flat];
      const path = [];
      // The edge of the night is half an ellipse on the disc; the rest of the shadow follows the rim away from the sun.
      for (let i = 0; i <= 48; i++) { const t = (i / 48) * Math.PI; const [a, b] = [Math.cos(t), -Math.sin(t) * sz]; path.push([-uy * a + ux * b, ux * a + uy * b]); }
      const from = Math.atan2(path[48][1], path[48][0]);
      const toward = Math.atan2(-uy, -ux);
      const side = Math.sin(toward - from) > 0 ? 1 : -1;
      for (let i = 1; i < 48; i++) { const t = from + side * (i / 48) * Math.PI; path.push([Math.cos(t), Math.sin(t)]); }
      pen.beginPath();
      for (const [x, y] of path) pen.lineTo(C + x * R, C + y * R);
      pen.closePath();
      pen.fillStyle = calm && !big ? ink : "#000";
      pen.globalAlpha = calm && !big ? .2 : .56;
      pen.fill();
      pen.globalAlpha = 1;
      pen.beginPath();
      let on = false;
      for (let lat = -90; lat <= 90; lat += 4) {
        const [x, y, z] = point(view.sun + 180, lat);
        if (z > 0) { if (on) pen.lineTo(C + x * R, C + y * R); else pen.moveTo(C + x * R, C + y * R); on = true; } else on = false;
      }
      pen.strokeStyle = mark;
      pen.lineWidth = 1.5 * size.k;
      pen.stroke();
    }

    function fit() {
      const width = Math.round(canvas.clientWidth);
      if (!width) return;
      const k = Math.min(2, devicePixelRatio || 1);
      size = { w: Math.round(width * k), k };
      canvas.width = canvas.height = size.w;
      draw();
    }
    let there = null;
    function turn(to, ms, then) {
      there = then || null;
      cancelAnimationFrame(run);
      const begin = { ...view };
      const end = { ...view, ...to };
      const [dl, ds] = [near(begin.lon, end.lon), near(begin.sun, end.sun)];
      if (still.matches || !ms) { view = end; draw(); there?.(); return; }
      const t0 = performance.now();
      const step = time => {
        const t = Math.min(1, (time - t0) / ms);
        const e = t < .5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;
        view = { lon: begin.lon + dl * e, lat: begin.lat + (end.lat - begin.lat) * e, sun: begin.sun + ds * e, zoom: begin.zoom + (end.zoom - begin.zoom) * e };
        draw();
        if (t < 1 && canvas.isConnected) run = requestAnimationFrame(step); else { run = 0; const act = there; there = null; act?.(); }
      };
      run = requestAnimationFrame(step);
    }
    function name() {
      if (calm) return;
      const s = spots[chosen - 1];
      const small = box.classList.contains("small");
      const label = `${small ? "" : `${s.n}. `}${s.place}${s.n === 14 && !small ? `, ${night.say("morning")}` : ""}`;
      box.querySelector(".gl-name").textContent = s.n === here && !small ? `${label}, ${night.say("here_mark")}` : label;
      const go = box.querySelector(".gl-go");
      go.href = night.address(s.n);
      go.textContent = night.say("go_to", { place: label.replace(/^\d+\. /, "") });
      go.hidden = s.n === here;
    }
    function choose(n, ms = 1300) {
      cancelAnimationFrame(run);
      if (tour) walked = 13;
      chosen = n;
      name();
      turn(aim(n), ms);
    }
    // ----- it turns by itself, slowly, the way midnight goes; the red line stands in the middle and the cities pass under it -----
    const TURN = 180; // seconds for once round
    let touched = -1e9;
    let over = false; // a mouse rests on it
    let plays = 0;
    let frame = 0;
    let was = 0;
    const lat0 = () => (tease() ? -14 : 12);
    const goal = n => ({ ...aim(n), lat: tease() ? -14 : Math.max(-30, Math.min(38, spots[n - 1].lat * .7)) });
    const rows = () => [...(box.closest(".ls, .gl-big")?.querySelectorAll("li[data-n]") || [])];
    function mark_() { const n = picked || pointed || marked; for (const row of rows()) row.toggleAttribute("data-on", Number(row.dataset.n) === n || (n === 8 && !picked && pointed && Number(row.dataset.n) === 14)); }
    const mouse = matchMedia("(hover: hover)");
    let looked = 0;
    let below = 0;
    const alive = () => shown && !document.hidden && canvas.isConnected && !still.matches && !box.closest("main .none") && !(live && document.querySelector("dialog[open], .stage:not([hidden])"));
    function step(dt) {
      const now_ = performance.now();
      const plays_ = night.playing() ? night.track() : 0;
      if (plays_ !== plays) { plays = plays_; if (plays && !picked) { marked = plays; mark_(); turn(goal(plays), 1200); return true; } }
      // A pointer that has rested on a row since before the globe was there, or since the page moved under it, counts as well.
      if (mouse.matches && !tease() && !picked && !over && now_ - looked > 250) {
        looked = now_;
        const n = Number(rows().find(row => row.matches(":hover"))?.dataset.n || 0);
        const again = n === below; // twice in the same place: it rests, it does not pass
        below = n;
        if (n && again && n !== pointed) { point_(n); turn(goal(n), 700); return true; }
      }
      if (run || picked) return true;
      // What is marked in the list stands in the middle of the globe, whatever came between.
      if (pointed && !down.size && Math.abs(near(view.lon, spots[pointed - 1].lon)) > 3 && (!over || held)) { turn(goal(pointed), 500); return true; }
      if (now_ - touched < 4000 || over || pointed || !choice.hidden) return now_ - Math.max(...glows.values(), -1e9) < 1500;
      if (plays) { if (marked !== plays) { marked = plays; mark_(); } if (Math.abs(near(view.lon, spots[plays - 1].lon)) > 2) turn(goal(plays), 1200); return false; }
      if (marked) { marked = 0; mark_(); } // it goes on turning: nothing is marked in the list that does not stand in its middle
      const before = view.lon;
      view.lon = near(0, view.lon - (360 / TURN) * dt);
      view.lat += (lat0() - view.lat) * Math.min(1, dt * .8);
      view.sun = view.lon + 180 + near(view.lon + 180, view.sun) * Math.max(0, 1 - dt * 2);
      for (const s of spots.slice(0, 13)) if (near(s.lon, before) > 0 && near(s.lon, before) < 20 && near(s.lon, view.lon) <= 0) {
        glows.set(s.n, now_);
        passing = s.n;
        const row = rows().find(each => Number(each.dataset.n) === s.n);
        if (row) { row.dataset.glow = ""; setTimeout(() => delete row.dataset.glow, 1400); }
      }
      return true;
    }
    function loop(time) {
      frame = 0;
      if (!alive()) return;
      if (time - was > 31) { const dt = Math.min(.1, (time - was) / 1000); was = time; if (step(dt) && !run) draw(); }
      frame = requestAnimationFrame(loop);
    }
    const wakes = () => { if (!frame && view && alive()) { was = performance.now(); frame = requestAnimationFrame(loop); } };

    // Berlin has two: a small choice opens beside the point.
    const choice = document.createElement("div");
    choice.className = "gl-choice";
    choice.hidden = true;
    if (calm && big) {
      box.querySelector(".gl-choice")?.remove();
      for (const n of [8, 14]) { const one = document.createElement("button"); one.type = "button"; one.textContent = spots[n - 1].club; one.addEventListener("click", () => { choice.hidden = true; pick(n); }); choice.append(one); }
      box.append(choice);
    }
    function ask() {
      turn(goal(8), 400, () => {
        const [x, y] = where(8, (size.w / 2 - 10 * size.k) * view.zoom, size.w / 2);
        choice.style.left = `${(x / size.w) * 100}%`;
        choice.style.top = `${(y / size.w) * 100}%`;
        choice.hidden = false;
        choice.firstElementChild.focus({ preventScroll: true });
      });
    }
    // Chosen: marked in the same instant, turned to, and then into it; all in all 1.2 seconds. A second press is there at once.
    function pick(n) {
      if (picked) { night.into.now?.(); return; }
      choice.hidden = true;
      forget(); held = 0;
      picked = n; pickedAt = performance.now(); marked = n; pointed = 0;
      mark_();
      touched = performance.now();
      const at = () => { const r = canvas.getBoundingClientRect(); const [x, y] = where(dot(n), (size.w / 2 - 10 * size.k) * view.zoom, size.w / 2); return [r.left + x / size.k, r.top + y / size.k]; };
      const done = () => { picked = 0; view.zoom = 1; mark_(); touched = performance.now(); draw(); };
      night.into(n, { wait: still.matches ? 200 : 480, at, done });
      turn(goal(n), 480, () => { if (picked) turn({ zoom: 2.4 }, 700); });
      wakes();
    }
    // A mouse that rests on a city on the globe: it comes to the middle, like a row of the list. It moves away from under the pointer meanwhile, and another one may
    // come there: so it stays chosen until the pointer itself has gone further than 24 pixels.
    let held = 0;
    let spot = null; // where the pointer was then
    let wish = null; // the city it is about to rest on, and since where
    const far = (event, from, by) => Math.hypot(event.clientX - from.x, event.clientY - from.y) > by;
    const holds = event => held && spot && !far(event, spot, 24);
    function forget() { clearTimeout(wish?.timer); wish = null; }
    function rests(event) {
      if (holds(event)) { forget(); canvas.style.cursor = "pointer"; return; }
      const n = hit(event);
      canvas.style.cursor = n ? "pointer" : "";
      if (!n || n === held) { forget(); return; }
      if (wish?.n === n && !far(event, wish, 6)) return;
      forget();
      const at = { x: event.clientX, y: event.clientY };
      wish = { n, ...at, timer: setTimeout(() => { wish = null; if (picked || down.size || !over || !canvas.isConnected) return; held = n; spot = at; point_(n); turn(goal(n), 600); wakes(); }, 150) };
    }
    const point_ = n => { if (picked || pointed === n) return; pointed = n; mark_(); if (!frame) draw(); };

    const go = (n = chosen) => { document.querySelector(".gl-big[open]")?.close(); if (n !== here || big) (night.land || night.jump)(String(n)); };

    // Fingers: across turns it, two make it larger, a tap is a choice. Up and down stays the page's own scrolling.
    const down = new Map();
    let moved = 0;
    let wide = 0;
    const spread = () => { const [a, b] = [...down.values()]; return Math.hypot(a.x - b.x, a.y - b.y); };
    canvas.addEventListener("pointerdown", event => {
      touched = performance.now();
      forget();
      down.set(event.pointerId, { x: event.clientX, y: event.clientY });
      if (down.size === 1) moved = 0;
      if (down.size === 2) wide = spread() / view.zoom;
      canvas.setPointerCapture(event.pointerId);
      cancelAnimationFrame(run);
      run = 0; // else it would wait for a turn that never ends
      if (tour) walked = 13;
    });
    canvas.addEventListener("pointermove", event => {
      const last = down.get(event.pointerId);
      if (calm && big && !last && event.pointerType === "mouse" && !tease()) rests(event);
      if (!last) return;
      touched = performance.now();
      const [dx, dy] = [event.clientX - last.x, event.clientY - last.y];
      down.set(event.pointerId, { x: event.clientX, y: event.clientY });
      moved += Math.abs(dx) + Math.abs(dy);
      if (down.size === 2 && (big || !calm)) view.zoom = Math.max(1, Math.min(3.2, spread() / wide));
      else if (moved > 6) {
        const scale = 130 / (canvas.clientWidth * view.zoom);
        view.lon = near(0, view.lon - dx * scale);
        // Turned by hand it has no mark any more, unless that is where the music is: there it goes back to by itself.
        if (calm && big && held) { held = 0; point_(0); }
        if (calm && big && marked && !plays) { marked = 0; mark_(); }
        if (event.pointerType === "mouse" || view.zoom > 1) view.lat = Math.max(-70, Math.min(70, view.lat + dy * scale));
      }
      draw();
    });
    canvas.addEventListener("pointercancel", event => down.delete(event.pointerId));
    canvas.addEventListener("pointerup", event => {
      const alone = down.size === 1;
      down.delete(event.pointerId);
      if (!alone || moved > 10) return;
      const rect = canvas.getBoundingClientRect();
      const [x, y] = [(event.clientX - rect.left) * size.k, (event.clientY - rect.top) * size.k];
      const [C, best] = [size.w / 2, { n: 0, d: (calm && !big ? 22 : 34) * size.k }];
      for (const { n } of spots) {
        const at = where(n, (C - 10 * size.k) * view.zoom, C);
        const d = Math.hypot(at[0] - x, at[1] - y);
        if (at[2] > 0 && d < best.d) Object.assign(best, { n, d });
      }
      if (calm && big) {
        if (picked) { pick(picked); return; }
        if (tease()) { night.globe(0); return; }
        const n = holds(event) ? held : hit(event);
        choice.hidden = true;
        if (n === 8) { point_(8); ask(); } else if (n) pick(n); else draw();
        return;
      }
      if (calm) {
        if (best.n && best.n !== here) { const r = canvas.getBoundingClientRect(); const p = where(best.n, C - 10 * size.k, C); night.into(best.n, { wait: 0, at: () => [r.left + p[0] / size.k, r.top + p[1] / size.k] }); } else night.globe(here);
        return;
      }
      if (!best.n) { draw(); return; }
      if (best.n === chosen && best.n !== here) go(); else choose(best.n);
    });
    // A dot catches 44 pixels, its name as much as is written; the nearest dot wins.
    function hit(event) {
      const rect = canvas.getBoundingClientRect();
      const [x, y] = [(event.clientX - rect.left) * size.k, (event.clientY - rect.top) * size.k];
      const C = size.w / 2;
      let best = [0, 22 * size.k];
      for (const { n } of spots.slice(0, 13)) { const p = where(n, (C - 10 * size.k) * view.zoom, C); const d = Math.hypot(p[0] - x, p[1] - y); if (p[2] > .06 && d < best[1]) best = [n, d]; }
      return best[0] || labels.find(([, a, b, c, d]) => x >= a && x <= c && y >= b && y <= d)?.[0] || 0;
    }
    if (calm && big) {
      canvas.addEventListener("pointerenter", event => { if (event.pointerType === "mouse") over = true; });
      canvas.addEventListener("pointerleave", () => { over = false; touched = performance.now(); forget(); if (held) { marked = held; held = 0; } point_(0); mark_(); });
      for (const row of rows()) {
        const n = Number(row.dataset.n);
        let soon = 0;
        const to = () => { if (picked || !shown || tease()) return; point_(n); turn(goal(n), 700); };
        const from = () => { clearTimeout(soon); if (pointed === n) { touched = performance.now(); point_(0); } };
        row.addEventListener("pointerenter", event => { if (event.pointerType === "mouse") { clearTimeout(soon); soon = setTimeout(to, 120); } }); // passing over a row pulls nothing
        row.addEventListener("focusin", event => { if (event.target.matches(":focus-visible")) to(); });
        for (const type of ["pointerleave", "focusout"]) row.addEventListener(type, from);
      }
      const watch = setInterval(() => { if (!canvas.isConnected) clearInterval(watch); else wakes(); }, 400);
      upright.addEventListener("change", () => { if (view) { view.lat = lat0(); fit(); } });
    }
    box.addEventListener("click", event => {
      const step = event.target.closest(".gl-next") ? 1 : event.target.closest(".gl-prev") ? -1 : 0;
      if (step) choose(((chosen - 1 + step + 14) % 14) + 1);
    });
    // The frame of the keyboard's focus shows after a key only, never after a pointer.
    canvas.addEventListener("keyup", event => { if (event.key === "Tab") box.dataset.keys = ""; });
    for (const type of ["pointerdown", "pointermove", "blur"]) canvas.addEventListener(type, () => delete box.dataset.keys);
    canvas.addEventListener("keydown", event => {
      box.dataset.keys = "";
      if (calm && big) {
        const way = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[event.key];
        touched = performance.now();
        if (way) { event.preventDefault(); const n = ((((pointed || marked || 1) - 1 + way) % 13) + 13) % 13 + 1; point_(n); turn(goal(n), 500); }
        else if (event.key === "Enter" || event.key === " ") { event.preventDefault(); if (tease()) night.globe(0); else if (dot(pointed || marked) === 8) ask(); else if (pointed || marked) pick(pointed || marked); }
        else if (event.key === "Escape" && !choice.hidden) { event.preventDefault(); choice.hidden = true; canvas.focus(); }
        return;
      }
      if (calm && !big) { if (event.key === "Enter" || event.key === " ") { event.preventDefault(); night.globe(here); } return; }
      const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[event.key];
      if (step) { event.preventDefault(); choose(((chosen - 1 + step + 14) % 14) + 1); }
      else if (event.key === "Enter" || event.key === " ") { event.preventDefault(); go(); }
    });
    new ResizeObserver(fit).observe(canvas);
    addEventListener("night:hearts", () => { if (canvas.isConnected) draw(); });

    if (calm) new IntersectionObserver(entries => { shown = entries[entries.length - 1].isIntersecting; if (shown) { draw(); if (big) wakes(); } }).observe(canvas);
    box.nightGlobe = {};
    load().then(() => {
      if (calm && big) {
        // It begins at the place somebody comes from, or has been last; else where the night begins; without motion at Berlin.
        if (box.dataset.marked) touched = performance.now() + 4000;
        marked = Number(box.dataset.marked) || (night.playing() ? night.track() : here);
        const n = marked || (still.matches ? 8 : 1);
        view = { ...goal(n), zoom: 1 };
        if (!marked && !still.matches) view.lon = spots[0].lon + 24;
        if (tease()) view.lat = -14;
        if (!marked) view.sun = view.lon + 180;
        passing = marked || (still.matches ? 8 : 0);
        mark_();
        fit();
        wakes();
        return;
      }
      if (calm) { view = { ...aim(here), zoom: 1 }; fit(); return; }
      // It comes from the last place somebody was at.
      const last = window.nightGlobe.last || (here ? ((here + 11) % 14) + 1 : 13);
      view = { ...aim(last), zoom: 1 };
      name();
      fit();
      new IntersectionObserver((entries, watch) => {
        if (!entries.some(entry => entry.isIntersecting)) return;
        watch.disconnect();
        if (!tour) { turn(aim(here), 2600); window.nightGlobe.last = here; return; }
        if (still.matches) { walked = 13; choose(night.midnight(), 0); return; }
        // The start page: once along the way of the midnight, then to the place where it was midnight last.
        const begin = performance.now();
        const ways = spots.slice(0, 13);
        const lons = ways.reduce((list, s, i) => { if (!i) return [s.lon]; let d = near(ways[i - 1].lon, s.lon); if (d > 0) d -= 360; return [...list, list[i - 1] + d]; }, []);
        const step = time => {
          const t = Math.min(11.999, ((time - begin) / 13000) * 12);
          const [i, f] = [Math.floor(t), t % 1];
          walked = t + 1;
          view = { lon: lons[i] + (lons[i + 1] - lons[i]) * f, lat: 12, sun: lons[i] + (lons[i + 1] - lons[i]) * f + 180, zoom: 1 };
          if (chosen !== i + 1) { chosen = i + 1; name(); }
          draw();
          if (time - begin < 13000) { if (canvas.isConnected) run = requestAnimationFrame(step); } else choose(night.midnight());
        };
        run = requestAnimationFrame(step);
      }, { threshold: .4 }).observe(canvas);
    }).catch(() => { box.querySelector("canvas").hidden = true; });
    window.addEventListener("night:place", event => { if (canvas.isConnected && here === event.detail.n) window.nightGlobe.last = here; });
    if (calm && big) Object.assign(box.nightGlobe, {
      show: n => { if (!view || picked) return; forget(); held = 0; pointed = 0; cancelAnimationFrame(run); run = 0; marked = n; touched = performance.now() + 6000; view = { ...goal(n), zoom: 1 }; mark_(); draw(); wakes(); }, // somebody comes from this place
      pick, tease, seen: () => shown, state: () => ({ view, marked, picked, pointed, passing, run }), at: n => { const C = size.w / 2; const p = where(n, (C - 10 * size.k) * view.zoom, C); return [p[0] / size.k, p[1] / size.k, p[2]]; } });
    else box.nightGlobe = { choose, state: () => ({ chosen, view, walked }), at: n => { const C = size.w / 2; const p = where(n, (C - 10 * size.k) * view.zoom, C); return [p[0] / size.k, p[1] / size.k, p[2]]; } };
  };
  // Those that are open on the page; one inside a fold when it is opened (night.js asks).
  for (const box of document.querySelectorAll(".globe:not([data-large])")) window.nightGlobe(box);
})();
