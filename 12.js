/* Page 12, The EndUp. The back seat of a car that nobody drives. The word for home stands in the breath on the pane, and through it, sharp, the way home.
   The light ahead goes off, the car moves, the word closes. Then somebody breathes against the glass and writes it again; the last stroke waits until the car stands behind a brake light.
   Your finger wipes, too. Field: a small map of the pane, computed here: F how clear (a dome over every stroke, it sinks, so the mist comes from the edges), W water pushed to the rim, T the trace a finger leaves, B breath. */
(()=>{
const HAND=[[479,58,35,482,103,35,485,148,23],[131,137,37,129,183,36,127,231,37,125,277,34,124,325,28],[76,164,39,114,164,37,151,164,36,189,163,36,226,163,35,264,163,35,302,161,35,340,160,34,378,159,34,417,158,34,455,156,35,494,154,35,532,152,35,570,150,36,608,148,35,646,148,33,684,147,31,723,147,34,763,148,36,802,148,38,839,149,38,876,152,37,899,168,36,876,197,34,878,235,32,875,273,34,872,313,36],[192,343,38,231,344,36,270,345,34,309,346,34,350,346,34,389,347,34,427,346,35,465,346,37,505,345,38,543,344,35,581,344,33,618,345,32,657,345,33,694,346,34,732,347,32,770,347,30,811,347,27],[520,365,40,483,386,38,447,407,37,409,428,35,371,446,33,329,462,31,288,475,30,246,487,28,203,499,23,162,510,18,119,523,12],[436,404,37,463,427,35,493,451,35,522,475,35,548,502,35,567,535,35,580,571,35,589,608,36,595,646,38,600,684,37,602,722,36,602,761,34,598,800,33,587,837,32,571,872,30,551,904,28,524,930,26,488,939,25,450,936,23,415,921,21,381,903,19],[519,516,39,488,538,37,455,563,36,423,587,35,389,609,34,356,627,33,319,643,32,281,656,30,243,667,28,207,677,28,169,689,26,131,701,22,93,713,16],[549,639,40,520,666,37,491,695,34,461,725,34,432,753,35,400,781,36,366,805,36,328,825,34,289,839,32,248,851,29,209,859,25,167,867,23,128,875,20,87,885,15],[851,418,35,823,452,34,796,487,35,765,518,36,728,542,35,686,557,31,643,567,23,598,579,15],[597,558,36,622,591,33,646,625,33,670,658,32,695,691,32,723,723,32,754,751,33,787,777,33,823,800,30,859,821,26,895,842,20,933,864,13]],R=Math.random,rnd=(a,b)=>a+(b-a)*R(),sm=t=>{t=t<0?0:t>1?1:t;return t*t*(3-2*t)};
let e,C,W,H,F,Q,T,B,N,M,U,gl,tex,dirty,sg,run,pts=[],lastp=null;
/* tile: drops (r shade, g height), b and a: uneven breath, coarse and fine. it repeats */
const tile=()=>{const n=256,a=new Uint8Array(n*n*4),nz=(k,s)=>{const g=Array.from({length:k*k},(_,i)=>{const x=Math.sin(i*127.1+s)*43758.5;return x-Math.floor(x)});return(x,y)=>{x=x/n*k;y=y/n*k;const i=x|0,j=y|0,u=sm(x-i),v=sm(y-j),q=(a,b)=>g[(b%k)*k+a%k];return(q(i,j)*(1-u)+q(i+1,j)*u)*(1-v)+(q(i,j+1)*(1-u)+q(i+1,j+1)*u)*v}},A=nz(16,1),D=nz(40,2),E=nz(7,3),G=nz(96,5);
 let s=7;const r=()=>(s=(s*16807)%2147483647)/2147483647;const O=[];for(let i=0;i<6000&&O.length<900;i++){const q=1.25+5.2*Math.pow(r(),3.6)*(1-i/7000),x=r()*n,y=r()*n;if(O.every(o=>{let a=Math.abs(o[0]-x),b=Math.abs(o[1]-y);a=Math.min(a,n-a);b=Math.min(b,n-b);return Math.hypot(a,b)>(o[2]+q)*.96}))O.push([x,y,q,.25+.75*r()])}
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){const i=(y*n+x)*4;a[i]=128;a[i+2]=255*(.6*A(x,y)+.4*D(x,y));a[i+3]=255*(.62*E(x,y)+.26*D(x,y)+.12*G(x,y))}
 for(const[X,Y,q,h]of O)for(let y=Math.floor(Y-q-1);y<=Y+q+1;y++)for(let x=Math.floor(X-q-1);x<=X+q+1;x++){const u=(x-X)/q,v=(y-Y)/q,d=u*u+v*v;if(d>1.3)continue;const i=(((y+n)%n)*n+(x+n)%n)*4,z=Math.max(0,1-d);const g=255*Math.min(1,z*1.6)*h;if(g>a[i+1]){a[i+1]=g;a[i]=255*Math.min(1,.04+.86*sm((v-.02)/.62)*sm((1.02-d)*4.5)+.16*sm((-v-.35)*3)*sm((.9-d)*4))}}
 return a};
const seal=(x,w)=>e.wide?80-.092*x-8*(x/w-.5)**2:58-.10*x-20*(x/w-.5)**2;
/* a fingertip from a to b (picture px). force: how much water it pushes */
const wipe=(x0,y0,r0,x1,y1,r1,wet=1,first=0)=>{const m=Math.max(r0,r1)*1.7,dx=x1-x0,dy=y1-y0,L=dx*dx+dy*dy||1e-6,a=Math.max(0,(Math.min(x0,x1)-m)/C|0),b=Math.min(W-1,(Math.max(x0,x1)+m)/C+1|0),c=Math.max(0,(Math.min(y0,y1)-m)/C|0),d=Math.min(H-1,(Math.max(y0,y1)+m)/C+1|0);
 for(let j=c;j<=d;j++)for(let i=a;i<=b;i++){const X=(i+.5)*C,Y=(j+.5)*C;let t=((X-x0)*dx+(Y-y0)*dy)/L;const behind=t<0;t=t<0?0:t>1?1:t;const vx=X-x0-dx*t,vy=Y-y0-dy*t,r=r0+(r1-r0)*t,D=Math.sqrt(vx*vx+vy*vy)/r,k=j*W+i;if(D>1.6)continue;
  let f=1-D;if(wet<.3&&f>.42)f=.42;if(f>F[k])F[k]=f;if(D<.90){Q[k]=0;B[k]*=.0;if(wet>.3)T[k]=1}else if(!behind||first){const g=(D-1.02)/.15,q=wet*Math.exp(-g*g)*(.34+.62*sm(vy/r*.8+.35))*(.45+.9*N[k])*(F[k]>.12?.35:1);if(q>Q[k])Q[k]=q}}dirty=1};
const at=p=>[sg[0]+p[0]/1e3*sg[2],sg[1]+p[1]/1e3*sg[2],p[2]/1e3*sg[2]];
const P=[];const stroke=n=>P[n]||(P[n]=(()=>{const a=HAND[n],o=[];let L=0;for(let i=0;i<a.length;i+=3){if(i)L+=Math.hypot(a[i]-a[i-3],a[i+1]-a[i-2])/1e3;o.push([a[i],a[i+1],a[i+2],L])}return o})());
const on=(o,l)=>{let i=1;while(i<o.length-1&&o[i][3]<l)i++;const a=o[i-1],b=o[i],t=Math.min(1,Math.max(0,(l-a[3])/(b[3]-a[3])));return[0,1,2].map(k=>a[k]+(b[k]-a[k])*t)};
/* a drop that has had enough: it runs, waits, runs */
const drip=(x,y,r,len)=>{run.push({x,y,r,y1:y+len,v:0,w:rnd(.6,1.6),d:1})};
const fall=dt=>{for(const d of run){if(d.d<=0)continue;if(d.y>=d.y1){d.d-=dt/14;continue}if(d.w>0){d.w-=dt;d.v*=.8}else{d.v+=(sg[2]*.16-d.v)*dt*3;if(R()<dt*1.5)d.w=rnd(.3,1.9)}const y=d.y+d.v*dt,x=d.x+Math.sin(y*.045+d.r)*d.v*dt*.10;if(y>d.y+.01)wipe(d.x,d.y,d.r*.82,x,y,d.r*.82,.16);d.x=x;d.y=y;d.r=Math.max(sg[2]*.006,d.r-d.v*dt*.010)}run=run.filter(d=>d.d>0)};
const mist=dt=>{const h=e.breath?dt*.55:0,a=e.close*dt,b=dt*.016,c=dt*.012,z=dt*e.dry;for(let i=0;i<F.length;i++){const q=B[i],n=N[i];if(F[i]>-.4)F[i]=Math.max(-.4,F[i]-a*(.45+1.1*n)-q*h);if(Q[i]>0)Q[i]=Math.max(0,Q[i]-b-q*dt*.2);if(T[i]>0)T[i]=Math.max(0,T[i]-c);if(q>0)B[i]=Math.max(0,q-z*(.6+.8*n))}dirty=1};
/* the street */
const car=function*(){let first=1;for(;;){e.go=0;yield first?2.3:rnd(4.5,8);e.brake=0;yield first?.9:rnd(.7,1.6);e.go=1;e.leave=1;yield first?16.5:rnd(17,31);
 /* sometimes somebody ahead only thinks about it */ if(!first&&R()<.55){e.brake=.8;e.near=.62;yield rnd(.7,1.3);e.brake=0;yield rnd(6,13)}
 e.leave=0;e.far=.93;e.brake=1;e.go=.0;e.come=1;yield()=>e.v<.012;e.stand=1;e.come=0;first=0;yield()=>!e.stand}};
/* the hand */
const hand=function*(){let n=0;for(;;){e.close=n?rnd(.026,.044):.082;yield()=>gone()<.035;yield n?rnd(1.5,7):.5;
 const c=n%3==1?[[.40,.30],[.62,.66]]:[[.5+rnd(-.05,.05),.46]];e.dry=.0;for(const p of c){e.breath={x:sg[0]+p[0]*sg[2],y:sg[1]+p[1]*sg[2],r:sg[2]*rnd(.44,.52)/Math.sqrt(c.length),a:0};yield 1.7;e.breath=null;yield rnd(.7,1.2)}e.dry=.05;e.close=.004;
 for(let i=0;i<10;i++){if(i==9){yield()=>e.stand;yield n%2?rnd(1.5,3):.9}const o=stroke(i),L=o[o.length-1][3],T=.22+L*(i==9?1.75:rnd(1.25,1.55));let t=0,l=0;while(t<T){t+=yield 0;const k=Math.min(1,t/T),m=L*(k*k*(3-2*k)*.72+k*.28);const a=at(on(o,l)),b=at(on(o,m));wipe(...a,...b,1,l==0);l=m}yield rnd(.16,.42)+(i==2||i==3?.25:0)}
 yield 1.1;{const[x,y,r]=at(stroke(9).slice(-1)[0]);drip(x-r*.3,y+r*.9,r*.50,sg[2]*rnd(.09,.13))}yield rnd(1.5,3);if(n%2){const[x,y,r]=at(stroke(5).slice(-1)[0]);drip(x,y+r*.9,r*.36,sg[2]*rnd(.05,.09))}yield 2.4;e.stand=0;n++}};
const gone=()=>{let s=0,c=0;for(let i=3;i<F.length;i+=7)if(T[i]>.2){c++;if(F[i]>0)s++}return c?s/c:0};
const go=()=>{const it={};it.set=g=>{it.g=g;it.w=0;return it};it.tick=dt=>{if(typeof it.w=='function'){if(!it.w())return;it.w=0}else{it.w-=dt;if(it.w>0)return}const r=it.g.next(dt);it.w=r.value||0};return it};
let A1,A2,acc,FB;
const start=x=>{e=x;const w=e.wide;sg=w?[-6,80,880]:[36,60,690];C=w?4:3;FB=w?1.37:1.316;W=w?240:260;H=w?280:252;U=new Uint8ClampedArray(W*H*4);[F,Q,T,B,N,M]=[0,0,0,0,0,0].map(()=>new Float32Array(W*H));run=[];pts=[];acc=0;
 const t=tile();for(let j=0;j<H;j++)for(let i=0;i<W;i++){const k=j*W+i,X=(i+.5)*C,Y=(j+.5)*C;N[k]=t[(((j*2)&255)*256+((i*2)&255))*4+3]/255;N[k]=Math.min(1,Math.max(0,(N[k]-.5)*1.7+.5));F[k]=-.4;M[k]=sm((Y-seal(X,w?1600:780)-6)/10)*(w?1-sm((X-800)/90):1-sm((Y-712)/42))}
 for(let i=0;i<10;i++){const o=stroke(i);for(let k=1;k<o.length;k++)wipe(...at(o[k-1]),...at(o[k]),1,k==1)}
 for(const[i,l,r]of[[8,.070,.46],[9,.095,.50],[5,.045,.36]]){const[x,y,q]=at(stroke(i).slice(-1)[0]);let a=x,b=y+q*1.0;const n=l*sg[2]/4;for(let k=0;k<n;k++){const c=a+Math.sin(b*.045+i)*.5;wipe(a,b,q*r*.82,c,b+4,q*r*.82,.16);a=c;b+=4}run.push({x:a,y:b,r:q*r,y1:b,v:0,w:0,d:1})}
 for(let i=0;i<F.length;i++)F[i]-=.015+.05*N[i];
 Object.assign(e,{pos:.42,v:0,go:0,brake:1,br:1,near:1,far:FB,leave:0,come:0,stand:1,close:.0,dry:.05,breath:null,bump:0,jy:0,jx:0,lamps:[{j:3.1/1.908,k:.55,i:1,h:-.0414},{j:3.35,k:.55,i:.8,h:-.060}]});
 A1=go().set(car());A2=go().set(hand());dirty=1;
 const cv=[...document.querySelectorAll('#track-12 .move')].pop();gl=cv.getContext('webgl');const p=gl.getParameter(gl.CURRENT_PROGRAM),mk=(u,n,w,h,d,q)=>{gl.activeTexture(gl.TEXTURE0+u);const T=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,T);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,d);for(const[a,b]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,q],[gl.TEXTURE_WRAP_T,q]])gl.texParameteri(gl.TEXTURE_2D,a,b);gl.uniform1i(gl.getUniformLocation(p,n),u);return T};
 mk(5,'K',256,256,t,gl.REPEAT);tex=mk(6,'F',W,H,U,gl.CLAMP_TO_EDGE);send()};
