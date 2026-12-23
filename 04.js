/* Page 04, The Shelter. Somebody stands on the other side of the door and listens to you. The sign is under the paint; only their lamp, very flat, finds it.
   Make a noise (scroll, move a finger) and they put a hand over the lamp: a green door, nothing on it. Keep still, and the light comes back, ear by ear. And then there is one more of them. */
(document.querySelector('.st-scene #track-4')?()=>null:place)(4,{size:[[780,1000],[1600,1120]],max:[780,1200],pics:{R:['04-r-p.webp','04-r-d.webp'],N:['04-n-p.webp','04-n-d.webp']},
start(e){const d=e.wide,s=d?.9314:1.0229,ft=(c,w)=>({c,w,k:1,b:0,q:[]});
 Object.assign(e,{S:s,X:d?880:780,cx:d?440:390,gap:d?700:752,ft:(d?[[156.5,11.7],[214.3,16.2],[443.7,11],[479.1,15.1],[703.6,12.5],[753.9,17.3]]:[[136,12.9],[199.4,17.8],[397.9,12],[436.7,16.6],[631.5,13.7],[686.7,19]]).map(a=>ft(a[0],a[1])),
 home:d?[312,346]:[280,319],P:1,F:9999,U:1,mode:'on',since:e.t,noise:0,sy:scrollY,lx:e.x,ly:e.y,loud:-9,hold:0,shift:e.t+1.9,walk:e.t+2.8,scare:e.t+9.6,first:e.t+3});
 e.ft.push(Object.assign(ft(e.X+90,12.2*s),{k:0}),Object.assign(ft(e.X+130,15.6*s),{k:0}));e.at=e.ft.map(f=>f.c)},
step(e){const t=e.t,s=e.S,R=(a,b)=>a+(b-a)*Math.random(),sm=q=>(q=Math.max(0,Math.min(1,q)),q*q*(3-2*q));
 const go=(f,to,d,w)=>{const l=f.q[f.q.length-1];f.q.push({at:Math.max(t+w,l?l.at+l.d:0),d,to})};
 // how loud the reader is: way made in the last second
 let m=Math.abs(scrollY-e.sy);e.sy=scrollY;if(e.x!==null){if(e.lx!==null)m+=Math.hypot(e.x-e.lx,e.y-e.ly)*.5;e.lx=e.x;e.ly=e.y}
 e.noise=e.noise*Math.exp(-e.dt*1.6)+m;const loud=e.noise>70&&t>e.first;if(loud)e.loud=t;
 if(e.mode!=='out'&&(loud||(e.mode==='on'&&t>e.scare))){e.mode='out';e.since=t;e.hold=t+(loud?0:R(3.4,4.6));
  e.ft.forEach(f=>f.q=[]);for(const i of[6,7])go(e.ft[i],{k:0,b:34*s},.5,.12*(i-6)+.05); // the fourth is gone at once
  const n=2*Math.floor(R(0,3));go(e.ft[n],{k:.5,b:24*s,c:e.at[n]-9*s},.42,.18);go(e.ft[n+1],{k:.5,b:24*s,c:e.at[n+1]+5*s},.42,.42);e.shift=t+R(1.1,1.7)}
 if(e.mode==='out'){e.P=Math.max(0,e.P-e.dt/.38);if(t-Math.max(e.loud,e.since)>3&&t>e.hold){e.mode='creep';e.since=t;e.F=-200;e.U=.5;e.P=1;for(let i=0;i<6;i++)if(e.ft[i].b>1||Math.abs(e.ft[i].c-e.at[i])>1)go(e.ft[i],{k:1,b:0,c:e.at[i]},.7,.2+.45*(i%2))}}
 if(e.mode==='creep'){const q=t-e.since;e.F=-140*s+(e.X+400*s)*(.5*q/3.4+.5*sm(q/3.4));e.U=.5+.5*sm((q-3.1)/2.6);if(q>5.9){e.mode='on';e.F=9999;e.U=1;e.walk=t+R(1.6,3);e.shift=t+R(3,6);e.scare=t+R(24,44)}}
 if(e.mode==='on'&&t>e.walk){e.walk=1e9;let a=e.ft[6],b=e.ft[7],x=e.X+70*s,w=.25;a.q=[];b.q=[];Object.assign(a,{c:x,k:0,b:16*s});Object.assign(b,{c:x+40*s,k:0,b:16*s}); // comes along behind the others
  const n=5,D=(x-e.home[0])/n;for(let i=1;i<=n;i++){const last=i===n;go(i%2?a:b,{c:(i%2?e.home[0]:e.home[1])+D*(n-i),k:.85,b:11*s},.5,w);w+=.52;if(last){go(b,{c:e.home[1],k:.85,b:11*s},.5,w);w+=1.1}}
  go(a,{c:e.home[0],k:1,b:0},.75,w);go(b,{c:e.home[1],k:1,b:0},.75,w+.6)} // and steps up to the door
 if(t>e.shift){e.shift=t+(e.mode==='out'?R(.9,1.9):R(4.5,11));const i=Math.floor(R(0,6)),f=e.ft[i];if(!f.q.length&&f.b<1)go(f,{c:e.at[i]+R(-1,1)*(e.mode==='out'?17:9)*s},R(.35,.6),0)}
 for(const f of e.ft){const a=f.q[0];f.l=1;if(!a||t<a.at)continue;if(!a.o)a.o={c:f.c,k:f.k,b:f.b};const q=Math.min(1,(t-a.at)/a.d),r=sm(q);for(const k in a.to)f[k]=a.o[k]+(a.to[k]-a.o[k])*r;if(Math.abs((a.to.c===undefined?f.c:a.to.c)-a.o.c)>3)f.l=1-.7*Math.sin(Math.PI*q);if(q>=1)f.q.shift()}},
uniforms(e){const v=(k,a)=>e.ft.slice(a,a+4).map(f=>k==='k'?f.k*f.l:f[k]),p=e.P*(1+.03*Math.sin(e.t*1.31)*Math.sin(e.t*.43));return{dim:e.wide?[1600,1120]:[780,1000],G:[e.gap,e.S,e.cx,e.X],L:[e.F,p,210+e.U*720],cA:v('c',0),cB:v('c',4),wA:v('w',0),wB:v('w',4),kA:v('k',0),kB:v('k',4),bA:v('b',0),bB:v('b',4)}},
frag:`uniform vec4 G,cA,cB,wA,wB,kA,kB,bA,bB;uniform vec3 L;uniform vec2 dim;
vec3 lin(vec3 c){c=min(c,vec3(.996));return -log(1.-c*c)/2.3;}
vec4 q4(vec4 q){q=clamp(q,0.,1.);return q*q*(3.-2.*q);}
float sh(float u,float B){vec4 q=(1.-(1.-q4((abs(u-cA)-wA)/(2.*(B+bA))+.5))*kA)*(1.-(1.-q4((abs(u-cB)-wB)/(2.*(B+bB))+.5))*kB);return q.x*q.y*q.z*q.w;}
void main(){vec2 p=uv*dim;float s=G.y,d=(p.y-G.x)/s,u,g;vec3 r=lin(texture2D(R,uv).rgb),o=lin(texture2D(N,uv).rgb);
if(d>=0.){u=(p.x-G.z)/(1.+d/330.)+G.z;g=.13+.87*L.y*smoothstep(0.,1.,(L.x-u)/((50.+d)*s)+.5);r+=clamp(1.-abs(d-3.4)/2.6,0.,1.)*clamp((G.w-p.x)*.5,0.,1.)*vec3(9.,5.6,2.6);r*=sh(u,(2.+.11*d)*s);}
else{d=-d;g=L.y*smoothstep(0.,1.,(L.x-p.x-d*.35*s)/((150.+d*.5)*s)+.5)*smoothstep(0.,1.,(L.z-d)/170.);r*=sh(p.x+d*.35*s,(26.+.55*d)*s);}
g=max(g,0.);o+=r*vec3(g,pow(g,1.35),pow(g,1.9));gl_FragColor=vec4(sqrt(1.-exp(-2.3*o))+(fract(sin(dot(floor(p),vec2(12.99,78.23)))*43758.5)-.5)*.022,1.);}`});

