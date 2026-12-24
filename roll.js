// The closing credits of the movie: a scroll that is a party. Everything is a function of the second: draw(t) paints the same picture for the same t, so the film for
// YouTube is made with the same lines (films-new/credits/film.py) and somebody may jump. The words come from night/roll.json, the figures from assets/night/roll/.
// Text first: what falls, dances or swims never covers a name for longer than it takes to pass, and only one thing happens at a time.
(() => {
  const BEAT = 60 / 129;
  const PEACH = "#efcdb8", GOLD = "#d8ab62", SOFT = "#c2ad9c", NOTE = "#f3cf94", PAPER = "#f8f3e8", INK = "#1d1a16", GROUND = "#0b0a0a";
  const PARTY = ["#ff7a3c", "#5ecdf2", "#ece81a", "#c9a2ee", "#b7e02a", "#a9d8c4", "#eeeae2", "#f23a2a", "#ff74c8", "#ffb84d", "#b9a4ff", "#ff6656", "#8fb4ff", "#f7a8bd"]; // the cards of the fourteen nights
  const FACE = 'Archivo, "Helvetica Neue", Arial, "PingFang SC", "Noto Sans SC", sans-serif';
  const FIGURES = ["whale", "crab", "snail", "sweep0", "sweep1", "sweep2", "guard", "guardcam", "swing", "sheep", ...["cat", "hare", "wand", "run"].flatMap(name => Array.from({ length: 8 }, (_, i) => `${name}${i}`))];
  const random = seed => { let s = seed >>> 0 || 7; return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; };
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const ease = x => { const k = clamp(x); return k * k * (3 - 2 * k); };
  const kick = t => Math.exp(-(((t / BEAT) % 1 + 1) % 1) * 4.2);
  const onBeat = (t, every = 1) => Math.ceil(t / (BEAT * every) - 1e-6) * BEAT * every;

  function load(base, names = FIGURES) {
    const out = {};
    return Promise.all(names.map(name => new Promise(done => { const image = new Image(); image.onload = () => { out[name] = image; done(); }; image.onerror = done; image.src = `${base}${name}.webp${load.v || ""}`; }))).then(() => out);
  }

  // spec: {items, figures, clips: [{seconds, wide, line, picture(q)}], photo, last (the picture after the light has gone out, or null)}
  function roll(canvas, spec) {
    const pen = canvas.getContext("2d", { alpha: false });
    const [W, H] = [canvas.width, canvas.height];
    const wide = W >= H;
    const u = wide ? Math.min(W / 100, H / 52) : W / 56;
    const [vw, vh] = [W / u, H / u]; // the window in units
    const font = (weight, size, narrow) => `${weight} ${narrow ? "extra-condensed " : ""}${(size * u).toFixed(2)}px ${FACE}`;
    const long = (text, face) => { pen.font = face; return pen.measureText(text).width / u; };
    const left = wide ? Math.max(6, vw / 2 - 44) : 4;
    const room = wide ? 54 : vw - 8; // the right side belongs to the outtakes and to whoever walks in

    // ----- the lines, one under the other -----
    const rows = [];
    let y = 0;
    const put = (parts, height, more = {}) => { rows.push({ y, height, parts, ...more }); y += height; };
    const part = (text, size, color, { weight = 700, narrow = false, x = left, align = "left" } = {}) => { const face = font(weight, size, narrow); const width = long(text, face); return { text, size, color, face, width, x: align === "center" ? x - width / 2 : x }; };
    const wrap = (text, face, width) => { // as few lines as it needs, and none of them with a single word left over
      let best = broken(text, face, width);
      for (let part_ = .94; part_ > .5 && best.length > 1; part_ -= .04) { const next = broken(text, face, width * part_); if (next.length > best.length) break; best = next; }
      return best;
    };
    const broken = (text, face, width) => {
      const lines = [""];
      for (const word of text.match(/[\u3000-\u9fff\uff00-\uffef]|[^\s\u3000-\u9fff\uff00-\uffef]+\s*|\s+/g) || []) {
        if (lines[lines.length - 1] && !/^[，。！？；：、”’）]/.test(word) && long((lines[lines.length - 1] + word).trimEnd(), face) > width) lines.push(""); // no line begins with a mark
        lines[lines.length - 1] += word;
      }
      return lines.map(line => line.trim()).filter(Boolean);
    };
    const fit = (text, size, width, narrow, weight = 900) => Math.min(size, (size * width) / long(text, font(weight, size, narrow)));
    let night = 0;
    let named = 0;
    // upright there is no room beside the names: an outtake has a place of its own between two blocks and moves with them, one at a time in the window
    const PLACE = { width: 42, foot: 7.9 };
    let placed = 0;
    let since = 0;
    const place = () => {
      if (wide || placed >= (spec.clips || []).length || (placed && y - since < vh * .72)) return;
      const { shape = 16 / 9 } = spec.clips[placed];
      const width = shape > 1 ? PLACE.width : 24;
      y += 6;
      rows.push({ y, height: width / shape + 2 + PLACE.foot, parts: [], clip: placed, width });
      y += rows[rows.length - 1].height;
      since = y;
      placed += 1;
    };
    for (const item of spec.items) {
      const { k, a = "" } = item;
      const b = !wide && item.song ? "" : item.b || ""; // on a phone the songs and the authors go by with their names alone
      if (k === "gap") { y += item.h; continue; }
      if (k === "title") {
        const lines = wide ? item.t : item.t.flatMap(line => wrap(line.toUpperCase(), font(900, 11.4, true), 47));
        const size = wide ? Math.min(...lines.map(line => fit(line.toUpperCase(), 13.4, 88, true))) : 11.4;
        for (const line of lines) put([part(line.toUpperCase(), size, PEACH, { weight: 900, narrow: true, x: vw / 2, align: "center" })], size * .87, { title: true });
        y += 1.6;
        put([part(item.by, wide ? 3 : 3.6, GOLD, { x: vw / 2, align: "center" })], 4.4, { title: true });
        y = Math.max(y, (vh + y) / 2 - (wide ? 8 : 7)); // the title stands alone: what follows begins below the window
      } else if (k === "head") {
        if (named) place();
        y += wide ? 9 : 8;
        const size = fit(a.toUpperCase(), wide ? 6 : 7, room, true);
        put([part(a.toUpperCase(), size, PEACH, { weight: 900, narrow: true })], size * 1.02, { head: true });
        y += 1.2;
      } else if (k === "night") {
        if (item.n > 1) place();
        y += wide ? 4.6 : 4.4;
        night = item.n;
        const size = fit(a.toUpperCase(), wide ? 4.8 : 5.4, room, true);
        put([part(a.toUpperCase(), size, PARTY[(night - 1) % 14], { weight: 900, narrow: true })], size * 1.05, { night });
        put([part(b, wide ? 2.35 : 2.8, "#dcc9b9", { weight: 600 })], wide ? 3.9 : 4.3, {});
      } else if (k === "cast") {
        const size = fit(a, wide ? (item.song ? 2.7 : 3.4) : 3.8, room, false, 700);
        const first = part(a, size, PEACH);
        const noteSize = wide ? (item.song ? 2 : 2.5) : 2.75;
        const parts = [first];
        if (b && wide && first.width + 1.6 + long(b, font(500, noteSize)) <= room) parts.push(part(b, noteSize, NOTE, { weight: 500, x: left + first.width + 1.6 }));
        put(parts, wide ? (item.song ? 3.6 : 4.45) : b ? 4.1 : item.song ? 4.5 : 5.2, { cast: item.song ? 0 : ++named, party: Boolean(item.c), act: item.act, quiet: item.quiet });
        if (b && parts.length === 1) for (const line of wrap(b, font(500, noteSize), room)) put([part(line, noteSize, NOTE, { weight: 500 })], wide ? 3.3 : 3.4);
        if (!wide && b) y += .7;
      } else if (k === "columns") {
        const many = wide ? 3 : 2; const size = wide ? 3 : 3.7; const step = Math.ceil(item.t.length / many);
        for (let i = 0; i < step; i += 1) put(Array.from({ length: many }, (_, c) => item.t[i + c * step]).flatMap((name, c) => (name ? [part(name, size, PEACH, { x: left + (c * room) / many })] : [])), size * 1.36, { party: i === 0 });
        y += 2;
      } else if (k === "model") {
        const size = fit(a, wide ? 2.9 : 3.6, room - 9, false, 700);
        const name = part(a, size, PEACH);
        put([name, ...(item.n ? [part(item.n, wide ? 4 : 4.8, PARTY[(rows.length * 5) % 14], { weight: 900, narrow: true, x: left + name.width + 1.6 })] : [])], wide ? 4.3 : 5.2, { party: Boolean(item.c) });
        for (const line of wrap(b, font(500, wide ? 2.3 : 2.75), room)) put([part(line, wide ? 2.3 : 2.75, NOTE, { weight: 500 })], wide ? 3.1 : 3.6);
        y += 1.5;
      } else if (k === "pair") {
        put([part(a, fit(a, wide ? 2 : 2.7, room, false, 500), GOLD, { weight: 500 })], wide ? 3 : 3.7);
        for (const line of wrap(b, font(700, wide ? 3.3 : 4.1), room)) put([part(line, wide ? 3.3 : 4.1, PEACH)], wide ? 4.3 : 5.2, { party: Boolean(item.c) });
        y += 1.7;
      } else if (k === "sum") { // a number, large, and what it counts
        const size = wide ? 4.6 : 5.6;
        const number = part(b, size, PARTY[(item.p ?? rows.length) % 14], { weight: 900, narrow: true });
        const words = wrap(a, font(600, wide ? 2.4 : 3), room - number.width - 1.8);
        if (words.length > 1) y += size * .22;
        put([number, part(words[0], wide ? 2.4 : 3, PEACH, { weight: 600, x: left + number.width + 1.5 })], words.length > 1 ? size * .75 + (wide ? 2.4 : 3) * .275 : size * 1.24, { party: Boolean(item.c) });
        for (const line of words.slice(1)) put([part(line, wide ? 2.4 : 3, PEACH, { weight: 600, x: left + number.width + 1.5 })], (wide ? 2.4 : 3) * 1.27); // from baseline to baseline the same step, the first stands with the number
        if (words.length > 1) y += size * .28;
      } else if (k === "flow") {
        const size = wide ? 2.35 : 3;
        for (const line of wrap(a, font(600, size), room)) put([part(line, size, PEACH, { weight: 600 })], size * 1.5);
        y += 1;
      } else if (k === "small") {
        const size = wide ? 2.3 : 2.9;
        for (const line of wrap(a, font(500, size), room)) put([part(line, size, item.g ? GOLD : SOFT, { weight: 500 })], size * 1.42);
        y += .5;
      } else if (k === "last") {
        y += vh * .62;
        const height = wide ? vh * .53 : vh * .42;
        rows.push({ y, height, parts: [], photo: true });
        y += height + 2.4;
        put([part(a, wide ? 2.9 : fit(a, 3.8, vw - 8, false, 700), PEACH, { x: vw / 2, align: "center" })], wide ? 4.6 : 6, { end: true, swept: true });
        const size = fit(b, wide ? 3.6 : 4.2, vw - 8, false, 600);
        put([part(b, size, GOLD, { weight: 600, x: vw / 2, align: "center" })], size * 1.3, { end: true, swept: true });
      }
    }
    const places = rows.filter(row => row.clip !== undefined);
    const loud = (spec.clips || []).findIndex(each => each.sound); // the one with a sound of its own is not left out
    if (loud >= places.length && places.length) places[places.length - 1].clip = loud;
    const titles = rows.filter(row => row.title);
    const titleHeight = titles[titles.length - 1].y + titles[titles.length - 1].height;
    const top0 = (vh - titleHeight) / 2; // the title stands in the middle at first
    const lastRows = rows.filter(row => row.end || row.photo);
    const lastHeight = lastRows[lastRows.length - 1].y + lastRows[lastRows.length - 1].height - lastRows[0].y;
    const far = lastRows[0].y + top0 - Math.max(2.5, (vh - lastHeight) / 2 - 2.5); // how far it scrolls

    // ----- the clock -----
    const START = onBeat(3.4, 4); // the title stands, then it goes
    const speed = clamp(far / (spec.seconds || 96), 6, wide ? 8.4 : 14); // units a second: a line stays for more than six seconds, on an upright phone for nine
    const RAMP = 1.4;
    const travel = far / speed + RAMP;
    const scroll = t => { const x = clamp(t - START, 0, travel); const up = x < RAMP ? (x * x) / (2 * RAMP) : x - RAMP / 2; const over = Math.max(0, x - (travel - RAMP)); return speed * (up - (over * over) / (2 * RAMP)); };
    const when = s => { let [a, b] = [START, START + travel]; for (let i = 0; i < 40; i += 1) { const m = (a + b) / 2; if (scroll(m) < s) a = m; else b = m; } return b; };
    const seen = (row, at = .5) => when(row.y + top0 - vh * at); // the second at which this line is at this height of the window (0 above)
    const STOP = START + travel;
    const SWEEP = onBeat(STOP + 2.4, 4);
    const LOOK = onBeat(SWEEP + 5.4, 2);
    const OFF = onBeat(LOOK + 1.5, 4);
    const SWING = OFF + 4 * BEAT;
    const END = spec.last === null ? OFF + 2 * BEAT : SWING + 16 * BEAT;
    const line_ = (row, t) => row.y + top0 - scroll(t);

    // ----- what happens beside the names: one thing at a time, each on a beat -----
    const cast = rows.filter(row => row.cast);
    const events = [];
    const end_ = row => { const last = row.parts[row.parts.length - 1]; return last.x + last.width; };
    const free = (row, tall) => { let most = 0; for (const each of rows) if (each !== row && each.parts.length && each.y < row.y + .5 && each.y + each.height > row.y - tall) most = Math.max(most, end_(each)); return most - end_(row); }; // below 0: nothing stands over its end
    const clips = spec.clips || [];
    const order = [];
    const acts = ["guard", "crab", "cat", "whale", "snail", "hare", "sheep", "wand", "run", "cat"];
    const LENGTH = { guard: 12, cat: 12, whale: 14, run: 5, crab: 14, snail: 14, hare: 14, sheep: 9, wand: 16 };
    const from = (cast.length ? seen(cast[0], .86) : START + 4) - 4 * BEAT;
    const until = STOP - 4;
    // four figures have their place for certain, then the outtakes, the best first, as many as fit, then the other figures, evenly between each other
    const cost = seconds => onBeat(seconds + .98 * BEAT); // with a beat of nothing after it
    const own = rows.reduce((sum, row) => sum + (row.act ? (LENGTH[row.act] + 6) * BEAT : 0), 0);
    let left_ = until - from - own;
    const takes = seconds => { if (cost(seconds) > left_) return false; left_ -= cost(seconds); return true; };
    const sure = acts.slice(0, 4).filter(name => takes(LENGTH[name] * BEAT));
    const shown = !wide ? [] : clips.map((each, index) => index).filter(index => takes(clips[index].seconds));
    const come = [...sure, ...acts.slice(4).filter(name => takes(LENGTH[name] * BEAT))];
    for (let i = 0, c = 0; i < come.length || c < shown.length;) { if (i < come.length && (c >= shown.length || (i + .5) / come.length <= (c + .9) / shown.length)) order.push({ act: come[i++] }); else order.push({ clip: shown[c++] }); }
    const spare = Math.max(0, left_) / Math.max(1, order.length);
    for (const row of rows) if (row.act) events.push({ act: row.act, start: onBeat(seen(row, .62)), seconds: LENGTH[row.act] * BEAT, row, i: 0, fixed: true });
    const fixed = events.slice();
    const lasts = each => (each.act ? LENGTH[each.act] * BEAT : clips[each.clip].seconds);
    if (!wide) {
      for (const row of places) { const start = onBeat(seen(row, .93)); events.push({ clip: row.clip, start, seconds: seen(row, -row.height / vh) - start, row, i: row.clip, place: true }); }
      const middle = row => row.y + row.height / 2;
      const names = ["crab", "guard", "cat", "whale", "hare", "snail"];
      names.reduce((free_, name, i) => {
        const seconds = LENGTH[name] * BEAT;
        for (let start = Math.max(free_, onBeat(from + ((until - from) * i) / names.length)); start + seconds < Math.min(STOP - 3, from + ((until - from) * (i + 2)) / names.length + seconds); start += BEAT) { // in its own part of the way, or not at all
          if (fixed.some(each => start < each.start + each.seconds + BEAT && start + seconds > each.start - BEAT)) continue;
          let row = null;
          if (name === "guard") { if (places.some(each => line_(each, start + seconds) < vh && line_(each, start) + each.height > vh * .74)) continue; } else {
            const good = each => each.parts[0] && (each.cast || (name !== "crab" && each.party)) && !rows.some(other => other.quiet && Math.abs(other.y - each.y) < 7) && places.every(other => Math.abs(middle(other) - middle(each)) > other.height / 2 + (name === "cat" || name === "hare" ? 7 : 5)) && Math.abs(line_(each, start) - vh * .78) < 9 && (name !== "cat" || end_(each) + Math.max(0, free(each, 12)) < vw - 11); // beside the lines or not at all
            row = rows.filter(good).sort((a, b) => free(a, 9) - free(b, 9))[0];
            if (!row) continue;
          }
          events.push({ act: name, start, seconds, row, i: 20 + i });
          return onBeat(start + seconds + 2 * BEAT);
        }
        return free_;
      }, onBeat(from));
      order.length = 0;
    }
    for (let i = 0, t = onBeat(from); order.length; i += 1) {
      let start = Math.floor(t / BEAT + 1e-6) * BEAT;
      const next = fixed.find(each => each.start + each.seconds > start);
      const open = next ? next.start - BEAT - start : Infinity;
      let which = order.findIndex(each => lasts(each) <= open); // what fits before the next thing that has its own line
      if (which < 0) { start = onBeat(next.start + next.seconds + .5 * BEAT); t = start; which = 0; }
      const [now] = order.splice(which, 1);
      const seconds = lasts(now);
      if (start + seconds > STOP - 3) { if (now.clip === undefined || !order.length) continue; }
      if (start + seconds > STOP - 3) break;
      const wanted = { cat: .74, whale: .66, crab: .74, snail: .82, hare: .8, sheep: .78 }[now.act];
      const sits = { cat: 9, snail: 5, hare: 0 }[now.act];
      const worth = each => Math.abs(line_(each, start) - vh * wanted) + (sits ? Math.max(0, free(each, sits) + 5) * 1.4 : 0);
      const calm = each => !rows.some(other => other.quiet && Math.abs(other.y - each.y) < 7); // where a name stands for itself nobody stops
      const row = wanted ? rows.filter(each => (each.cast || (now.act !== "crab" && (each.party || (sits && !each.title && !each.end)))) && each.parts[0] && calm(each)).reduce((best, each) => (worth(each) < worth(best) ? each : best)) : null;
      events.push({ ...now, start, seconds, row, i });
      t += cost(seconds) + spare;
    }
    const crab = events.find(each => each.act === "crab");

    // ----- the confetti: round dots of paper in the colours of the fourteen covers. They fall with the beat, lie on the letters and heap up below -----
    const chance = random(20270101);
    const dots = [];
    const drop = (t, x, y0, vx, vy, more = {}) => dots.push({ t, x, y0, vx, vy, r: (wide ? .46 : .6) * (.7 + chance() * .75), fall: 7 + chance() * 6, phase: chance() * 6.28, turn: 2.2 + chance() * 3.4, sway: .5 + chance() * 1.3, color: PARTY[Math.floor(chance() * 14)], ...more });
    const thrown = t => t > START - 1 && t < SWEEP - 1;
    for (let b = 0; b * BEAT < SWEEP - 1; b += 1) { const t = b * BEAT; const count = t < START ? 2 : b % 4 === 0 ? 6 : 3; for (let i = 0; i < count; i += 1) if (t > 1.8) drop(t + chance() * .12, chance() * vw, -1, 0, 0); }
    for (const row of rows) {
      if (!row.party && !row.night && !row.head) continue;
      const t = onBeat(seen(row, .72));
      if (!thrown(t)) continue;
      const count = row.party ? 52 : 18;
      const right = row.parts[0].x + row.parts[0].width;
      for (let i = 0; i < count; i += 1) { const side = i % 2; drop(t + chance() * .1, (side ? right + 1 : row.parts[0].x - 1) + (chance() - .5) * 5, line_(row, t) + 2 + (chance() - .5) * 3.5, (side ? 1 : -1) * (6 + chance() * 26) * (chance() < .3 ? -.4 : 1), -(18 + chance() * 30)); }
    }
    const near = [];
    for (let t = 2, luck = random(77); t < SWEEP - 3; t += 1.1 + luck() * 1.3) near.push({ t, long: 2.6 + luck() * 1.4, x: wide && luck() < .7 ? vw * (.6 + luck() * .42) : luck() * vw, r: (wide ? 1.5 : 1.7) + luck() * 1.5, phase: luck() * 6, color: PARTY[Math.floor(luck() * 14)] });
    // how one falls: a push that dies away, then down at its own speed, from side to side; quicker on the kick
    const at = (dot, t) => { const q = t - dot.t; const dead = 1 - Math.exp(-2.3 * q); return [dot.x + (dot.vx * dead) / 2.3 + Math.sin(q * 1.7 + dot.phase) * dot.sway * Math.min(1, q), dot.y0 + dot.fall * q + ((dot.vy - dot.fall) * dead) / 2.3]; };
    const BINS = wide ? 90 : 56;
    const heap = new Float32Array(BINS);
    // where paper can lie: on the upper edge of each letter of a name or a heading, measured; the small print stays free
    const boxes = rows.filter(row => row.parts.length && !row.end).map(row => {
      const first = row.parts[0];
      const base = row.y + row.height * .5 + Math.max(...row.parts.map(each => each.size)) * .36;
      const letters = [];
      if (first.size > (wide ? 2.6 : 3.5)) { pen.font = first.face; let x = first.x; for (const letter of first.text) { const is = pen.measureText(letter); const width = is.width / u; if (letter.trim()) letters.push([x, x + width, base - is.actualBoundingBoxAscent / u]); x += width; } }
      const top = letters.length ? Math.min(...letters.map(each => each[2])) : base - first.size * .7;
      return { row, x1: first.x, x2: first.x + first.width, top, letters, last: letters.length ? letters[letters.length - 1][0] : Infinity };
    });
    dots.sort((a, b) => a.t - b.t);
    for (const dot of dots) {
      const lazy = chance();
      let [, was] = at(dot, dot.t);
      for (let t = dot.t + 1 / 20; t < dot.t + 14; t += 1 / 20) {
        const [x, now] = at(dot, t);
        if (x < -1 || x > vw + 1) { if (now > vh) break; was = now; continue; } // past the edge of the window
        if (now > was && lazy < .5 && t < STOP) {
          const [s0, s1] = [scroll(t - 1 / 20), scroll(t)];
          let under = null;
          const box = boxes.find(each => each.letters.length && x > each.x1 && x < each.x2 && was < each.top + top0 - s0 + each.row.height && now > each.top + top0 - s1 && (under = each.letters.find(([x1, x2, top]) => x >= x1 && x < x2 && was <= top + top0 - s0 && now >= top + top0 - s1)));
          if (box) { Object.assign(dot, { land: t, on: box, top: under[2] - dot.r * .3, lx: x, tilt: (chance() - .5) * .5 }); break; }
        }
        const bin = clamp(Math.floor((x / vw) * BINS), 0, BINS - 1);
        const floor = vh - heap[bin] - .2;
        if (now >= floor) {
          let k = bin;
          for (let i = 0; i < 6; i += 1) { const l = heap[Math.max(0, k - 1)], r = heap[Math.min(BINS - 1, k + 1)]; if (l < heap[k] - .12 && l <= r) k = Math.max(0, k - 1); else if (r < heap[k] - .12) k = Math.min(BINS - 1, k + 1); else break; }
          Object.assign(dot, { rest: t, rx: ((k + .15 + chance() * .7) / BINS) * vw, ry: vh - heap[k] - .15, tilt: (chance() - .5) * 1.4 });
          heap[k] += dot.r * (wide ? .2 : .11);
          break;
        }
        was = now;
      }
    }
    const paper = (x, y0, r, flat, tilt, color) => { pen.fillStyle = color; pen.beginPath(); pen.ellipse(x * u, y0 * u, r * u, Math.max(.08, r * flat) * u, tilt, 0, 6.2832); pen.fill(); };

    // ----- figures -----
    const lamp = (x, y0, r, alpha) => { const light = pen.createRadialGradient(x * u, y0 * u, 0, x * u, y0 * u, r * u); for (const [k, part_] of [[0, 1], [.25, .74], [.5, .38], [.72, .13], [.88, .03], [1, 0]]) light.addColorStop(k, `rgba(206,142,92,${(alpha * part_).toFixed(4)})`); pen.fillStyle = light; pen.fillRect((x - r) * u, (y0 - r) * u, 2 * r * u, 2 * r * u); };
    const figure = (name, x, foot, height, { flip = false, turn = 0, alpha = 1, squash = 1 } = {}) => {
      const image = spec.figures[name];
      if (!image) return 0;
      const width = (height * image.width) / image.height;
      pen.save();
      pen.globalAlpha = alpha;
      pen.translate(x * u, foot * u);
      if (turn) pen.rotate(turn);
      pen.scale(flip ? -1 : 1, squash);
      pen.drawImage(image, (-width / 2) * u, -height * u, width * u, height * u);
      pen.restore();
      return width;
    };
    const topOf = (row, t) => { const box = boxes.find(each => each.row === row); return box.top + (row.parts[0].size > 4 ? 0 : .5) + top0 - scroll(t); };
    const pick = crab ? crab.start + 5 * BEAT : Infinity;
    const DANCE = [0, 1, 3, 1, 2, 6, 5, 4, 0, 7, 3, 1];
    const HIT = [0, 1, 2, 7, 0, 3, 2, 1];
    const WANDS = [0, 1, 4, 5, 1, 2, 3, 6];
    const PULL = [0, 0, -1, 1, 0, 0, 0, 0];
    const play = {
      guard(q, t) { const up = ease(q / .4) * ease((12 * BEAT - q) / .4); lamp(vw - (wide ? 14 : 9), vh - 12, 27, .46 * up); figure(Math.floor(t / BEAT) % 8 === 7 ? "guardcam" : "guard", vw - (wide ? 14 : 9), vh + 2 + (1 - up) * 30, wide ? 30 : 34, { turn: -.02 * kick(t) }); },
      cat(q, t, { row }) { const b = Math.floor((q + 1e-6) / BEAT); const x = end_(row) + Math.max(0, free(row, wide ? 14 : 10)) + (wide ? 3.6 : 2.7); figure(`cat${DANCE[b % 12]}`, x, line_(row, t) + row.height * .5 + Math.max(...row.parts.map(each => each.size)) * .36, (wide ? 16.5 : 12) * ease(q / .22) * ease((12 * BEAT - q) / .22), { flip: b % 4 > 1, squash: 1 - .05 * kick(q) }); },
      hare(q, t, { row }) { const b = Math.floor((q + 1e-6) / BEAT); const x = vw + 7 - ((vw * (wide ? .8 : 1) + 14) * q) / (14 * BEAT); figure(`hare${HIT[b % 8]}`, x, topOf(row, t) + .3 - Math.abs(Math.sin((q / BEAT) * Math.PI)) * .9, wide ? 16.5 : 13, { turn: .04 * Math.sin((q / BEAT) * Math.PI) }); },
      sheep(q, t, { row }) { for (const [late, size] of [[0, 1], [1.6, .82]]) { const p = (q - late * BEAT) / (7 * BEAT); if (p <= 0 || p >= 1) continue; const x = vw + 6 - (vw * (wide ? .8 : 1) + 12) * p; const hop = Math.abs(Math.sin(p * Math.PI * 3.5)); figure("sheep", x, topOf(row, t) + .4 - hop * 5.4, 7.4 * size, { flip: true, turn: Math.cos(p * Math.PI * 3.5) * .18 }); } },
      whale(q, t, { row }) { const p = q / (14 * BEAT); const x = vw + 13 - (vw + 26) * p; figure("whale", x, line_(row, t) + row.height * .5 + 5.4 + Math.sin(q * 1.9) * .7, wide ? 10.5 : 8, { turn: Math.sin(q * 1.9 + 1) * .05 }); },
      crab(q, t, { row }) {
        const last = row.parts[0]; const goal = last.x + last.width + 1.4; const out = vw + 6;
        const away = q > 5 * BEAT; const x = away ? goal + (out - goal) * clamp((q - 5.6 * BEAT) / (8 * BEAT)) : out + (goal - out) * ease(q / (4.6 * BEAT));
        const foot = line_(row, t) + row.height * .86; const step = Math.abs(Math.sin((q / BEAT) * Math.PI * 2)) * .35;
        figure("crab", x, foot - step, wide ? 8 : 6.6, { flip: away, turn: Math.sin((q / BEAT) * Math.PI * 2) * .05 });
        if (away) { const letter = [...last.text].pop(); pen.font = last.face; pen.fillStyle = last.color; pen.save(); pen.translate(x * u, (foot - (wide ? 8.4 : 7) - step * 1.4) * u); pen.rotate(Math.sin((q / BEAT) * Math.PI) * .16); pen.fillText(letter, -pen.measureText(letter).width / 2, 0); pen.restore(); }
      },
      snail(q, t, { row }) { figure("snail", Math.max(end_(row) - 3, end_(row) + free(row, 5) + 4) + 6 - q * .85, topOf(row, t) + .3, wide ? 7.4 : 5.6, { flip: true, squash: 1 + .02 * Math.sin(q * 3), alpha: ease(q / .3) }); },
      run(q, t, { row } = {}) { const p = q / (5 * BEAT); const ground = row ? line_(row, t) + row.height * .9 : vh * .8; figure(`run${Math.floor(q * 13) % 8}`, vw + 9 - (vw + 18) * p, ground - Math.abs(Math.sin(q * 20)) * .5, wide ? 20 : 16); }, // along his own line
      wand(q, t) { const b = Math.floor((q + 1e-6) / BEAT); const up = ease(q / .35) * ease((16 * BEAT - q) / .35); lamp(vw - (wide ? 19 : 14), vh * .66, 27, .46 * up); figure(`wand${WANDS[Math.floor(b / 2) % 8]}`, vw - (wide ? 19 : 14), vh * .96 + (1 - up) * 38, wide ? 33 : 21, { squash: 1 - .02 * kick(q) }); },
    };
    // what the figures do to the lines
    function shift(row, index, t, event) {
      let [dx, dy, turn] = [0, 0, 0];
      if (event?.act === "whale" && event.row === row) { const nose = vw + 13 - ((vw + 26) * (t - event.start)) / (14 * BEAT) - (wide ? 11 : 8.4); dx = -clamp(end_(row) - nose, 0, end_(row) + 4); const back = ((t - event.start) / BEAT - 11.4) / 2.4; dx *= 1 - ease(back); turn = dx * .0006; }
      if (event?.act === "hare") { const here = rows.indexOf(event.row); if (Math.abs(index - here) < 2) { dy = (index % 2 ? 1 : -1) * .42 * kick(t - event.start); } }
      if (event?.act === "wand") { const b = (t - event.start) / BEAT; const pose = n => PULL[WANDS[((Math.floor(n) % 8) + 8) % 8]] || 0; const step = Math.floor(b / 2); dx = (pose(step - 1) + (pose(step) - pose(step - 1)) * ease((b / 2 - step) * 2.4)) * 2.2 * ease((16 - b) / 2); }
      return [dx, dy, turn];
    }

    function clip(event, t, at = null) {
      const q = t - event.start;
      const { seconds, line, picture, shape = 16 / 9 } = clips[event.clip];
      const image = picture(q);
      const width = wide ? (shape > 1 ? 34 : 18) : event.row.width;
      const height = width / shape;
      const face = font(600, wide ? 2.05 : 2.6);
      const words = wrap(line, face, width - 1);
      const foot = words.length * (wide ? 2.6 : 3.2) + 1.5;
      const [x, y0] = at ? [vw / 2, at + 1 + height / 2] : [vw - width / 2 - 2.6, vh * .47];
      const come = at ? 1 : ease(q / .28), go = at ? 0 : ease((q - seconds + .3) / .3);
      pen.save();
      pen.translate(x * u, (y0 + go * go * 9) * u);
      pen.rotate((event.i % 4 < 2 ? -1 : 1) * (.028 + .01 * (event.i % 3)) + go * .12);
      pen.scale(.86 + .14 * come + .012 * kick(t), .86 + .14 * come + .012 * kick(t));
      pen.globalAlpha = come * (1 - go);
      pen.fillStyle = PAPER; pen.fillRect((-width / 2 - 1) * u, (-height / 2 - 1) * u, (width + 2) * u, (height + 2 + foot - .6) * u);
      pen.fillStyle = "#222"; pen.fillRect((-width / 2) * u, (-height / 2) * u, width * u, height * u);
      if (image) pen.drawImage(image, (-width / 2) * u, (-height / 2) * u, width * u, height * u);
      pen.fillStyle = INK; pen.font = face;
      words.forEach((text, i) => pen.fillText(text, (-width / 2 + .4) * u, (height / 2 + 2.2 + i * (wide ? 2.6 : 3.2)) * u));
      const edge = random(event.i * 97 + 5);
      for (let i = 0; i < 15; i += 1) { const px = (edge() - .5) * width; const r = (wide ? .36 : .5) * (.8 + edge() * .5); if (edge() * Math.min(5, seconds) * .6 < q) paper(px, -height / 2 - 1.15 - edge() * .25, r, .45, (edge() - .5) * .6, PARTY[Math.floor(edge() * 14)]); }
      pen.restore();
    }

    // ----- the end: somebody sweeps up, sees us, and switches off the light -----
    const TIP = 5.6; // from the middle of his feet to the bristles
    const broomAt = t => { const goal = wide ? vw * .3 : vw * .42; const p = clamp((t - SWEEP) / (LOOK - SWEEP)); return vw + 8 - (vw + 8 - goal) * p; };
    const snailBack = t => -5 + Math.max(0, t - STOP + 1) * (wide ? 1.75 : 1.35);

    function swing(t) {
      const q = t - SWING;
      if (spec.last) spec.last(pen, q, W, H);
      else {
        const sky = pen.createLinearGradient(0, 0, 0, H);
        for (const [k, color] of [[0, "#9fb7cf"], [.42, "#f3d9c0"], [.6, "#f7c9a0"], [.601, "#8d98a6"], [1, "#39424d"]]) sky.addColorStop(k, color);
        pen.fillStyle = sky; pen.fillRect(0, 0, W, H);
        const waves = random(5);
        for (let i = 0; i < 90; i += 1) { const wy = .61 + waves() * .38; pen.fillStyle = `rgba(255,226,190,${.05 + waves() * .16})`; pen.fillRect((waves() * 1.1 - .05 + Math.sin(q + i) * .004) * W, wy * H, (.02 + waves() * .1) * W, .0022 * H * (1 + wy)); }
        const image = spec.figures.swing;
        if (image) { const width = wide ? 17 : 22; const height = (width * image.height) / image.width; const angle = Math.sin(q * 1.55 + .5) * .075; pen.save(); pen.translate(W * (wide ? .56 : .5), -H * .12); pen.rotate(angle); pen.strokeStyle = "#8b7355"; pen.lineWidth = .32 * u; for (const side of [-.41, .41]) { pen.beginPath(); pen.moveTo(side * width * u, -5 * u); pen.lineTo(side * width * u, vh * .8 * u); pen.stroke(); } pen.drawImage(image, (-width / 2) * u, (vh * .8) * u, width * u, height * u); pen.restore(); }
      }
      const dark = Math.max(1 - ease(q / .5), ease((t - END + 1.1) / 1));
      if (dark > 0) { pen.fillStyle = `rgba(0,0,0,${dark})`; pen.fillRect(0, 0, W, H); }
    }

    function draw(t) {
      pen.setTransform(1, 0, 0, 1, 0, 0);
      pen.globalAlpha = 1;
      pen.textBaseline = "alphabetic";
      if (t >= SWING && END > SWING) { swing(t); return; }
      pen.fillStyle = t >= OFF ? "#000" : GROUND;
      pen.fillRect(0, 0, W, H);
      if (t >= OFF) return;
      const event = events.find(each => !each.place && t >= each.start && t < each.start + each.seconds);
      const s = scroll(t);
      const broom = t >= SWEEP ? broomAt(t) : Infinity;
      const shifts = new Map();
      rows.forEach((row, index) => { if (Math.abs(line_(row, t) - vh / 2) < vh) shifts.set(row, shift(row, index, t, event)[0]); });
      const paint = lying => {
      for (const dot of dots) {
          if (t < dot.t) break;
          if (dot.land && t >= dot.land) { if (!lying) continue; if (dot.on.row === crab?.row && t >= pick && dot.lx >= dot.on.last) continue; const y0 = dot.top + top0 - s; if (y0 > -1) paper(dot.lx + (shifts.get(dot.on.row) || 0), y0, dot.r, .45, dot.tilt, dot.color); continue; }
          if (dot.rest && t >= dot.rest) {
            if (!lying) continue;
            let x = dot.rx, y0 = dot.ry;
            if (t >= SWEEP) { const push = x - (broom - TIP - dot.r * 6); if (push > 0) { x -= push + Math.abs(dot.phase - 3) * 1.1; y0 -= Math.min(4.5, push * .05) * (dot.phase / 6.3) + Math.abs(Math.sin(t * 9 + dot.phase)) * .35; } }
            paper(x, y0, dot.r, .62, dot.tilt, dot.color);
            continue;
          }
          const q = t - dot.t; if (lying || q > 14) continue;
          const [x, y0] = at(dot, t);
          if (y0 < vh + 1 && y0 > -2) paper(x, y0 + .35 * kick(t), dot.r, .3 + .7 * Math.abs(Math.cos(q * dot.turn + dot.phase)), Math.sin(q * 1.3 + dot.phase) * .8, dot.color);
        }
      };
      for (const piece of near) { const q = (t - piece.t) / piece.long; if (q < 0 || q > 1) continue; const [px, py] = [piece.x + Math.sin(q * 5 + piece.phase) * 5, -4 + (vh + 8) * q]; const soft = pen.createRadialGradient(px * u, py * u, 0, px * u, py * u, piece.r * u); soft.addColorStop(0, piece.color + "8c"); soft.addColorStop(.62, piece.color + "70"); soft.addColorStop(1, piece.color + "00"); pen.fillStyle = soft; pen.fillRect((px - piece.r) * u, (py - piece.r) * u, 2 * piece.r * u, 2 * piece.r * u); }
      paint(false);
      rows.forEach((row, index) => {
        const top = row.y + top0 - s;
        if (top > vh + 1 || top + row.height < -1) return;
        if (row.clip !== undefined) { clip(events.find(each => each.row === row && each.place), t, top); return; }
        if (row.photo) {
          const image = spec.photo;
          if (image) {
            const width = (row.height * image.width) / image.height;
            pen.save(); pen.translate((vw / 2) * u, (top + row.height / 2) * u); pen.rotate(-.018); pen.fillStyle = PAPER; pen.fillRect((-width / 2 - 1.1) * u, (-row.height / 2 - 1.1) * u, (width + 2.2) * u, (row.height + 2.2) * u); pen.drawImage(image, (-width / 2) * u, (-row.height / 2) * u, width * u, row.height * u); pen.restore();
            const cap = random(2512);
            for (let i = 0; i < 34; i += 1) { // the edge of the cap, from its peak on the left to where it leaves the picture
              const px = .07 + cap() * .9; const edge = px < .36 ? .225 - (px - .07) * .62 + Math.max(0, .12 - px) * .4 : .018 + cap() * .1 * (px - .3); const size = (wide ? .5 : .62) * (.7 + cap() * .7); const tilt = px < .36 ? -.5 + cap() * .4 : (cap() - .5) * .7; const color = PARTY[Math.floor(cap() * 14)]; const lands = STOP - 2.2 + i * .13 + cap() * .2; const high = Math.max(0, lands - t) * 13;
              if (high < vh) paper(vw / 2 - width / 2 + px * width + Math.sin(high * .3 + i) * Math.min(1, high * .2), top + edge * row.height - high, size, high ? .4 + .6 * Math.abs(Math.cos(high * .4 + i)) : .5, high ? high * .2 : tilt, color);
            }
          }
          return;
        }
        const [dx, dy, turn] = shift(row, index, t, event);
        const base = top + row.height * .5 + Math.max(...row.parts.map(each => each.size)) * .36;
        const seen_ = row.title ? ease((t - .7) / .9) : 1;
        pen.globalAlpha = seen_;
        for (const each of row.parts) {
          pen.font = each.face; pen.fillStyle = each.color;
          let { text } = each;
          if (crab?.row === row && each === row.parts[0] && t >= pick) text = [...text].slice(0, -1).join("");
          if (row.swept && t >= SWEEP) { // letter by letter before the broom
            let x = each.x;
            const goal = wide ? vw * .3 : vw * .42;
            for (const letter of text) {
              const width = pen.measureText(letter).width / u; const luck = random(Math.floor(x * 131) + index * 7919); const [l1, l2, l3] = [luck(), luck(), luck()];
              const meets = SWEEP + ((vw + 8 - TIP + 1 - x) / (vw + 8 - goal)) * (LOOK - SWEEP) - .5 - l1 * .35; const q = Math.max(0, t - meets);
              const down = Math.min(vh - .5 - l2 * .9 - base, 46 * q * q); const landed = q > Math.sqrt((vh - base) / 46);
              const ahead = broom - TIP - l3 * (wide ? 15 : 11); const px = landed ? Math.min(x, ahead) : x; const rolled = (x - px) * .42 + (q > 0 ? Math.min(q, .4) * (l1 - .5) * 5 : 0);
              pen.save(); pen.translate((px + width / 2) * u, (base + Math.max(0, down) - each.size * .34) * u); pen.rotate(-rolled); pen.fillText(letter, (-width / 2) * u, each.size * .34 * u); pen.restore(); x += width;
            }
            continue;
          }
          pen.save();
          pen.translate((each.x + dx) * u, (base + dy) * u);
          if (turn) pen.rotate(turn);
          pen.fillText(text, 0, 0);
          pen.restore();
        }
        pen.globalAlpha = 1;
      });
      if (spec.low && t < STOP) {
        const [low, soft] = [spec.low / u, 10];
        const dark = pen.createLinearGradient(0, (vh - low - soft) * u, 0, vh * u);
        const all = 1 - ease((t - STOP + 2) / 1.6);
        for (const [k, a] of [[0, 0], [soft * .5, .5], [soft, .93], [soft + low, 1]]) dark.addColorStop(Math.min(1, k / (soft + low)), `rgba(11,10,10,${a * all})`);
        pen.fillStyle = dark;
        pen.fillRect(0, (vh - low - soft) * u, W, (low + soft) * u);
      }
      if (event?.act === "crab" || event?.act === "whale" || event?.act === "hare" || event?.act === "sheep" || event?.act === "cat" || event?.act === "snail") play[event.act](t - event.start, t, event);
      paint(true);
      if (event && ["guard", "run", "wand"].includes(event.act)) play[event.act](t - event.start, t, event);
      if (event && event.clip !== undefined) clip(event, t);
      // Guardrail's clicker counts the names that have gone past the middle
      const done = cast.reduce((sum, row) => sum + (row.y + top0 - s < vh * .5 ? 1 : 0), 0);
      const away_ = done === cast.length ? t - seen(cast[cast.length - 1], .5) - 3 : 0;
      if (done && away_ < .6) {
        const size = wide ? 3.4 : 4.4; const newest = cast[done - 1]; const since = t - seen(newest, .5);
        const text = String(done).padStart(4, "0"); pen.font = font(800, size, true); const width = pen.measureText(text).width / u;
        const swell = 1 + .14 * Math.exp(-Math.max(0, since) * 9);
        pen.save(); pen.translate((vw - 3 - width / 2) * u, (wide ? 4.6 : 5.6) * u); pen.globalAlpha = 1 - ease(away_ / .6); pen.scale(swell, swell); pen.fillStyle = "#1d1b1a"; pen.fillRect((-width / 2 - .8) * u, -size * .92 * u, (width + 1.6) * u, size * 1.2 * u); pen.fillStyle = PAPER; pen.fillText(text, (-width / 2) * u, 0); pen.restore();
      }
      if (t < 1.5) { pen.fillStyle = `rgba(0,0,0,${1 - ease((t - .3) / 1.2)})`; pen.fillRect(0, 0, W, H); } // out of black
      if (t >= STOP - 1) figure("snail", snailBack(t), vh - .4, wide ? 6 : 6.4, { squash: 1 + .02 * Math.sin(t * 3) });
      if (t >= SWEEP - 1) { const stands = t >= LOOK; const x = broomAt(t); lamp(x, vh - 10, 26, .42); const b = Math.floor((t - SWEEP) / BEAT + 1e-6); const stroke = ((t - SWEEP) / BEAT) % 1; figure(stands ? "sweep2" : `sweep${((b % 2) + 2) % 2}`, x, vh - .2, 17, { turn: stands ? 0 : (b % 2 ? -.05 : .03) * Math.sin(Math.min(1, Math.abs(stroke) * 1.6) * Math.PI) }); }
    }
    return { draw, length: END, off: OFF, stop: STOP, start: START, events, rows, speed };
  }

  window.nightRoll = roll;
  window.nightRoll.load = load;
  window.nightRoll.BEAT = BEAT;
})();
