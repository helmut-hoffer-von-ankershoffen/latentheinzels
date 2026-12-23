/* place.js: what every moving place needs. The painted picture is the first picture; a canvas grows over it, moves only while it is seen, and never with reduced motion.
   place(6,{pics:{a:['06-1-p.webp','06-1-d.webp'],...}, size:[[780,980],[1600,1120]], max:[780,1200], frag:'...', uniforms:e=>({name:number|[..]}), step:e=>{}})   WebGL: one full picture, textures are called like the pics
   place(9,{pics:{...}, size:..., max:..., draw:(g,e)=>{}, step:e=>{}})                                                                                   2D canvas
   e: t seconds since it is seen, dt, w,h canvas px, wide (desktop picture), s canvas px per picture px, x,y pointer or finger in picture px (or null), still seconds without scroll, touch or pointer, scroll 0..1 how far the wall has left, img the pics, beat null or {n,phase,on} */
(()=>{
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches,mq=matchMedia('(min-width:861px) and (min-height:521px),(min-width:961px)');
let moved=performance.now(),px=null,py=null;const mv=e=>{moved=performance.now();if(e.clientX!==undefined){px=e.clientX;py=e.clientY}};for(const n of['scroll','pointermove','pointerdown','touchmove','keydown'])addEventListener(n,mv,{passive:true});
const VS='attribute vec2 p;varying vec2 uv;void main(){uv=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}';
// for listeners a place hangs up itself: addEventListener(...,{signal:placeSignal(12)}); a new start takes the old ones down
window.placeSignal=n=>{const a=window.__signals=window.__signals||{};if(a[n])a[n].abort();return(a[n]=new AbortController()).signal};
window.place=(n,o)=>{const wall=document.querySelector(typeof n==='string'?n:'#track-'+n+' .wall');const old=window.__places=window.__places||{};if(old[n])old[n]();delete old[n];if(!wall||calm)return null;
 const art=wall.dataset.art||'art/';let cv,g,prog,loc={},tex={},live=false,raf=0,last=0,ready=false,gen=0;const e={t:0,dt:0,img:{},beat:null,x:null,y:null,still:0,scroll:0};
 const load=()=>{const my=++gen;ready=false;e.wide=mq.matches;const i=e.wide?1:0,S=o.size[i],w=e.wide?Math.min(o.max[1],S[0]):Math.min(o.max[0],S[0],Math.round((wall.clientWidth||390)*Math.min(2,devicePixelRatio||1)));
  e.w=w;e.h=Math.round(S[1]*w/S[0]);e.s=w/S[0];const P=Object.entries(o.pics||{});Promise.all(P.map(([k,f])=>new Promise((ok,no)=>{const m=new Image();m.onload=()=>{e.img[k]=m;ok()};m.onerror=no;m.src=art+f[i]}))).then(()=>{if(my===gen){build();ready=true}}).catch(x=>console.error('place',n,x))};
 const build=()=>{if(cv)cv.remove();cv=document.createElement('canvas');cv.className='move';cv.setAttribute('aria-hidden','true');cv.width=e.w;cv.height=e.h;
  if(o.frag){g=cv.getContext('webgl',{alpha:!!o.alpha,antialias:false,powerPreference:'low-power'});if(!g)return;const sh=(t,s)=>{const x=g.createShader(t);g.shaderSource(x,s);g.compileShader(x);if(!g.getShaderParameter(x,g.COMPILE_STATUS))console.error(n,g.getShaderInfoLog(x));return x};
   prog=g.createProgram();g.attachShader(prog,sh(g.VERTEX_SHADER,VS));g.attachShader(prog,sh(g.FRAGMENT_SHADER,'precision highp float;varying vec2 uv;uniform vec2 res;uniform float t;'+Object.keys(o.pics||{}).map(k=>'uniform sampler2D '+k+';').join('')+o.frag));g.linkProgram(prog);g.useProgram(prog);
   const b=g.createBuffer();g.bindBuffer(g.ARRAY_BUFFER,b);g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),g.STATIC_DRAW);const a=g.getAttribLocation(prog,'p');g.enableVertexAttribArray(a);g.vertexAttribPointer(a,2,g.FLOAT,false,0,0);loc={};
   Object.keys(o.pics||{}).forEach((k,i)=>{g.activeTexture(g.TEXTURE0+i);const T=g.createTexture();g.bindTexture(g.TEXTURE_2D,T);g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!!o.alpha);g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,e.img[k]);for(const[q,v]of[[g.TEXTURE_MIN_FILTER,g.LINEAR],[g.TEXTURE_MAG_FILTER,g.LINEAR],[g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE],[g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE]])g.texParameteri(g.TEXTURE_2D,q,v);g.uniform1i(g.getUniformLocation(prog,k),i)});g.viewport(0,0,e.w,e.h)}
  else{g=cv.getContext('2d')}
  wall.append(cv);if(o.start)o.start(e);if(o.step)o.step(e);paint();(window.signFrame||requestAnimationFrame)(()=>(window.signFrame||requestAnimationFrame)(()=>cv&&cv.classList.add('on')))};
 const drop=()=>{if(cv){if(o.frag&&g){const x=g.getExtension('WEBGL_lose_context');x&&x.loseContext()}cv.remove();cv=g=null}ready=false;gen++};
 const u=(k,v)=>{const l=k in loc?loc[k]:(loc[k]=g.getUniformLocation(prog,k));if(l)Array.isArray(v)?g['uniform'+v.length+'f'](l,...v):g.uniform1f(l,v)};
 const paint=()=>{if(!g)return;if(o.frag){u('res',[e.w,e.h]);u('t',e.t);const q=o.uniforms?o.uniforms(e):{};for(const k in q)u(k,q[k]);g.drawArrays(g.TRIANGLES,0,3)}else o.draw(g,e)};
 const frame=now=>{raf=0;if(!live)return;e.dt=Math.min(.05,(now-last)/1e3||0);last=now;if(ready){e.t+=e.dt;e.still=(now-moved)/1e3;const r=wall.getBoundingClientRect();e.scroll=Math.max(0,Math.min(1,-r.top/(r.height||1)));e.x=px===null?null:(px-r.left)*e.w/r.width/e.s;e.y=py===null?null:(py-r.top)*e.w/r.width/e.s;if(o.step)o.step(e);paint()}raf=(window.signFrame||requestAnimationFrame)(frame)};
 let seen=false;const run=()=>{const v=seen&&!document.hidden;if(v===live)return;live=v;if(v){last=performance.now();if(!cv)load();raf=raf||(window.signFrame||requestAnimationFrame)(frame)}};
 // a place may be started again (long pages take far ones away): the new one ends the old one, so nothing piles up
 const ac=new AbortController(),sig={signal:ac.signal},io=new IntersectionObserver(q=>{seen=q[q.length-1].isIntersecting;run();if(!seen&&o.frag)drop()},{rootMargin:'0px 0px -8% 0px'});io.observe(wall);addEventListener('visibilitychange',run,sig);mq.addEventListener('change',()=>{drop();if(live)load()},sig);
 old[n]=()=>{io.disconnect();ac.abort();seen=false;run();cancelAnimationFrame(raf);drop()};
 return e}
})();