const send=()=>{if(!dirty)return;dirty=0;for(let i=0,k=0;i<F.length;i++,k+=4){const m=M[i];U[k]=((F[i]+.4)*m)*182;U[k+1]=Math.min(1,Q[i])*m*255;U[k+2]=T[i]*m*255;U[k+3]=B[i]*m*255}gl.activeTexture(gl.TEXTURE6);gl.bindTexture(gl.TEXTURE_2D,tex);gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,W,H,gl.RGBA,gl.UNSIGNED_BYTE,U)};
const step=()=>{const dt=e.dt,t=e.t;A1.tick(dt);A2.tick(dt);
 /* the car: nobody drives it, so it starts and stops like nobody */ const want=e.go?.34:0;e.v+=(want-e.v)*Math.min(1,dt*(e.go?.55:.62));if(!e.go&&e.v<.012)e.v=0;e.pos+=e.v*dt;
 if(e.leave){e.far-=(.10+(FB-e.far)*.9)*dt;if(e.far<.6)e.far=.6}else if(e.come)e.far=FB-(FB-.93)*Math.max(0,(e.v-.012)/.33);
 e.br+=(e.brake-e.br)*Math.min(1,dt*(e.brake?16:11));
 e.bump-=dt;if(e.bump<0&&e.v>.1){e.bump=rnd(1.1,3.9);e.jy=rnd(.6,1.5)*(R()<.2?2:1)}e.jy*=1-Math.min(1,dt*7);const q=e.v/.34;e.ox=q*(.35*Math.sin(t*31)+.3*Math.sin(t*19.3));e.oy=q*(.4*Math.sin(t*37+1)+.35*Math.sin(t*23.7))+e.jy*Math.sin(t*46);
 for(const l of e.lamps){l.j-=e.v*l.k*dt;if(3.1/l.j>2.45){const o=Math.max(...e.lamps.map(a=>a.j));l.j=Math.max(3.0,o+rnd(.35,1.5));l.k=rnd(.5,.66);l.i=rnd(.6,1.1);l.h=-rnd(.035,.085)}}
 const b=e.breath;if(b){b.a+=dt/1.6;const g=dt*1.15*Math.sin(Math.min(1,b.a)*3.14);if(g>0)for(let j=0;j<H;j++)for(let i=0;i<W;i++){const k=j*W+i,dx=((i+.5)*C-b.x)/b.r,dy=((j+.5)*C-b.y)/b.r/.86,d=dx*dx+dy*dy;if(d<1.4)B[k]=Math.min(1,B[k]+g*Math.exp(-d*2.6)*(.72+.5*N[k]))}}
 if(e.v||run.some(d=>d.y<d.y1||d.d<1))fall(dt);else fall(dt);
 if(pts.length){const r=wall().getBoundingClientRect(),z=(e.wide?1600:780)/(e.wide?Math.max(r.width,r.height/1120*1600):r.width),f=sg[2]*.030;for(const p of pts){const x=(p[0]-r.left)*z,y=(p[1]-r.top)*z,ok=y>0&&y<H*C&&x>0&&x<W*C;if(ok){const a=lastp&&p[2]===lastp[2]&&p[3]-lastp[3]<140?lastp:[x,y];const L=Math.hypot(x-a[0],y-a[1]);if(L<sg[2]*.5)wipe(a[0],a[1],f,x,y,f,.8);lastp=[x,y,p[2],p[3]]}else lastp=null}pts=[]}
 acc+=dt;if(acc>.045){mist(acc);acc=0}send()};