/* The opening of the track, full window (the owner, 23 December 2026: hypnotic). 聶 is three ears: a whisper goes out from them as rings, one on every beat;
   after four bars it turns round, and the ears draw everything in. The rings are the contour lines of the sign itself (04-w.png: the distance to its strokes, 16 bit in red and green). whisper rings */
{const stage=document.querySelector('.st-scene #track-4 .wall');if(stage){stage.classList.add('rings');
const k=Math.min(1.5,devicePixelRatio||1),W=Math.round(Math.min(1600,innerWidth*k)),H=Math.round(W*innerHeight/innerWidth),wide=innerWidth>innerHeight;
const beats=t=>{const n=window.night,a=n&&n.data&&n.data().tracks[3];if(!a||!n.playing())return t*2.15;return Math.max(0,(n.place()-a.at)*2.15)};
place('.st-scene #track-4 .wall',{size:[[W,H],[W,H]],max:[W,W],pics:{D:['04-w.png','04-w.png']},
start(e){e.b=beats(0)},
step(e){const b=beats(e.t);e.b=Math.abs(b-e.b)>1?b:e.b+(b-e.b)*.35},
uniforms(e){const b=e.b,i=Math.floor(b),f=b-i,q=1-Math.pow(1-Math.min(1,f*1.7),3),go=x=>x<16?x:x<18?16:32-(x-2)*1; // out for four bars, a held breath, then in
 const at=i+q;return{A:[W/H,wide?1:0],B:[at<16?at:16-(at-16)*1.5,Math.exp(-f*3.2),Math.min(1,b/3),b>16?Math.min(1,(b-16)/6):0]}},
frag:`uniform vec2 A;uniform vec4 B;
float tx(vec2 c){vec4 q=texture2D(D,(c+.5)/384.);return (q.r*255.*256.+q.g*255.)/65535.*3.7-.3;}
float ds(vec2 p){vec2 c=clamp(p,-2.5,2.5),g=(c/2.6*.5+.5)*384.-.5,i=floor(g),f=g-i;return mix(mix(tx(i),tx(i+vec2(1,0)),f.x),mix(tx(i+vec2(0,1)),tx(i+1.),f.x),f.y)+length(p-c)*.97;}
void main(){vec2 q=vec2((uv.x-.5)*A.x,uv.y-.5);vec2 c=A.y>.5?vec2(-.235*A.x,-.02):vec2(0.,-.17);float z=A.y>.5?.27:.3*A.x;z*=1.+.035*B.y+.25*B.w;
vec2 p=(q-c)/z;float r=length(p),a=r*.16*sin(t*.23)+.5*B.w*r*.22;p=mat2(cos(a),-sin(a),sin(a),cos(a))*p;       // far out the message is no longer quite the same
p+=.035*r*vec2(sin(p.y*2.3+t*.7),cos(p.x*2.1-t*.6));float d=ds(p),sp=.17;
float h=d/sp-B.x,k=floor(h+.5),l=abs(h-k),far=clamp(d/3.4,0.,1.),w=mix(.2,.1,far)*(1.+.7*B.y*exp(-d*1.1)),px=1.6/(sp*z*res.y);
float line=smoothstep(w+px,w-px,l)*step(.02,d);float glow=exp(-l*7.)*.22*step(0.,d);
float reach=smoothstep(B.z*3.6+.25,B.z*3.6-.25,d);vec3 green=vec3(.62,.72,.2),red=vec3(1.,.34,.1),col=mix(red,green,smoothstep(.15,1.7,d+.35*sin(k*1.7)));
vec3 o=vec3(.075,.028,.02)+col*(line+glow)*reach*mix(1.,.33,far);
float in_=smoothstep(.012,-.012,d);o=mix(o,mix(vec3(.95,.93,.82),vec3(1.,.62,.3),.35*B.y+.5*B.w)*(.78+.3*B.y),in_);
float quiet=A.y>.5?smoothstep(.46,.6,uv.x)*smoothstep(.36,.54,uv.y):smoothstep(.56,.68,uv.y);o=mix(o,vec3(.075,.028,.02),quiet*.8);
o+=(fract(sin(dot(floor(uv*res),vec2(12.99,78.23)))*43758.5)-.5)*.02;gl_FragColor=vec4(o,1.);}`});}}
