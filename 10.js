/* Page 10, D-Edge. The room is made of lines of light; software sends the light along them. Two of the lines know each other: a warm one and a white one. The warm one lets go (known fault). Then they look
   for each other through all the others, line by line, trip, miss, and find each other in the middle stroke of the sign, and go down beside the text together, as far as the reader is.
   Everything here is computed: every frame a small table (one row per line of light: where, how wide, how bright, how warm) goes to the graphics card as a picture. */
(()=>{const wall=document.querySelector('#track-10 .wall');if(!wall||wall.lit)return;/* started twice: the first goes on. a copy of the wall does not have this mark */wall.lit=1;for(const c of wall.querySelectorAll('.move'))c.remove();
const Z={'p':{W:780,H:1040,pitch:12.6,size:700,sx:38,sy:8,edge:150,s:1,py:700,px:15,beats:[[118,1],[236,-.8],[392,1.25],[560,-1],[655,.8]],dark:[700,850]},
 'd':{W:1600,H:1120,pitch:15.6,size:890,sx:-8,sy:26,edge:200,s:1.24,py:893,px:846,beats:[[150,1],[306,-.8],[505,1.25],[716,-1],[842,.8]],dark:[2e3,3e3],side:[868,900]}};
const S=[[47,4,50,14],[7,14,93,14],[41,18,30,27,66,24],[66,20,26,49,68,46],[63,42,76,55],[11.5,33,11.5,53],[7,37,89,37,89,53],[27,54,20.5,63.4,13,72],[24,63.5,86,63.5],[6,79.5,94,79.5],[52,50,52,97]];
let seed=7;const rnd=()=>{seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296},R=(a,b)=>a+(b-a)*Math.random(),clamp=(x,a,b)=>x<a?a:x>b?b:x,sm=t=>(t=clamp(t,0,1),t*t*(3-2*t));
const wave=(n,c)=>{const a=Array.from({length:Math.ceil(n/c)+3},rnd);return i=>{const q=i/c,k=q|0;return a[k]+(a[k+1]-a[k])*(q-k)}};
function room(wide){seed=7;const z=Z[wide?'d':'p'],cx=z.sx+.52*z.size,a=Math.ceil(cx/z.pitch)+4,N=a+Math.ceil((z.W-cx)/z.pitch)+5,Q=Math.round(z.H/5),n=N*Q,o={z,cx,a,N,Q,d:new Float32Array(n),w:new Float32Array(n),m:new Float32Array(n),f:new Float32Array(n),A:new Float32Array(n),B:new Float32Array(n),px:new Uint8Array(n*4),run:[],lev:new Float32Array(N).fill(1)};
 const c=document.createElement('canvas');c.width=z.W/2;c.height=z.H/2;const g=c.getContext('2d');g.scale(.5,.5);g.translate(z.sx,z.sy);g.scale(z.size/100,z.size/100);g.lineWidth=6.9;g.lineCap=g.lineJoin='round';for(const q of S){g.beginPath();g.moveTo(q[0],q[1]);for(let i=2;i<q.length;i+=2)g.lineTo(q[i],q[i+1]);g.stroke()}
 const im=g.getImageData(0,0,c.width,c.height).data,at=(x,y)=>{x=x/2|0;y=y/2|0;return x<0||y<0||x>=c.width||y>=c.height?0:im[(y*c.width+x)*4+3]/255};
 const lag=z.beats.map(()=>[wave(N,7),wave(N,1.3),wave(N,9)]);
 for(let i=0;i<N;i++){const k=i-a,jit=(rnd()-.5)*z.pitch*.16,wi=.92+.16*rnd(),wob=wave(z.H,60*z.s),fr=wave(z.H,9*z.s);
  for(let r=0;r<Q;r++){const y=(r+.5)*z.H/Q,F=1+1.9*Math.max(0,(z.edge-y)/z.edge)**1.15,j=i*Q+r;let d=0;z.beats.forEach(([b,h],q)=>{const l=lag[q],t=(y-b-(l[0](i)-.5)*46*z.s-(l[1](i)-.5)*13*z.s)/z.s,A=(l[2](i)*1.5-.35)*h*z.pitch;d+=A*(1/(1+Math.exp(-t/2.6))*Math.exp(-Math.max(0,t)/34)-.38*Math.exp(-(((t-46)/16)**2))+.16*Math.exp(-(((t-84)/15)**2)))});
   d+=(wob(y)-.5)*1.5*z.s;if(k>-2&&k<4)d*=1-sm((y-z.py+70*z.s)/(60*z.s));d*=1-sm((y-z.dark[0])/150);d=jit*F+d*Math.sqrt(F);const X=cx+k*z.pitch*F+d;let m=0;for(let q=-3;q<4;q++)m+=at(X,y+q*2.2*z.s)/7;m=clamp(m*1.45-.30,0,1);
   o.d[j]=d;o.m[j]=m;o.w[j]=m>.02?1.6*z.s+(z.pitch*.77-1.6*z.s)*m*wi*(1+.12*(fr(y)-.5)):0;o.f[j]=1-sm((y-z.dark[0])/(z.dark[1]-z.dark[0])||0);if(z.side)o.f[j]*=1-sm((X-z.side[0])/(z.side[1]-z.side[0]))}
  /* a line that only brushes a stroke stays thin */for(let r=0,q=0;r<=Q;r++){if(r<Q&&o.m[i*Q+r]>.02)q++;else{if(q&&q*5<26*z.s)for(let k=r-q;k<r;k++)o.m[i*Q+k]=0;q=0}}
  let p=-300*rnd()*z.s;while(p<z.H){const L=(120+500*rnd())*z.s;o.run.push({i,p,L,h:.25+.75*rnd(),v:(38+70*rnd())*z.s});p+=L*(.8+.7*rnd())}}
 o.end=z.H*1.5;o.top=z.sy+.512*z.size;/* here the last stroke of the sign begins. only that one belongs to the two; above it their lines are lines like all others */return o}
const e10=place(10,{size:[[780,1040],[1600,1120]],max:[780,window.FULL||1400],pics:{P:['10-g.webp','10-g.webp']},
start(e){e.g=[...wall.querySelectorAll('.move')].pop().getContext('webgl');const o=e.o=room(e.wide);o.wide=e.wide;Object.assign(e,{warm:{i:0,y:o.z.py,len:o.z.py,on:1},cold:{i:1,y:o.z.py,len:o.z.py,on:1},u:[1,1],home:1,goal:1,from:0,tr:[],plot:story(e)});
 for(let r=0;r<o.Q;r++)if((r+.5)*o.z.H/o.Q<o.z.py&&(r+.5)*o.z.H/o.Q>=o.top){o.A[o.a*o.Q+r]=1;o.B[(o.a+1)*o.Q+r]=1}},
step(e){const o=e.o,z=o.z,d=e.dt;e.hands=[0,0];e.plot.next();
 for(const r of o.run){r.p+=r.v*d;if(r.p>z.H){r.p=-r.L-R(0,200)}}
 const k=Math.exp(-d*(e.goal?9:3.4)),s=e.warm,t=e.cold;for(let j=0;j<o.A.length;j++){o.A[j]*=k;o.B[j]*=k}
 const lay=(A,i,a,b)=>{const q=o.Q/z.H,i0=(i+o.a)*o.Q;if(i+o.a<0||i+o.a>=o.N)return;for(let r=Math.max(0,Math.ceil(a*q-.5));r<Math.min(o.Q,b*q);r++)A[i0+r]=1};
 if(s.on)lay(o.A,s.i,Math.max(s.y-s.len,e.home?o.top:0),Math.min(s.y,s.max||1e4));if(t.on)lay(o.B,t.i,Math.max(t.y-t.len,e.home?o.top:0),Math.min(t.y,t.max||1e4));
 for(let i=0;i<o.N;i++){const far=Math.abs(i-o.a-e.from),g=e.goal>o.lev[i]?clamp(e.since*46-far,0,1):1;o.lev[i]+=(e.goal-o.lev[i])*Math.min(1,d*g*(e.goal>o.lev[i]?7:1.5))}e.since+=d},
uniforms:e=>{const o=e.o,z=o.z,P=o.px,Q=o.Q,run=o.r||(o.r=new Float32Array(o.N*Q));run.fill(0);
 for(const r of o.run){const a=Math.max(0,Math.ceil(r.p*Q/z.H-.5)),b=Math.min(Q-1,(r.p+r.L)*Q/z.H-.5),i=r.i*Q;for(let y=a;y<=b;y++){const q=((y+.5)*z.H/Q-r.p)/r.L,v=q**2.4*r.h;if(v>run[i+y])run[i+y]=v}}
 e.tr=e.tr.filter(q=>e.t-q.t<2.4);
 for(let i=0,j=0;i<o.N;i++){const k=i-o.a,pair=k===0||k===1,l=o.lev[i];for(let y=0;y<Q;y++,j++){const Y=(y+.5)*z.H/Q,m=o.m[j],f=o.f[j],A=o.A[j],B=o.B[j],u=run[j],q=j*4;let d=o.d[j];for(const T of e.tr){const x=(Y-T.y-(e.t-T.t)*330*z.s+Math.abs(k-T.i)*17*z.s)/(26*z.s);if(x>-3&&x<3)d+=T.a*Math.exp(-x*x)*(1-sm((Y-z.py+90)/80))}
   const G=A>B?A:B,g=G>.5?1:G*1.6,thin=1.5*z.s*(1+.25*u),w=Math.max(m>.02?o.w[j]:thin,thin+(4.4*z.s-thin)*sm(G*1.6)),b=m>.02?(.20+.55*u)*(1-l)+.95*l:.10+.50*u;
   P[q]=clamp(d*4+128,0,255);P[q+1]=w*16;P[q+2]=pair&&Y>z.py?0:255*clamp(Math.max(.036+(b-.036)*f,G*(.35+.65*sm(G*2))),0,1);P[q+3]=255*(A>.02&&A>=B?sm(A*6):0)}}
 const g=e.g;g.activeTexture(g.TEXTURE0);g.texImage2D(g.TEXTURE_2D,0,g.RGBA,Q,o.N,0,g.RGBA,g.UNSIGNED_BYTE,P);
 return{dim:[z.W,z.H],L:[o.cx,z.pitch,z.edge,o.a],N:[o.N,e.s],q:[o.cx+z.pitch/2,z.py,z.px,z.py+(z.px<o.cx?58:44)],u:e.u.map(v=>v*o.end),h:[z.pitch/2,2.2*z.s]}},
frag:`uniform vec2 dim,N,u,h;uniform vec4 L,q;const vec3 C=vec3(.925,.96,1.),O=vec3(1.,.50,.10);
void main(){vec2 p=uv*dim;float v=max(0.,(L.z-p.y)/L.z),f=1.+1.9*pow(v,1.15),S=L.y*2.185*pow(v,.15)/L.z,i=floor((p.x-L.x)/(L.y*f)+.5);vec3 c=vec3(.0);
for(int k=-1;k<2;k++){float j=i+float(k);vec4 T=texture2D(P,vec2(uv.y,(j+L.w+.5)/N.x));float x=L.x+j*L.y*f+(T.r*255.-128.)*.25;float q=1./sqrt(1.+j*j*S*S),w=T.g*7.97;c=max(c,mix(C,O,T.a)*T.b*clamp((max(w*q,min(w,.8))-abs(p.x-x)*q)*N.y+.5,0.,1.));}
c*=mix(.3,1.,clamp((abs(p.y-L.z)-1.)*N.y,0.,1.));
/* the way of the two: down, across, down. s along it, e to its side */
if(p.y>q.y-.5){vec2 a=vec2(q.x,q.y),b=vec2(q.x,q.y+16.),d=q.zw,r=normalize(d-b);float l=length(d-b),s1=dot(p-b,r),e1=r.x*(p.y-b.y)-r.y*(p.x-b.x),s,e;
float D0=p.y<b.y?abs(p.x-b.x):length(p-b),D1=s1<0.?length(p-b):s1>l?length(p-d):abs(e1),D2=p.y>d.y?abs(p.x-d.x):length(p-d);
if(D0<=D1&&D0<=D2){s=p.y-a.y;e=(b.x-p.x>0.?1.:-1.)*D0;}else if(D1<D2){s=16.+s1;e=(e1>0.?1.:-1.)*D1;}else{s=16.+l+p.y-d.y;e=(d.x-p.x>0.?1.:-1.)*D2;}
vec2 g=clamp((mix(vec2(.8),vec2(h.y),step(s,u))-abs(e*vec2(1.,-1.)-h.x))*N.y+.5,0.,1.);vec2 on=mix(vec2(.10),vec2(1.),step(s,u));c=max(c,max(O*g.x*on.x,C*g.y*on.y));}
gl_FragColor=vec4(c+vec3(.010,.013,.016),1.);}`});
/* what happens. A generator: every yield is one picture */
function* story(e){const wait=function*(s){for(let t=0;t<s;t+=e.dt)yield},room=(g,i=0)=>{e.goal=g;e.from=i;e.since=0},o=()=>e.o,z=()=>e.o.z,S=()=>e.o.z.s;
 const walk=function*(s,i,y,pace){let trip=0;while(s.i!==i||Math.abs(s.y-y)>5){const n=Math.abs(i-s.i);if(n)s.i+=Math.sign(i-s.i);const T=y+(n>3?R(-46,46)*S():0),ty=n>1?s.y+(T-s.y)/(1+n*.35):y;for(let q=0,m=pace*R(.6,1.5);q<m;q+=e.dt){s.y+=(ty-s.y)*Math.min(1,e.dt*10);yield}
   if(n>3&&trip<2&&Math.random()<.07){trip++;for(let q=0;q<.32;q+=e.dt){s.y+=330*S()*e.dt;yield}yield*wait(.12)}}};
 const both=function*(...g){let n=1;while(n){n=0;for(const x of g)if(!x.next().done)n++;if(n)yield}};
 const w=e.warm,c=e.cold;let first=1;
 yield*wait(1.5);
 while(1){const H=z().py,side=first||Math.random()<.6?-1:1;
  /* the warm one lets go. the other one does not, not at once */
  const drain=function*(k,s,T){for(let v=e.u[k];v>0;){v-=e.dt*(k?.55:.8)*(first?1.25:1);e.u[k]=Math.max(0,v);if(s)s.on=1,s.i=k,s.y=H,s.len=H;yield}if(s){s.on=0}};
  c.on=w.on=1;c.i=1;w.i=0;c.y=w.y=H;c.len=w.len=H;room(0);
  yield*both((function*(){yield*drain(0);for(let y=H;y>o().top;y-=e.dt*640*S()){w.y=y;w.len=H;yield}w.on=0})(),(function*(){yield*wait(.7);yield*drain(1);const L=150*S();while(c.len>L){c.len-=e.dt*800*S();yield}c.len=L})());
  yield*wait(first?.2:R(.8,2));
  /* looking */e.home=0;
  const far=side<0?-Math.floor(o().cx/z().pitch)+2:Math.min(28,Math.floor((z().W-o().cx)/z().pitch)-2);w.i=far;w.y=R(.18,.4)*H;w.len=150*S();w.on=1;
  let miss=first?1:1+(Math.random()<.4);let a=-side;
  yield*both((function*(){yield*walk(w,a*8,H*R(.16,.3),first?.062:.075)})(),(function*(){yield*wait(first?.1:.5);yield*walk(c,a*(10+Math.random()*6|0),H*.45,.07);yield*walk(c,-a*7,H*R(.7,.85),.068)})());
  e.tr.push({t:e.t,y:H*.2,i:0,a:7*S()*(Math.random()<.5?-1:1)});yield*wait(first?.6:R(.8,2.2));
  while(--miss){a=-a;yield*both(walk(w,a*(4+Math.random()*7|0),H*R(.55,.85),.085),walk(c,-a*(5+Math.random()*9|0),H*R(.15,.35),.075));yield*wait(R(.7,2))}
  /* found */
  const y=H*.74;yield*both(walk(w,0,y,.1),(function*(){yield*wait(.35);yield*walk(c,1,y+90*S(),.11);for(let q=0;q<.5;q+=e.dt)yield;while(c.y>y){c.y-=e.dt*150*S();yield}c.y=y})());e.home=1;
  yield*wait(.45);room(1);e.tr.push({t:e.t,y:H*.3,i:0,a:-5*S()});
  for(let q=0;q<.9;q+=e.dt){const v=sm(q/.9);w.len=c.len=150*S()+v*H;w.y=c.y=y+(H-y)*Math.min(1,v*1.4);yield}w.y=c.y=w.len=c.len=H;
  e.u=[0,0];let v=0;while(e.u[0]<1||e.u[1]<1){v=Math.min(1.2,v+e.dt*1.1);e.u=[Math.min(1,e.u[0]+v*e.dt*.42),Math.min(1,e.u[1]+v*e.dt*(e.u[1]<e.u[0]-.05?.7:.36))];yield}
  first=0;yield*wait(R(11,19))}}
/* beside the text, on the phone: the two go down as far as the reader has come, and stop where he stops. the warm one is there first */
const T=wall.closest('#track-10');if(!e10||!T)return;for(const c of T.querySelectorAll('.along'))c.remove();const mq=matchMedia('(max-width:860px)'),c=document.createElement('canvas');c.className='along';c.setAttribute('aria-hidden','true');let on=0,raf=0,last=0,y=[0,0],v=[0,0],g;
const draw=now=>{raf=0;/* the wall was taken away: this one ends */if(!wall.isConnected||!c.isConnected){io.disconnect();c.remove();if(!T.querySelector('.along'))T.classList.remove('go');return}if(!on)return;raf=(window.signFrame||requestAnimationFrame)(draw);if(!mq.matches)return;const d=Math.min(.05,(now-last)/1e3||0);last=now;const D=Math.min(2,devicePixelRatio||1),W=innerWidth,H=c.clientHeight||innerHeight,k=W/780,r=T.getBoundingClientRect(),top=1040*k,o=e10.o;
 if(c.width!==Math.ceil(30*k*D)||c.height!==Math.round(H*D)){c.width=Math.ceil(30*k*D);c.height=Math.round(H*D);g=c.getContext('2d')}
 const gone=-r.top>top,want=Math.max(top,H*.80-r.top);g.setTransform(D,0,0,D,0,0);g.clearRect(0,0,W,H);
 for(const i of[0,1]){const u=gone||!o?1:e10.u[i],a=u<1?Math.min(want,(o.z.py+u*o.end-350)*k):want,q=i?3.1:5.2;if(u<1&&y[i]>a){y[i]=Math.max(top,a,y[i]-1500*d);v[i]=0}else{v[i]+=((a-y[i])*q*q-2*q*v[i])*d;y[i]=Math.max(top,y[i]+v[i]*d)}
  const x=(i?21.3:8.7)*k,w=4.4*k,t=Math.max(-2,top+r.top),h=y[i]+r.top;g.fillStyle=i?'#ecf5ff':'#ff801a';g.globalAlpha=.13;g.fillRect(x-.4,t,.8,H-t);g.globalAlpha=1;if(h>t)g.fillRect(x-w/2,t,w,h-t)}};
T.prepend(c);T.classList.add('go');const io=new IntersectionObserver(q=>{on=q[q.length-1].isIntersecting;if(on&&!raf){last=performance.now();y=[Math.max(y[0],0),Math.max(y[1],0)];raf=(window.signFrame||requestAnimationFrame)(draw)}});io.observe(T)
})();
