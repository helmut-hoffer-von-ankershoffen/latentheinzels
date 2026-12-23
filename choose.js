// The start: "You have to choose." Guardrail stands behind the cover as behind a door and holds out two small foam things, a blue one beside the movie, a red one beside the
// nights. They are earplugs, which is what a bouncer hands out. Nobody is forced: links, scrolling, the bar and the keyboard's order stay as they are, and from the second press
// of a visit on the buttons work at once. The way itself is opened by night.js, as ever; this script only holds the first press for a moment. Its looks: choose.css.
(() => {
  const WORDS = {
    en: { back: "Back already? Choose again.", later: "Or scroll down and choose later", first: "Or scroll down first", say: "You have to choose.", blue: "Lean back. There is breakfast at the end.", red: "Stay awake. It goes down a long way.", done: "Good choice. They are earplugs. It gets loud.", rest: "I have time until midnight.", alt: "Guardrail, the bouncer, looks round the edge of the cover and holds out one hand on each side." },
    de: { back: "Schon zurück? Wähl noch mal.", later: "Oder scroll weiter und wähl später", first: "Oder scroll erst mal", say: "Du musst dich entscheiden.", blue: "Lehn dich zurück. Am Ende gibt es Frühstück.", red: "Bleib wach. Es geht weit hinunter.", done: "Gute Wahl. Das sind Ohrstöpsel. Es wird laut.", rest: "Ich habe Zeit bis Mitternacht.", alt: "Guardrail, der Türsteher, schaut um den Rand des Covers und hält auf jeder Seite eine Hand hin." },
    fr: { back: "Déjà de retour ? Choisis encore.", later: "Ou descends, et choisis plus tard", first: "Ou descends d’abord", say: "Tu dois choisir.", blue: "Installe-toi. Il y a un petit déjeuner à la fin.", red: "Ne t’endors pas. Ça descend loin.", done: "Bon choix. Ce sont des bouchons d’oreilles. Ça va être fort.", rest: "J’ai le temps jusqu’à minuit.", alt: "Guardrail, le videur, regarde par-dessus le bord de la pochette et tend une main de chaque côté." },
    zh: { back: "这么快就回来了？再选一次。", later: "也可以先往下看，以后再选", first: "也可以先往下看", say: "你得选一个。", blue: "往后靠。最后有早餐。", red: "别睡着。下面很深。", done: "选得好。这是耳塞。会很吵。", rest: "我可以等到午夜。", alt: "看门人 Guardrail 从封面边上探出头来，两边各伸出一只手。" },
  };
  const KEY = "stay-close-chosen"; // this visit only
  const PIC = "/assets/choose/";
  const V = "97e21422"; // of the pictures: night/build.py says so when they have changed
  const still = matchMedia("(prefers-reduced-motion: reduce)");
  const wide = matchMedia("(min-width: 900px) and (min-height: 521px)");
  let chosen = false;
  try { chosen = sessionStorage.getItem(KEY) === "1"; } catch { /* then it is asked once per page */ }
  let rested = false; // the bouncer says that he has time only once
  let loaded = document.readyState === "complete" ? 0 : Infinity; // two seconds count from here
  if (loaded) addEventListener("load", () => { loaded = performance.now(); }, { once: true });

  (window.sitePage || (init => init(new AbortController().signal)))(signal => {
    const ways = document.querySelector(".t00 .ways");
    if (!ways) return;
    const words = WORDS[document.documentElement.lang.slice(0, 2)] || WORDS.en;
    const [movie, nights] = ways.querySelectorAll(".way");
    const sides = { blue: movie, red: nights };
    const make = (tag, css, more = {}) => Object.assign(document.createElement(tag), { className: css, ...more });
    const picture = (name, css = "", alt = "") => make("img", css, { src: `${PIC}${name}.webp?v=${V}`, alt, decoding: "async", draggable: false });

    // Every sentence stays in one piece where there is room for it.
    const put = (node, text) => { node.replaceChildren(...text.split(/(?<=[.。]) ?/).filter(Boolean).flatMap(one => [make("span", "", { textContent: one }), text.includes("。") ? "" : " "])); return node; };

    // ----- what stands there -----
    const box = make("div", "gd");
    const head = make("div", "gd-head");
    head.append(picture("head", "", words.alt));
    const say = put(make("p", "gd-say"), chosen ? words.back : words.say);
    box.append(head, say);
    for (const [side, css] of [["blue", "gd-lean"], ["red", "gd-stay"]]) {
      const hand = make("a", `gd-hand gd-${side}`, { href: sides[side].href, tabIndex: -1 }); // pressed like its button, which stays the one for keys and for reading aloud
      hand.setAttribute("aria-hidden", "true");
      hand.append(picture(`hand-${side}`));
      box.append(hand, put(make("p", css), words[side]));
      sides[side].querySelector("b").append(picture(`plug-${side}`, "gd-plug"));
    }
    ways.append(box);
    // In the gap under the two buttons, with him or without: nobody has to choose now. A phone has no room for his head, there his sentence stands in the same line.
    const low = make("button", "gd-low", { type: "button" });
    low.innerHTML = '<span class="gd-ask"></span> <span class="gd-first"></span><span class="gd-later"></span> <svg viewBox="0 0 12 16" aria-hidden="true"><path d="M6 1v13M1 9l5 5 5-5"/></svg>';
    const ask = text => { low.querySelector(".gd-ask").textContent = text; };
    ask(chosen ? words.back : words.say);
    low.querySelector(".gd-first").textContent = words.first;
    low.querySelector(".gd-later").textContent = words.later;
    low.addEventListener("click", () => document.querySelector(".t00 .cv-text")?.scrollIntoView({ behavior: still.matches ? "instant" : "smooth", block: "start" }));
    ways.append(low);
    const gone = () => ways.classList.toggle("gd-scrolled", scrollY > 16);
    addEventListener("scroll", gone, { signal, passive: true });
    gone();
    ways.classList.add("gd-on");
    // Whoever else wants to point at something on this page (nudge.js) waits while his hands are there.
    window.nightHands = () => ways.isConnected && ways.classList.contains("gd-out") && visible();

    const pictures = [...ways.querySelectorAll(".gd img, .gd-plug")];

    // ----- he comes out two seconds after the page is there, once somebody sees the cover; if nobody chooses for ten more, he says one thing -----
    let seen = 0;
    let last = performance.now();
    const visible = () => { const { top, bottom } = ways.getBoundingClientRect(); return !document.hidden && !document.documentElement.classList.contains("films") && bottom > 120 && top > -.5 * innerHeight; };
    const out = () => { ways.classList.add("gd-out"); setTimeout(() => ways.classList.add("gd-ready"), still.matches ? 0 : 2300); seen = 0; };
    const speak = text => { say.classList.add("gd-turn"); setTimeout(() => { put(say, text); say.classList.remove("gd-turn"); }, still.matches ? 0 : 500); };
    if (still.matches || chosen) out();
    const clock = setInterval(() => {
      const now = performance.now();
      const step = now - last;
      last = now;
      if (!visible() || now < loaded) { if (ways.classList.contains("gd-out")) seen = 0; return; }
      seen += Math.min(step, 500);
      if (!ways.classList.contains("gd-out")) { if (seen >= 2000 && pictures.every(one => one.complete)) out(); return; }
      if (chosen || rested) { clearInterval(clock); return; }
      if (seen >= 12000) { rested = true; speak(words.rest); }
    }, 200);
    for (const type of ["scroll", "keydown", "pointerdown"]) addEventListener(type, () => { if (ways.classList.contains("gd-out")) seen = 0; }, { signal, passive: true });
    signal.addEventListener("abort", () => clearInterval(clock));

    // ----- the pointer or the keyboard at one of the two: its hand comes nearer, the other draws back -----
    const sideOf = node => { const a = node?.closest?.(".ways a"); return a ? (new URL(a.href).pathname === new URL(movie.href).pathname ? "blue" : "red") : ""; };
    const lean = side => { for (const one of ["blue", "red"]) ways.classList.toggle(`gd-to-${one}`, one === side); };
    ways.addEventListener("pointerover", event => { if (event.pointerType === "mouse") lean(sideOf(event.target)); }, { signal });
    ways.addEventListener("pointerleave", () => lean(sideOf(document.activeElement)), { signal });
    ways.addEventListener("focusin", event => { if (event.target.matches(":focus-visible")) lean(sideOf(event.target)); }, { signal });
    ways.addEventListener("focusout", () => lean(""), { signal });

    // ----- the first press: the music at once, the earplug large, one line, then the way. The next press or key goes on -----
    const again = () => setTimeout(() => { put(say, words.back); ask(words.back); }, 400); // whoever comes back to the start finds both hands out and may choose again
    let open = null; // what ends the moment early
    let through = false;
    function hold(side) {
      const way = sides[side];
      const done = make("div", "gd-done");
      const line = put(make("p", ""), words.done);
      line.setAttribute("role", "status");
      const large = picture(`plug-${side}`, "gd-large");
      done.append(large, line, picture(`hand-${side}`, `gd-rise gd-of-${side}`));
      const from = ways.querySelector(`.gd-${side}`).getBoundingClientRect();
      if (wide.matches && from.width) { // it comes from its hand
        done.style.setProperty("--x", `${Math.round(from.left + from.width / 2 - innerWidth / 2)}px`);
        done.style.setProperty("--y", `${Math.round(from.top + from.height / 2 - innerHeight * .4)}px`);
      }
      document.body.append(done);
      void done.offsetWidth;
      done.classList.add("on");
      let timer = 0;
      open = () => {
        clearTimeout(timer);
        open = null;
        through = true;
        way.click();
        through = false;
        done.classList.remove("on");
        setTimeout(() => done.remove(), 260);
        again();
        lean("");
      };
      timer = setTimeout(() => open?.(), 1650); // the line is there after .45 of it
      done.addEventListener("click", () => open?.());
      signal.addEventListener("abort", () => { clearTimeout(timer); open = null; done.remove(); });
    }
    addEventListener("click", event => {
      if (through || open || chosen || event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const side = sideOf(event.target);
      const film = window.night?.film;
      if (!side || !film || !ways.contains(event.target)) return;
      chosen = true;
      window.nightSide = side; // for the end of the movie (last.js); this page only, never kept
      try { sessionStorage.setItem(KEY, "1"); } catch { /* as above */ }
      if (still.matches || side === "red") { again(); return; } // no waiting time: the nights begin right below, the page moves there at once (night.js)
      event.preventDefault();
      event.stopImmediatePropagation();
      if (!film.started()) film.start(film.place()); else if (!film.playing()) window.night.play();
      hold(side);
    }, { capture: true, signal });
    addEventListener("keydown", event => {
      if (!open || event.repeat || ["Shift", "Control", "Alt", "Meta"].includes(event.key)) return;
      event.preventDefault();
      event.stopImmediatePropagation();
      open();
    }, { capture: true, signal });
  });
})();
