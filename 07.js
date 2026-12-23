/* Page 07, And Club. The count that never arrives. A tube lamp swings by, close to the brick, somewhere outside the picture: three, two, one, weaker each time. The blue holds its breath, swells, trembles, and the light is gone, just before. Then it comes again.
   And the blue runs: a drop forms at its foot, hangs, slips, brick by brick, down the margin beside the counting words, as far as the reader has come and never further. After "And" it hangs in the dark and does not fall.
   With reduced motion the painted picture stands and the blue has run already. May be started again and again: whatever is no longer in the page stops by itself. */
(()=>{
const sec=document.querySelector('#track-7'),nt=sec&&sec.querySelector('.nt'),wall=sec&&sec.querySelector('.wall');if(!nt||!wall)return;
const R=(a,b)=>a+(b-a)*Math.random(),sm=x=>(x=Math.max(0,Math.min(1,x)),x*x*(3-2*x)),was=sec.run07||(sec.run07={y:0,vol:.35,marks:[]});
// 1. the lamp
if(!wall.lamp07&&window.place){wall.lamp07=1;place(7,{size:[[780,1000],[1600,1120]],max:[780,1200],pics:{P:['07-p.webp','07-d.webp'],L:['07-l-p.webp','07-l-d.webp'],Q:['07-r-p.webp','07-r-d.webp'],B:['07-b-p.webp','07-b-d.webp'],G:['07-g.webp','07-g.webp']},
start(e){Object.assign(e,{n:0,hes:4+Math.floor(R(0,2)),S:0,X:0,pw:0,tr:0,s0:1,t0:e.t,K:e.wide?[662,850,1062,1256,1345,1362]:[-230,86,290,480,574,592],z:e.wide?146:132});
 // one round: where the lamp is, how strong, how long to the next; it is slow at every stroke, now and then it stops before "one" and draws back. Never twice the same
 e.round=()=>{const K=e.K,h=--e.hes<=0,f=R(.9,1.12),first=!e.n;if(h)e.hes=4+Math.floor(R(0,3));
  const k=[first?K[0]*.6+K[1]*.4:K[0],K[1],K[2],...(h?[K[3]-58,K[3]-86]:[]),K[3],K[4],K[5]],p=[0,1,.74,...(h?[.56,.40]:[]),.54,.46,0],d=[first?1.7:1.25,1.7,...(h?[1.5,1,.95]:[1.75]),1.05,.5].map(x=>x*f),out=d.reduce((x,y)=>x+y);
  e.r={t:e.t,k,p,d,out,one:out-1.55*f,all:out+R(.6,1),b:R(1.25,1.6),tilt:R(.03,.15)*(Math.random()<.5?-1:1),z:R(.9,1.18),y:(e.wide?440:510)+R(-70,70),done:0}};e.round()},
step(e){const r=e.r,T=e.t-r.t,o=T-r.out;let q=T,i=0;e.s0=1-sm((e.t-e.t0)/1.7);
 while(i<r.d.length-1&&q>r.d[i])q-=r.d[i++];const u=Math.min(1,q/r.d[i]),f=u-.62*Math.sin(6.2832*u)/6.2832;
 e.X=r.k[i]+(r.k[i+1]-r.k[i])*f;e.pw=(r.p[i]+(r.p[i+1]-r.p[i])*sm(u))*r.b*(1+.05*Math.sin(e.t*2.3)*Math.sin(e.t*.71));
 if(T>r.one&&o<0)e.S+=(.15+.85*sm((T-r.one)/(r.out-r.one))-e.S)*Math.min(1,e.dt*7);else e.S*=Math.exp(-e.dt*1.5); // the blue holds its breath, and lets go
 e.tr=sm(1+(o+.15)/.75)*(o>0?1-sm(o/.35):1);if(o>.2&&!r.done){r.done=1;sec.breath07&&sec.breath07()}if(T>r.all){e.n++;e.round()}},
uniforms:e=>({dim:e.wide?[1600,1120]:[780,1000],A:[e.X,e.r.tilt,e.z*e.r.z,e.pw],V:[e.r.y,e.wide?210:260],F:e.wide?[640,380,980,325]:[700,230,-9,1],s0:e.s0,sw:[e.S,e.tr*Math.sin(e.t*39)],gs:e.wide?[800,1026]:[780,1000]}),
frag:`uniform vec2 dim,V,gs;uniform vec4 A,F;uniform vec2 sw;uniform float s0;
vec3 lin(vec3 c){c*=c*(.77+.23*c);return -log(1.-min(c,vec3(.995)))/2.6;}
void main(){vec2 p=uv*dim;vec3 o=texture2D(P,uv).rgb,l=lin(texture2D(L,uv).rgb),r=lin(texture2D(Q,uv).rgb);
float dx=p.x-A.x-(p.y-V.x)*A.y,v=max(0.,abs(p.y-V.x)-V.y),z2=A.z*A.z,E=A.w*z2/(dx*dx+z2+v*v*.6),w=smoothstep(-1.,1.,dx/(1.3*A.z)),b=(texture2D(B,uv).r-.5)*64.;
vec3 c=(l+r)*.026+E*mix(r,l,w);c=pow(1.-exp(-2.6*c),vec3(.45455));
float k=pow(clamp((p.y-F.x)/F.y,0.,1.),1.2);if(F.z>0.)k=max(clamp((p.y-F.x)/F.y,0.,1.),smoothstep(0.,1.,(F.z-p.x)/F.w)*(1.-smoothstep(.05,.3,l.g+r.g)));c=mix(mix(c,texture2D(G,fract(p/gs)).rgb,k),o,s0);
float y=smoothstep(.45,1.,p.y/F.x),m=clamp(b+sw.x*(4.+12.*y)+sw.y*(.6+1.4*y)*sin(p.y*.045+p.x*.02)+.5,0.,1.);
c=mix(c,mix(vec3(.157,.220,.933),o,smoothstep(0.,4.,b)*(1.-.8*sw.x)),m);gl_FragColor=vec4(c+(fract(sin(dot(floor(p),vec2(12.99,78.23)))*43758.5)-.5)*.012,1.);}`})}
// 2. the run: one narrow canvas from the foot of the stroke, only what moves is drawn again
for(const c of sec.querySelectorAll('.run'))c.remove();
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches,wide=matchMedia('(min-width:861px) and (min-height:521px),(min-width:961px)'),cv=document.createElement('canvas');cv.className='run';cv.setAttribute('aria-hidden','true');sec.append(cv);const g=cv.getContext('2d');
let W,H,D,U,C,X,end,y=was.y,vol=was.vol,sp=0,marks=was.marks,mode=y>1?'hang':'wait',t=0,at=y>1?.6:1.2,from=0,to=0,dur=1,sag=0,live=false,raf=0,last=0,beads=[];
const size=()=>{const q=cv.getBoundingClientRect(),s=sec.getBoundingClientRect(),n=nt.getBoundingClientRect(),top=q.top-s.top,pb=parseFloat(getComputedStyle(nt).paddingBottom);
 D=Math.min(2,devicePixelRatio||1);W=q.width;const pic=wide.matches?W/56:W/40;U=wide.matches?1.7*pic:2*pic;C=(wide.matches?64.1:62.5)*pic;end=n.bottom-s.top-top-pb*.40;H=Math.ceil(end+40*U);cv.style.height=H+'px';cv.width=Math.round(W*D);cv.height=Math.round(H*D);X=W/2;g.setTransform(D,0,0,D,0,0);g.fillStyle='#2838ee';y=Math.min(y,end);if(calm){y=end;vol=1;if(!marks.length)for(let k=C*2;k<end;k+=C*Math.floor(R(2,9)))marks.push([k,R(.5,1.3)])}draw(0,H)};
const radius=()=>U*(3.9+3.5*vol),wob=k=>U*(.55*Math.sin(k/(61*U)+1)-.55*Math.sin(1)+.3*Math.sin(k/(23*U)));
// half the width of what the drop has left behind: wide at the stroke, then less and less
const trail=k=>{let w=2.1+5.4*Math.exp(-Math.pow(Math.max(0,k)/(15*U),1.25))+1.5*Math.exp(-k/(150*U))+.32*Math.sin(k/(47*U))+.22*Math.sin(k/(17*U)+2);for(let i=marks.length-1;i>=0;i--){const z=(k-marks[i][0])/(6*U);if(z>4)break;if(z>-4)w+=marks[i][1]*Math.exp(-z*z*(z<0?.35:1.3))}return w*U};
const drop=(w,z,r,L)=>{if(z<0)return w;if(z<r)return Math.max(w,Math.sqrt(r*r-(r-z)*(r-z)));const q=(z-r)/L;return q<1?w+Math.max(0,r-w)*(1-q*q)*(1-q*q):w};
const width=k=>{let w=trail(k);for(const b of beads)w=drop(w,b.y-k,b.r*U,b.r*U*4);const z=y-k,r=radius();if(z<r)return Math.sqrt(Math.max(0,r*r-(r-z)*(r-z)));return drop(w,z,r,r*(2.6+Math.min(3,sp/(90*U))))};
const draw=(a,b)=>{a=Math.floor(Math.max(0,a)*D)/D;b=Math.min(H,Math.ceil(b*D)/D);if(b<=a)return;g.clearRect(0,a,W,b-a);const e=Math.min(b,y);if(y<=0||e<=a)return;const P=[],s=Math.max(.5,Math.min(3,U));for(let k=a;k<e;k+=k>y-3*radius()?s*.5:s*1.2)P.push([k,width(k)]);P.push([e,e<y?width(e):0]);
 g.beginPath();P.forEach(([k,w],i)=>g[i?'lineTo':'moveTo'](X+wob(k)-w,k));for(let i=P.length-1;i>=0;i--)g.lineTo(X+wob(P[i][0])+P[i][1],P[i][0]);g.fill()};
sec.breath07=()=>{if(y<14*U){at=Math.min(at,t+.15)}else if(!beads.length&&Math.random()<.55)beads.push({y:.1,r:4.2,v:0,hang:t+R(.3,.9),f:R(5,9)})}; // the blue lets go of a drop
const step=dt=>{t+=dt;const y0=y,lim=Math.min(end,innerHeight*(wide.matches?.9:.8)-cv.getBoundingClientRect().top);
 if(mode==='wait'){if(t>at){mode='hang';at=t+8;sag=0;y=.1}}
 else if(mode==='hang'){vol+=((y>=end-1?1.35:1)-vol)*(1-Math.exp(-dt/(y>=end-1?9:2.1)));const m=(y<14*U?13:4)*U,v=(m-sag)*.42*dt;if(y<end&&sag<m){sag+=v;y=Math.min(end,y+v)}
  const gap=lim-y,far=gap>innerHeight*.72;if(gap>11*C)at=Math.min(at,t+(far?.3:.6));if(t>at&&gap>C*.9){marks.push([y-radius(),.5+1.1*vol*Math.random()]);let d=Math.min(gap,Math.max(C*Math.floor(R(1,4.6)),far?gap:gap>11*C?gap*.6:0));if(end-y-d<C*1.5&&lim>=end)d=end-y;from=y;to=y+d;dur=Math.min(1.7,d/(U*(26+d/U*.52)));at=t;mode='run'}}
 else{const q=Math.min(1,(t-at)/dur),p=1-Math.pow(1-Math.pow(q,1.55),2);y=from+(to-from)*p;vol=Math.max(.42,vol-(y-y0)/(620*U));if(q>=1){mode='hang';sag=0;const h=Math.random();at=t+.5+3.6*h*h}}
 sp=dt?(y-y0)/dt:0;
 for(let i=beads.length-1;i>=0;i--){const b=beads[i],o=b.y;if(t<b.hang)b.y=Math.min(6*U,b.y+5*U*dt);else{b.v+=(U*(34+30*Math.sin(b.y/(b.f*4*U))+Math.min(260,(y-b.y)/U*.14))-b.v)*Math.min(1,dt*3);b.y+=b.v*dt}
  if(b.y>y-radius()*1.6){vol=Math.min(1.35,vol+.3);beads.splice(i,1)}draw(o-24*U,Math.max(b.y,o)+2*U)}
 if(y!==y0||mode==='hang')draw(y0-60*U,y+3*U);was.y=y;was.vol=vol};
const gone=()=>{if(cv.isConnected)return false;live=false;ro.disconnect();io.disconnect();return true},frame=now=>{raf=0;if(!live||gone())return;const dt=Math.min(.05,(now-last)/1e3||0);last=now;step(dt);raf=(window.signFrame||requestAnimationFrame)(frame)};
const ro=new ResizeObserver(()=>{gone()||size()}),io=new IntersectionObserver(q=>{if(gone())return;live=q[q.length-1].isIntersecting&&!calm;if(live){last=performance.now();raf=raf||(window.signFrame||requestAnimationFrame)(frame)}});
size();ro.observe(sec.querySelector('.in'));io.observe(cv);cv.step=step;
})();
