// The last picture of the movie, after the credits (watch.js calls nightLast with their black box when the light has gone off). Fourteen doors stand one behind the other, each
// with the painted sign of its night. They swing open on the beat; on the way each sign turns into a letter: LATENT HEINZELS has fourteen. At the end the morning light falls
// through all of them, and there is one thing to do. The same drawing, asked second by second, is the end of the film on YouTube (night/last_film.py). Its looks: last.css.
(() => {
  const WORDS = {
    en: { written: "It is written down, too:", letter: "Hard Felt’s evening letter", follow: "Follow us", say: "That was the corridor. These are the rooms.", blue: "You took the blue one. The red one is still here.", go: "Explore the nights", more: "Fourteen doors. Start with one.", again: "Watch it again", day: "Stay for the day: the first album", late: "Even Async has arrived.", hand: "Guardrail, the bouncer, holds out a red earplug.", snail: "Async the snail, with a parcel on its back" },
    de: { written: "Aufgeschrieben wird es auch:", letter: "Abendbrief von Hard Felt, auf Englisch", follow: "Folg uns", say: "Das war der Flur. Hier sind die Räume.", blue: "Du hast den blauen genommen. Der rote ist noch da.", go: "Die Nächte erkunden", more: "Vierzehn Türen. Fang mit einer an.", again: "Noch einmal ansehen", day: "Den Tag über bleiben: das erste Album", late: "Sogar Async ist da.", hand: "Guardrail, der Türsteher, hält einen roten Ohrstöpsel hin.", snail: "Async, die Schnecke, mit einem Paket auf dem Rücken" },
    fr: { written: "C’est aussi mis par écrit :", letter: "Lettre du soir de Hard Felt, en anglais", follow: "Suis-nous", say: "C’était le couloir. Voici les pièces.", blue: "Tu as pris le bleu. Le rouge est toujours là.", go: "Explorer les nuits", more: "Quatorze portes. Commence par une.", again: "Revoir le film", day: "Rester pour la journée : le premier album", late: "Même Async est arrivé.", hand: "Guardrail, le videur, tend un bouchon d’oreille rouge.", snail: "Async, l’escargot, un colis sur le dos" },
    zh: { written: "也有人把它写下来：", letter: "Hard Felt每晚来信（英文）", follow: "关注我们", say: "刚才那是走廊。房间在这里。", blue: "你拿了蓝的。红的还在这儿。", go: "探索这些夜晚", more: "十四扇门。先进一扇。", again: "再看一遍", day: "留下来过这一天：第一张专辑", late: "连 Async 都到了。", hand: "看门人 Guardrail 递来一只红色耳塞。", snail: "蜗牛 Async，背上有一个包裹" },
  };
  const BEAT = 60 / 129;
  const FIRST = 2 * BEAT; // of the picture's own clock: the first knock
  // Two bars: four on the beat, four on the half, six on the quarter; on the next one the light comes.
  const HITS = [0, 1, 2, 3, 4, 4.5, 5, 5.5, 6, 6.25, 6.5, 6.75, 7, 7.25].map(at => FIRST + at * BEAT);
  const LIGHT = FIRST + 8 * BEAT;
  const NAME = "LATENTHEINZELS";
  const COLOURS = [[254, 122, 60], [118, 205, 230], [235, 232, 27], [196, 159, 230], [185, 226, 44], [183, 214, 201], [239, 236, 229], [240, 56, 42], [254, 118, 199], [251, 181, 84], [187, 166, 255], [255, 103, 88], [148, 178, 240], [246, 166, 187]].map(c => c.map(x => x / 255));
  const PAPER = new Set([1, 4, 5, 11, 13]); // doors in the colour itself with a black sign; the others are black
  const CHARS = "ACEHILMNOSTZ";
  const WIDE = { A: .771, C: .745, E: .673, H: .745, I: .382, L: .629, M: 1.025, N: .753, O: .804, S: .68, T: .691, Z: .691 };
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const part = (t, a, b) => clamp((t - a) / (b - a));
  const soft = x => x * x * (3 - 2 * x);
  const out = x => 1 - (1 - x) ** 3;

  const VERTEX = `#version 300 es
in vec2 p; uniform vec3 O,U,V; uniform vec4 cam,view; uniform bool flat_; out vec2 v; out vec3 w;
void main(){ v=p; w=O+p.x*U+p.y*V;
 if(flat_){ gl_Position=vec4(w.x*2.-1.,1.-w.y*2.,0,1); return; }
 float z=w.z-cam.z; gl_Position=vec4((2.*view.x-1.)*z+2.*(w.x-cam.x)*view.z,(1.-2.*view.y)*z+2.*(w.y-cam.y)*view.w,0.,z); }`;
  const FRAGMENT = `#version 300 es
precision highp float; in vec2 v; in vec3 w; out vec4 o;
uniform int mode; uniform sampler2D signs; uniform vec3 col,near_,glare; uniform float T,lit,flood,turn,paper,seed,sign_,letter,hit,dust,far_,soft_,rush,up; uniform vec2 size;
float h(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
float fb(vec2 p){return n(p)*.5+n(p*2.1+7.)*.27+n(p*4.3+3.)*.15+n(p*9.1)*.08;}
const vec3 SUN=vec3(1.,.84,.62);
// sign or letter, printed: d is the distance to its edge, positive inside
vec4 print_(vec2 q,float turn_,float px){
 q=clamp(q,0.,1.); float a=texture(signs,vec2((sign_+q.x)/14.,q.y*.5)).r,b=texture(signs,vec2((letter+q.x)/14.,.5+q.y*.5)).r;
 float e=smoothstep(0.,1.,turn_),mid=sin(e*3.1416); vec2 x=q*size; float rag=fb(x*.075+seed*9.)-.5;
 float d=mix(a,b,e)-.5+rag*(.035+.24*mid); float grain=h(floor(x*1.6)+seed*31.),boil=h(floor(x*1.6)+seed*7.+floor(T*12.)*3.);
 float ink=smoothstep(-px,px,d); ink*=step(grain*.985,1.02-.13*smoothstep(.4,.75,fb(x*.05+seed))-.5*mid*boil*smoothstep(.2,0.,d));
 float spray=step(boil,.9*mid*exp(min(d,0.)*9.))+step(grain,.16*dust*exp(min(d,0.)*34.)); ink=max(ink,min(1.,spray)*step(d,0.)*.95);
 return vec4(ink,d,grain,rag); }
void main(){ vec3 c=vec3(0); float a=1.;
 if(mode==0){ // a wall with its doorway; the frame of the door is painted in the colour of the night
  float s=max(abs(w.x)-.25,w.y-1.),f=fwidth(s)*.75+1e-5; a=smoothstep(-f,f,s);
  float g=.86+.22*fb(w.xy*vec2(9.,7.)+seed*5.)+.05*(h(floor(w.xy*900.))-.5);
  float fr=1.-smoothstep(.042-f,.042+f,s); float bevel=.72+.4*smoothstep(0.,.014,s)-.38*smoothstep(.034,.042,s);
  float leak=exp(-max(s-.04,0.)*(9.-4.*flood));
  vec3 wall=near_*g*(lit*.75+flood*.55)*(.55+.45*smoothstep(1.7,.2,length(w.xy-vec2(0.,.5))));
  if(far_<.5) wall=vec3(.043,.039,.039)*(1.+.5*(g-.95))+SUN*vec3(1.,.8,.62)*leak*flood*.17*g;
  vec3 frame=col*bevel*g*(far_<.5?(.16*lit+.95*flood+.35*hit):(.55*lit+.6*flood));
  c=mix(wall+near_*leak*hit*.08,frame,fr);
 } else if(mode==1){ // the floor, with the light that lies through all the doors
  float board=.9+.1*step(.02,abs(fract(w.x*3.7+.13*floor(w.z*1.4))-.5))*fb(vec2(w.x*31.,w.z*2.)); float z=max(-w.z,0.);
  float half_=.25+(far_<.5?z*.19:0.); float edge=.012+.10*z*(far_<.5?1.:0.); float beam=1.-smoothstep(half_-edge,half_+edge,abs(w.x));
  float leaves=smoothstep(.30,.62,fb(vec2(w.x*5.+T*.07+sin(T*.6)*.10,w.z*3.2-T*.05)));
  c=near_*board*.24*(lit*.7+flood*.5)*(far_<.5?0.:1.)+vec3(.030,.027,.026)*board*(far_<.5?1.:0.);
  c+=mix(col,SUN,.72*flood)*beam*board*(lit*.20+flood*(.42+.62*leaves))*(far_<.5?exp(-z*soft_):1.);
 } else if(mode==2){ // a door: boards, its sign or letter, a brass knob
  vec2 q=v; float px=fwidth(q.y)*5.+.012; vec4 k=print_(q,turn,px); float bx=fract(q.x*4.)-.5; float gap=smoothstep(.485,.5,abs(bx))*step(.03,q.x)*step(q.x,.97);
  float grain=.86+.2*fb(vec2(q.x*46.+seed,q.y*3.1+seed))+.05*(k.z-.5);
  vec3 ground=mix(vec3(.062,.056,.055),col*.93,paper),ink=mix(col,vec3(.05,.045,.045),paper);
  c=mix(ground,ink,k.x)*grain*(1.-.55*gap); vec2 e=min(q,1.-q)*vec2(.5,1.); c*=.80+.2*smoothstep(0.,.012,min(e.x,e.y));
  float L=lit*(1.-soft_*.35)+flood*(.32+.55*soft_*smoothstep(1.,.0,far_>.5?1.-q.x:q.x)); c*=L; c+=ink*k.x*hit*.55+col*hit*.05;
  vec2 kn=(q-vec2(far_>.5?.095:.905,.545))*vec2(.5,1.); float r=length(kn)/.0195,aa=fwidth(r)+.001; float brass=(1.-smoothstep(1.-aa,1.+aa,r))*step(.5,dust);
  vec3 nrm=vec3(kn/.0195,sqrt(max(0.,1.-r*r))); float sp=pow(max(dot(normalize(nrm),normalize(vec3(-.4,-.55,.72))),0.),22.);
  c*=1.-.5*(1.-smoothstep(.0,1.,length(kn-vec2(.004,.010))/.030))*(1.-brass)*step(.5,dust); c=mix(c,(vec3(.62,.42,.17)*(.35+.65*nrm.z)+sp*vec3(1.,.9,.7))*(.25+L),brass);
 } else if(mode==3){ c=mix(vec3(.10,.085,.075),col*.7,paper)*(lit*.6+flood*1.0); }
 else if(mode==4){ // beyond the last door it is morning
  c=mix(vec3(1.,.80,.55),vec3(1.,.965,.88),smoothstep(0.,.9,w.y))*(lit*.5+flood*1.25); }
 else if(mode==5){ float r=length((v-.5)*2.); float g=pow(max(1.-r,0.),2.6); c=SUN*g*flood; a=0.; o=vec4(c,a); return; }
 else if(mode==6){ // a letter of the name on the wall
  float px=fwidth(v.y)*5.+.01; vec4 k=print_(vec2(.052+v.x*.896,.035+v.y*.93),1.,px); a=k.x*lit; c=(col*(.93+.14*fb(v*size*.05+seed)))*a; c+=col*(step(k.z,hit*.5*exp(min(k.y,0.)*12.))*step(k.y,0.)); o=vec4(c,a); return; }
 else if(mode==7){ a=lit; c=col*lit; o=vec4(c,a); return; }
 // on the way through: what flies past close by goes into one light, which only grows brighter; fourteen walls, light and dark, would flash (WCAG 2.3.1)
 if(rush>0.) c=mix(c,glare,rush*(1.-smoothstep(.75,2.1,1./gl_FragCoord.w)));
 c+=(h(gl_FragCoord.xy+floor(T*24.)*vec2(17.,59.))-.5)*.022; o=vec4(max(c,0.)*a*up,a); }`;

  // ----- the drawing: at a given second of its own clock, on a canvas of any size -----
  async function picture(canvas, { film = false, base = "/assets/last/", signs = "signs.webp" } = {}) {
    const sheet = new Image();
    sheet.src = base + signs;
    await sheet.decode();
    const gl = canvas.getContext("webgl2", { alpha: false, antialias: true, preserveDrawingBuffer: film, powerPreference: "low-power" });
    if (!gl) return null;
    const program = gl.createProgram();
    for (const [kind, text] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]]) {
      const shader = gl.createShader(kind);
      gl.shaderSource(shader, text);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(shader) || "shader");
      gl.attachShader(program, shader);
    }
    gl.linkProgram(program);
    gl.useProgram(program);
    const u = {};
    for (let i = 0; i < gl.getProgramParameter(program, gl.ACTIVE_UNIFORMS); i += 1) { const { name } = gl.getActiveUniform(program, i); u[name] = gl.getUniformLocation(program, name); }
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW);
    const p = gl.getAttribLocation(program, "p");
    gl.enableVertexAttribArray(p);
    gl.vertexAttribPointer(p, 2, gl.FLOAT, false, 0, 0);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, sheet);
    for (const [key, value] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, key, value);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    const f1 = (key, x) => gl.uniform1f(u[key], x);
    const quad = (mode, O, U, V) => { gl.uniform1i(u.mode, mode); gl.uniform3fv(u.O, O); gl.uniform3fv(u.U, U); gl.uniform3fv(u.V, V); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); };
    const DEEP = .74; // from one door to the next, a door is 1 high

    // where: the door's middle and its foot on the picture and its height, in parts of the picture; name: {x, y, w, h} of the address, in the same parts
    return function draw(t, { x = .5, foot = .94, tall = .8, reach = .62, name = null, dive = 0 } = {}) {
      const [W, H] = [canvas.width, canvas.height];
      gl.viewport(0, 0, W, H);
      gl.clearColor(.0, .0, .0, 1);
      gl.clear(gl.COLOR_BUFFER_BIT);
      const EYE = .5;
      const D = 1.12; // the eye before the first door
      const F = tall * D; // in picture heights
      const drift = .05 * (1 - out(part(t, 0, LIGHT + 1.5))) + .006 * Math.sin(t * .5);
      const z = -D - drift + dive * (D + 14 * DEEP + .25);
      gl.uniform4f(u.cam, .008 * Math.sin(t * .37), EYE + .004 * Math.sin(t * .53), z, 0);
      gl.uniform4f(u.view, x, foot - EYE * tall, F * H / W, F);
      gl.uniform1i(u.flat_, 0);
      f1("T", t);
      f1("up", soft(part(t, 0, FIRST * .85))); // out of the full black of the credits, wall and all
      f1("rush", soft(part(dive, 0, .06)));
      gl.uniform3fv(u.glare, dive < .5 ? [.42 + .9 * dive, .17 + .74 * dive, .07 + .5 * dive] : [.87 + .26 * (dive - .5), .54 + .76 * (dive - .5), .32 + 1.0 * (dive - .5)]);
      f1("dust", dive > .02 ? 0 : 1); // seen from a hand's breadth a speck is no speck any more
      const wave = k => out(part(t, LIGHT + (14 - k) * .018, LIGHT + (14 - k) * .018 + .5)); // the light comes from behind, door by door
      const dawn = soft(part(t, .15, FIRST - .1)); // out of the black: only the first door
      const opened = k => t - HITS[k - 1];
      const front = Math.max(1, HITS.filter(at => t >= at).length + 1); // the first one still shut
      if (front > 14) { f1("lit", 1); f1("flood", wave(15)); quad(4, [-3, -.2, 14 * DEEP + .3], [6, 0, 0], [0, 3, 0]); }
      for (let k = 14; k >= 1; k -= 1) {
        if (k > front) continue;
        const colour = COLOURS[k - 1];
        const at = opened(k);
        const [wide, light_] = [at > 0 ? 1 - Math.exp(-at * 7.5) * Math.cos(at * 9) : 0, wave(k)];
        const angle = clamp(wide, 0, 1.14) * 1.49; // not quite the right angle: its letter stays to be seen
        const side = k % 2 ? -1 : 1; // the hinge: left, right, left
        const near = (k - 1) * DEEP;
        const flash = at > -.02 ? Math.exp(-Math.max(0, at) * 9) : 0;
        gl.uniform3fv(u.col, colour);
        f1("seed", k); f1("paper", PAPER.has(k - 1) ? 1 : 0);
        const room = at > 0 ? .30 + .25 * out(part(at, 0, .5)) : 0;
        if (at > 0) { // the floor of the room behind this door
          gl.uniform3fv(u.near_, colour);
          f1("lit", room); f1("flood", light_); f1("far_", 1); f1("hit", 0);
          quad(1, [-2.2, 0, near], [4.4, 0, 0], [0, 0, DEEP]);
        }
        // the door itself, hung into the room
        const hinge = side * .25;
        const [ux, uz] = [-side * Math.cos(angle) * .5, Math.sin(angle) * .5];
        f1("turn", part(t, HITS[k - 1] - .07, HITS[k - 1] + .16));
        f1("sign_", k - 1); f1("letter", CHARS.indexOf(NAME[k - 1])); f1("hit", flash);
        f1("lit", k === 1 ? dawn * (at > 0 ? .75 : .62) : .55 * out(part(t, HITS[k - 2], HITS[k - 2] + .25)) + .12); f1("flood", light_); f1("soft_", clamp(wide)); f1("far_", side > 0 ? 1 : 0);
        gl.uniform2f(u.size, 170, 340);
        // its face reads from left to right, whichever side it hangs on; row 0 of the sheet is the top
        if (side < 0) quad(2, [hinge, 1, near], [ux, 0, uz], [0, -1, 0]);
        else quad(2, [hinge + ux, 1, near + uz], [-ux, 0, -uz], [0, -1, 0]);
        const thick = [Math.sin(angle) * .022 * side, Math.cos(angle) * .022]; // the edge of the open door
        if (angle > .3) quad(3, [hinge + ux, 0, near + uz], [thick[0], 0, -thick[1]], [0, 1, 0]);
        // the wall this door is in: our own black one, or the back wall of the room before
        const before = k === 1 ? null : opened(k - 1);
        gl.uniform3fv(u.near_, k === 1 ? [0, 0, 0] : COLOURS[k - 2].map(c => c * (PAPER.has(k - 2) ? .42 : .86)));
        f1("lit", k === 1 ? dawn : .30 + .25 * out(part(before, 0, .5))); f1("flood", k === 1 ? light_ : wave(k - 1)); f1("far_", k === 1 ? 0 : 1); f1("hit", flash);
        quad(0, [-9, k === 1 ? 0 : 0, near], [18, 0, 0], [0, k === 1 ? 9 : 4, 0]);
      }
      gl.uniform3fv(u.col, COLOURS[0]); f1("lit", opened(1) > 0 ? .5 : 0); f1("flood", wave(1)); f1("far_", 0); f1("soft_", reach); // our own floor
      quad(1, [-9, 0, 0], [18, 0, 0], [0, 0, -D - 1]);
      // the light in the air
      gl.uniform1i(u.flat_, 1);
      const glow = wave(15);
      if (glow && dive < .9) {
        const r = tall * (.34 + .02 * Math.sin(t * .9)) * (1 + dive);
        f1("flood", glow * (1 - dive) * (.55 + .06 * Math.sin(t * 1.7)));
        quad(5, [x - r * H / W, foot - EYE * tall - r, 0], [2 * r * H / W, 0, 0], [0, 2 * r, 0]);
      }
      if (name && dive < .02) letters(t, name, W, H);
      if (dive > .8) { gl.uniform3f(u.col, 1, .95, .86); f1("lit", soft(part(dive, .8, 1))); quad(7, [0, 0, 0], [1, 0, 0], [0, 1, 0]); }
    };

    // The name on the wall: there from the second second on, dark; each knock prints one letter in the colour of its night, and in the light they come to rest as two words.
    function letters(t, { x, y, w, h, plain }, W, H) {
      const text = plain ? "LATENT HEINZELS" : "LATENT-HEINZELS.COM";
      const gap = .075;
      const wide = c => (c === "-" ? .56 : c === "." ? .20 : c === " " ? .16 : WIDE[c]);
      const all = [...text].reduce((sum, c) => sum + wide(c) + gap, -gap);
      const unit = w / all;
      const rest = soft(part(t, LIGHT, LIGHT + .7));
      const there = .20 * soft(part(t, FIRST - BEAT * .5, FIRST + BEAT * .5));
      let at = x;
      let k = 0;
      const mix = (a, b, s) => a.map((v, i) => v + (b[i] - v) * s);
      const [one, two] = [[.985, .93, .87], [1, .74, .30]];
      for (const c of text) {
        const long = wide(c) * unit;
        if (c === " ") { at += long + gap * unit; continue; }
        const night = NAME[k] === c && k < 14 ? k : -1;
        const hit = night >= 0 ? t - HITS[night] : t - LIGHT;
        const on = hit >= 0 ? 1 : 0;
        const flash = on ? Math.exp(-hit * 8) : 0;
        const word = night >= 0 ? (night < 6 ? one : two) : one;
        gl.uniform3fv(u.col, on ? mix(night >= 0 ? COLOURS[night] : word, word, rest) : [.9, .82, .75]);
        f1("lit", on ? 1 : there); f1("hit", flash); f1("seed", 20 + at * 7);
        const grow = 1 + flash * .07;
        const [bx, by, bw, bh] = [at + long / 2, y + h / 2, long * grow, h * grow];
        if (c === "-") quad(7, [at, y + h * .425, 0], [long, 0, 0], [0, h * .15, 0]);
        else if (c === ".") quad(7, [at, y + h - long * W / H, 0], [long, 0, 0], [0, long * W / H, 0]);
        else {
          f1("letter", CHARS.indexOf(c)); f1("sign_", Math.max(night, 0)); gl.uniform2f(u.size, 150 * wide(c) + 40, 190);
          quad(6, [bx - bw / 2, by - bh / 2, 0], [bw, 0, 0], [0, bh, 0]);
        }
        if (night >= 0) k += 1;
        at += long + gap * unit;
      }
    }
  }
  window.nightLastPicture = { picture, WORDS, BEAT, HITS, LIGHT };

  // ----- on the page: the picture, the one thing to do, and what comes to whoever waits -----
  const still = matchMedia("(prefers-reduced-motion: reduce)");
  const tallish = matchMedia("(max-aspect-ratio: 1/1)");
  const V = "6e4aa88b"; // of the files in assets/last: night/build.py says so when they have changed
  const file = name => `/assets/last/${name}${V && `?v=${V}`}`;
  const RIDE = 1250; // milliseconds through all the doors
  let sound = null; // the knocks and the morning, fetched once
  let end = () => {}; // takes the present one away

  window.nightLast = box => {
    end();
    const { night } = window;
    const words = WORDS[document.documentElement.lang.slice(0, 2)] || WORDS.en;
    const gone = new AbortController();
    const { signal } = gone;
    const make = (tag, css, more = {}) => Object.assign(document.createElement(tag), { className: css, ...more });
    const nl = make("div", "nl");
    nl.lang = document.documentElement.lang;
    const canvas = make("canvas", "nl-pic");
    canvas.setAttribute("aria-hidden", "true");
    const beside = make("div", "nl-side");
    const blue = window.nightSide === "blue"; // he has taken it out of Guardrail's hand in this visit (choose.js); nobody else would know what is meant
    const say = make("p", "nl-say", { textContent: blue ? words.blue : words.say });
    const go = make("button", "nl-go", { type: "button" }); // no link: night.js takes every link for itself, and this one begins the music
    const name = make("b", "");
    // two lines, as on the cover
    const [head, ...tail] = words.go.split(" ");
    const lines = tail.length ? (words.go.length - head.length > head.length + 8 ? [`${head} ${tail[0]}`, tail.slice(1).join(" ")] : [head, tail.join(" ")]) : [words.go];
    lines.forEach((line, i) => name.append(i ? " " : "", make("span", "", { textContent: line })));
    go.style.setProperty("--n", Math.max(...lines.map(line => line.length)) * (tail.length ? 1 : 2.42));
    const more = make("small", "", { textContent: words.more });
    more.insertAdjacentHTML("beforeend", '<svg viewBox="0 0 28 16" aria-hidden="true"><path d="M2 8h23M19 2l6 6-6 6"/></svg>');
    go.append(name, more);
    const low = make("p", "nl-low");
    const again = make("button", "", { type: "button", textContent: words.again });
    const day = make("a", "", { href: document.querySelector(".wt-day")?.getAttribute("href") || night.address("dreaming-of-electric-snow"), textContent: words.day });
    low.append(again, day);
    // the band's own channels: whoever has seen it all is asked once, quietly (the owner, 24 December 2026)
    const us = make("p", "nl-low nl-follow", { textContent: `${words.follow} ` });
    us.append(...window.nightChannels(kind => night.count?.(`follow_${kind}`, 0))); // the four signs (watch.js)
    // and where it is written down: the sign-up page of Hard Felt's newsletter, at Substack
    const letter = make("p", "nl-low nl-write");
    const write = make("a", "nl-letter", { href: "https://hardfelt.substack.com/subscribe", target: "_blank", rel: "noopener", textContent: words.letter });
    letter.prepend(make("span", "nl-written", { textContent: words.written })); // where there is room
    write.insertAdjacentHTML("beforeend", '<span aria-hidden="true">\u00a0↗\ufe0e</span>');
    letter.append(write);
    beside.append(say, go, us, letter, low);
    nl.append(canvas, beside);
    if (blue) nl.append(make("img", "nl-hand", { src: "/assets/choose/hand-red.webp", alt: words.hand, draggable: false }));
    box.append(nl);
    const stage = box.closest(".stage");
    stage?.classList.add("nl-there"); // the movie's line and sign have nothing more to say

    const where = () => (tallish.matches ? { x: .5, foot: .575, tall: .46, reach: 3.4, name: { x: .06, y: .038, w: .88, h: .040, plain: true } }
      : innerHeight < 521 ? { x: .74, foot: .97, tall: .9 }
        : { x: .73, foot: .95, tall: .86, name: { x: .05, y: .1, w: .47, h: .085, plain: true } });
    let draw = null;
    let begin = still.matches ? -1e6 : 0; // when the picture's own clock stood at 0
    let dive = 0;
    let frame = 0;
    let last = 0;
    const size = () => {
      const { width, height } = nl.getBoundingClientRect();
      const more_ = Math.min(devicePixelRatio || 1, 2, Math.sqrt(3.2e6 / Math.max(1, width * height)));
      const [w, h] = [Math.round(width * more_), Math.round(height * more_)];
      if (w && h && (canvas.width !== w || canvas.height !== h)) { canvas.width = w; canvas.height = h; last = 0; }
    };
    const clock = () => (still.matches ? LIGHT + 3 : (performance.now() - begin) / 1000);
    function paint(now) {
      frame = requestAnimationFrame(paint);
      const t = clock();
      if (!draw || (!dive && t > LIGHT + 1.6 && now - last < 40)) return; // once all stands, half the pictures are enough
      if (still.matches && last) return;
      last = now;
      size();
      draw(t, { ...where(), dive: dive && clamp((now - dive) / RIDE) ** 1.6 });
    }
    const wait = (seconds, act) => { const id = setTimeout(act, Math.max(0, seconds * 1000)); signal.addEventListener("abort", () => clearTimeout(id)); };

    // ----- the knocks and the morning, where the movie's own sound has been let in (watch.js) -----
    const heard = [];
    function play(context, buffer, at, { from = 0, long = undefined, loud = 1 } = {}) {
      const source = context.createBufferSource();
      const gain = context.createGain();
      source.buffer = buffer;
      gain.gain.value = loud;
      source.connect(gain).connect(context.destination);
      const late = Math.max(0, -at);
      source.start(context.currentTime + Math.max(0, at), from + late, long);
      heard.push([source, gain, context]);
    }
    const hush = () => { for (const [source, gain, context] of heard.splice(0)) { try { gain.gain.setTargetAtTime(0, context.currentTime, .05); source.stop(context.currentTime + .3); } catch { /* it has ended by itself */ } } };
    const loud = () => (window.nightRollSound?.state === "running" ? window.nightRollSound : null);
    const fetched = loud() && !still.matches ? (sound ||= fetch(file("doors.m4a")).then(answer => answer.arrayBuffer()).then(data => loud().decodeAudioData(data)).catch(() => { sound = null; return null; })) : null;

    // ----- the way in: the first track from its first beat inside the press, the page at its night underneath, and through all the doors to it -----
    function into() {
      if (dive) return;
      night.count?.("nights_after_movie", 0);
      gone.abort(); // no snail, no second start
      hush();
      document.body.append(nl); // the box of the credits goes when the music starts
      nl.classList.add("nl-go-in");
      const land = night.nights();
      const done = () => { cancelAnimationFrame(frame); nl.remove(); stage?.classList.remove("nl-there"); };
      if (still.matches || !draw) { land(); done(); return; }
      dive = performance.now();
      setTimeout(() => { land(); requestAnimationFrame(() => requestAnimationFrame(() => { nl.classList.add("nl-out"); setTimeout(done, 650); })); }, RIDE + 20); // all is light: now the page may take its time
    }
    nl.addEventListener("click", event => {
      event.stopPropagation(); // not a tap on the credits
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button) return;
      const a = event.target.closest("a, button");
      if (a === day || a === write || a?.closest(".nl-follow")) return; // a page like any other
      if (a === again) { end(); night.film.seek(0); if (!night.playing()) night.play(); return; }
      if (a === go || performance.now() - born > 900) into(); // the door, too; a second tap on Skip is no answer
    });
    const born = performance.now();

    end = () => { gone.abort(); hush(); cancelAnimationFrame(frame); nl.remove(); stage?.classList.remove("nl-there"); end = () => {}; };
    for (const type of ["play", "seeking"]) night.film.audio.addEventListener(type, () => { if (!dive) end(); }, { signal });
    addEventListener("night:film", () => { if (!dive && !night.film.on()) end(); }, { signal });

    document.addEventListener("site:swap", () => { if (!dive) end(); }, { signal });

    // ----- and now -----
    const ready = picture(canvas, { base: "/assets/last/", signs: `signs.webp${V && `?v=${V}`}` }).catch(() => null);
    const dark = still.matches ? 0 : 4 * BEAT; // a bar of silence
    const from = performance.now() + dark * 1000;
    Promise.all([ready, fetched, new Promise(done => { setTimeout(done, dark * 1000); })]).then(([drawing, buffer]) => {
      if (signal.aborted) return;
      draw = drawing;
      if (!draw) nl.classList.add("nl-plain"); // no WebGL: the words and the button
      if (!still.matches) begin = Math.max(from, performance.now());
      frame = requestAnimationFrame(paint);
      if (buffer && loud()) play(loud(), buffer, (begin - performance.now()) / 1000);
      const there = (css, at) => wait(still.matches || !draw ? 0 : at, () => nl.classList.add(css));
      there("nl-line", FIRST + 2 * BEAT);
      there("nl-light", LIGHT); // and with the light the button
      wait(still.matches || !draw ? 0 : LIGHT, () => go.focus({ preventScroll: true }));
      // Nobody presses: after a while Async arrives, who was left behind in the credits. One knock too many, as at the end of the last song.
      wait((still.matches || !draw ? 0 : LIGHT) + 14, () => {
        const snail = make("img", "nl-snail", { src: file("snail.webp"), alt: words.snail, draggable: false });
        nl.append(snail);
        const arrive = () => {
          if (signal.aborted) return;
          if (buffer && loud()) play(loud(), buffer, 0, { from: HITS[0] - .01, long: .5, loud: .5 });
          say.classList.add("nl-turn");
          wait(.45, () => { say.textContent = words.late; say.classList.remove("nl-turn"); });
        };
        if (still.matches) { snail.classList.add("nl-here"); arrive(); return; }
        void snail.offsetWidth;
        snail.classList.add("nl-comes");
        wait(15, () => { snail.classList.add("nl-here"); arrive(); });
      });
    });
    return nl;
  };
})();