const wall=()=>document.querySelector('#track-12 .wall');
const add=(x,y,i)=>{if(e&&pts.length<24)pts.push([x,y,i,performance.now()])};
const sig=placeSignal(12);addEventListener('pointermove',v=>{if(v.pointerType!='touch')add(v.clientX,v.clientY,-1)},{passive:true,signal:sig});for(const n of['touchstart','touchmove'])addEventListener(n,v=>{for(const t of v.changedTouches)add(t.clientX,t.clientY,t.identifier)},{passive:true,signal:sig});
place(12,{size:[[780,1000],[1600,1120]],max:[720,1200],pics:{A:['12-m-p.webp','12-m-d.webp'],S:['12-s.webp','12-s.webp']},start,step,
uniforms:e=>{const w=e.wide,s=sg[2],L=l=>{const f=3.1/l.j,u=2.2-f;return[u,.665+l.h*f,l.i*sm((f-1.02)/.12)*sm((2.42-f)/.12),f]},f=e.far;const d=[0,1,2].map(i=>run[i]?[run[i].x,run[i].y,run[i].r*Math.min(1,run[i].d*1.4)]:[-99,-99,1]);
 return{dim:w?[1600,1120]:[780,1000],fs:[(w?1600:780)/(W*C),(w?1120:1000)/(H*C)],size:s,pos:e.pos,jit:[e.ox/s,e.oy/s],l0:L(e.lamps[0]),l1:L(e.lamps[1]),bl:[2.2-f,.665+.1560*f,f/FB,e.br*(e.leave&&e.near<1?.7:1)*sm((f-.62)/.3)],d0:d[0],d1:d[1],d2:d[2],cut:w?[1,0,620,940]:[0,1,650,860]}},
frag:`uniform sampler2D K,F;uniform vec2 dim,fs,jit;uniform float size,pos;uniform vec4 l0,l1,bl,cut;uniform vec3 d0,d1,d2;const vec3 RED=vec3(1.,.055,.030);
vec3 lin(vec3 c){return -log(1.-min(c*c,.992))*.4348;}
float far1(float r2,float k){k=1./(1.+r2*k);return k*k;}
// a lamp as one sees it through clear glass, and its track on the wet road
vec3 lamp(vec4 l,vec2 q,float wet){vec2 d=q-l.xy;float r=dot(d,d);vec3 o=vec3(0.);if(abs(d.x)<.09)o=vec3(1.,.56,.24)*l.z*(smoothstep(7.2e-5,9e-6,r)*3.2+.24*far1(r,9000.)+(q.y>.67?.20*exp(-d.x*d.x/pow(.007+.05*(q.y-.67),2.)-(q.y-.67)*7.7)*wet:0.));return o;}
bool near(vec3 d,vec2 p){vec2 v=abs(p-d.xy);return max(v.x,v.y)<d.z*1.5;}
void drop(vec3 d,vec2 p,inout vec3 o,vec3 m,vec3 k){vec2 v=(p-d.xy)/d.z;v.y=v.y*.70+.12;float r=dot(v,v);float a=smoothstep(1.08,.92,r);o=mix(o,mix(k*.5,m*1.12,smoothstep(.05,.85,v.y)*(1.-.45*smoothstep(.7,1.,r))+.18*smoothstep(-.55,-.8,v.y)),a);}
void main(){vec2 p=uv*dim,q=p/size;vec4 f=texture2D(F,uv*fs),n=texture2D(K,q*2.35);float edge=1.-smoothstep(cut.z,cut.w,dot(p,cut.xy));
// clear where a finger was; water at the rim
float d=f.r*1.4-.4+(n.b-.5)*.19,c=smoothstep(.0,.06,d)*mix(.90,.99,smoothstep(.05,.3,d)),w=smoothstep(.0,.10,min(f.g,.77)*1.25+n.g-1.)*edge;bool dr=near(d0,p)||near(d1,p)||near(d2,p),both=w>0.||dr;vec3 mm=vec3(0.),g=mm;
if(both||c>.003){vec2 o=q+jit+(n.ba-.5)*.013;float far=2.2-o.x,s=(o.y-.665)/far,x=fract((3.1/far+pos)*.41667);g=lin(texture2D(S,vec2((x*1016.+4.)/1024.,clamp((s+.62)/.96,.002,.998))).rgb);float wet=.35+20.*g.g;
 g+=lamp(l0,o,wet)+lamp(l1,o,wet);vec2 b=(o-bl.xy)/bl.z,a=abs(b);if(a.x<.3&&a.y<.45){g*=1.-.80*smoothstep(1.05,.93,max(a.x*8.,abs(b.y-.004)*12.5));float r2=b.x*b.x*.74+b.y*b.y;
 g=mix(g,RED*(.05+bl.w*(1.15+.5*cos(b.x*370.))),smoothstep(.0425,.0390,max(a.x*.62,a.y*1.55))*smoothstep(.0,.06,bl.w+.05));float e=.032+.05*max(b.y,0.);g+=RED*bl.w*(.10*far1(r2,200.)+(b.y>.07?.5*smoothstep(.07,.09,b.y)*exp(-b.x*b.x/(e*e)-b.y*4.2)*wet:0.));}}
// what the breath does with light: it holds it
if(both||c<.985){mm=lin(texture2D(A,uv).rgb);vec2 b=(q+jit-bl.xy)/bl.z,u=q+jit-l0.xy,v=q+jit-l1.xy;b.x*=.86;float r2=dot(b,b),uu=dot(u,u),vv=dot(v,v);float h=l0.z*(.15*far1(uu,480.)+.05*far1(uu,60.))+l1.z*(.15*far1(vv,480.)+.05*far1(vv,60.));
 vec3 k=(.93+.14*n.a)*(1.-.13*f.b*edge)*(1.+.50*f.a)+edge*3.2*(h*vec3(1.05,.62,.30)+bl.w*(.62*far1(r2,170.)+.22*far1(r2,22.)+.02*far1(r2,2.5))*vec3(1.25,.04,.03));mm*=k;}
vec3 l=mix(mm,g,c);l*=1.-.42*f.g*smoothstep(-.20,-.02,d)*(1.-c)*edge;if(w>0.)l=mix(l,mix(g*.55,mm*1.05,n.r),w);
if(dr){drop(d0,p,l,mm,g);drop(d1,p,l,mm,g);drop(d2,p,l,mm,g);}
gl_FragColor=vec4(sqrt(1.-exp(-2.3*l))+(fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))))-.5)*.007,1.);}`});
})();
