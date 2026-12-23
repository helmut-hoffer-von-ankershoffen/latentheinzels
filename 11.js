/* Page 11, Output. Behind: the sign as the machine makes it, cold steel on flat black, exact. It never moves. In front: the same sign as people sing it. Six strokes of a broad brush; again and again somebody
   pulls one of them once more, a little to the other side, and the next ones follow, each a little late, as arms do round shoulders. What was there before dries, gets dark and thin, and is gone.
   Often one comes in too early, while the last is still at it. A finger on a stroke is a voice, too: that one begins, the others follow. */
(()=>{const wall=document.querySelector('#track-11 .wall');if(!wall||wall.sung)return;/* started twice: the first goes on. a copy of the wall does not have this mark */wall.sung=1;for(const c of wall.querySelectorAll('.move'))c.remove();
const S=[[14.5,19,14.8,56,14.5,92.5],[8,25,48,24.2,70,24.6,82.5,30.5,86,46,86,70,85.5,94],[15,55,50,55,85,55],[14,87,50,87,86,87],[38,3,38.4,44,38,86],[61.5,3,61.2,44,61.5,86]],UP=[1,0,0,0,1,1],ORDER=[0,1,4,5,2,3];
let sd=5;const rnd=()=>{sd=sd+0x6D2B79F5|0;let t=Math.imul(sd^sd>>>15,1|sd);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296},gs=()=>(rnd()+rnd()+rnd()+rnd()-2)*1.7,R=(a,b)=>a+(b-a)*Math.random();
const G={p:{size:742,x:-22,y:-50,fat:1.17,w:90,s:1},d:{size:884,x:756,y:24,fat:.95,w:108,s:1.2}};
/* one stroke of the brush: its way, with the lean of the moment */
function pull(e,i,lean,t0,slow){const z=e.z,a=-.14,f=z.size/100,P=[],q=S[i],J=1.9;for(let k=0;k<q.length;k+=2){let x=q[k]+gs()*J,y=q[k+1]+gs()*J;const h=1-y/112;if(UP[i])x+=lean*(9.5*h+1)+Math.sin(y/30)*lean*1.4;else{x+=lean*7.5*h;y+=lean*(x-50)*.085+Math.sin((x-10)/80*3.14)*-Math.abs(lean)*1.8}
  const u=x-50,v=y-50;P.push([(u*Math.cos(a)-v*Math.sin(a)+50)*f*z.fat+z.x,(u*Math.sin(a)+v*Math.cos(a)+50)*f+z.y])}
 /* Catmull-Rom, then even steps */
 const L=[];for(let k=0;k<P.length-1;k++){const A=P[k-1]||[2*P[0][0]-P[1][0],2*P[0][1]-P[1][1]],B=P[k],C=P[k+1],D=P[k+2]||[2*C[0]-B[0],2*C[1]-B[1]];for(let m=0;m<16;m++){const t=m/16;L.push([0,1].map(c=>.5*(2*B[c]+(C[c]-A[c])*t+(2*A[c]-5*B[c]+4*C[c]-D[c])*t*t+(3*B[c]-A[c]-3*C[c]+D[c])*t*t*t)))}}L.push(P[P.length-1]);
 let n=0;const U=L.map((p,k)=>k?n+=Math.hypot(p[0]-L[k-1][0],p[1]-L[k-1][1]):0),w=z.w*(1+.09*gs()),out=[],e0=w*.55,add=(x,y,nx,ny,u)=>{const h=w*.62;out.push(x+nx*h,y+ny*h,u,h,x-nx*h,y-ny*h,u,-h)};
 const N=L.map((p,k)=>{const a=L[Math.max(0,k-2)],b=L[Math.min(L.length-1,k+2)],l=Math.hypot(b[0]-a[0],b[1]-a[1]);return[-(b[1]-a[1])/l,(b[0]-a[0])/l]});
 let p=L[0],m=N[0];add(p[0]-m[1]*e0,p[1]+m[0]*e0,m[0],m[1],-e0);L.forEach((p,k)=>add(p[0],p[1],N[k][0],N[k][1],U[k]));p=L[L.length-1];m=N[N.length-1];add(p[0]+m[1]*e0,p[1]-m[0]*e0,m[0],m[1],n+e0);
 return{i,v:new Float32Array(out),c:out.length/4,n,w,t0,len:((n/z.size)*R(.78,1.05)+.34)*slow,seed:rnd(),dry:.36+.24*rnd(),old:0,z:e.z_++,mid:P[P.length>>1]}}
/* one round of the song: who, when, how far to which side, how slowly. seven ways, never one of the last two again */
const WAYS=['wave','early','solo','two','arms','all','wander'],mix_=a=>{a=[...a];for(let i=a.length;i>1;){const k=Math.random()*i--|0;[a[i],a[k]]=[a[k],a[i]]}return a};
function round(e,t,way,lead){const h=e.had||(e.had=[]);way=way||mix_(WAYS.filter(w=>!h.includes(w)))[0];h.push(way);if(h.length>2)h.shift();
 e.side=e.side?(Math.random()<.82?-e.side:e.side):-1;const to=e.side*(.80+.24*Math.sin(t*.113+1)+.10*Math.sin(t*.29)),k=lead===undefined?Math.random()*6|0:lead,flip=Math.random()<.5,o=[];let s=t;const add=(i,l,slow,gap)=>{o.push([i,s,Math.max(-1.15,Math.min(1.15,l)),slow]);s+=gap};
 if(way==='wave'){const q=flip?[0,4,5,1]:[1,5,4,0];q.splice(1+Math.random()*3|0,0,2);q.splice(1+Math.random()*5|0,0,3);const g=R(.36,.62);for(const i of q)add(i,to*R(.75,1.1),1.45,g*R(.8,1.25))}
 if(way==='early'){add(k,to*1.15,1.25,R(1,1.5));for(const i of mix_([0,1,2,3,4,5].filter(i=>i!==k)))add(i,to*R(.7,1.1),1.15,R(.12,.42))}
 if(way==='solo'){const v=[0,4,5][Math.random()*3|0],n=2+(Math.random()*2|0);let l=to;for(let i=0;i<n;i++){add(v,l*1.1,1.5,R(.95,1.35));l=-l*R(.7,1)}add(v===4?5:4,l,1.4,R(.3,.6));add(2+flip,l*.8,1.5,0)}
 if(way==='two'){const p=[[0,4],[4,5],[5,1]][Math.random()*3|0];add(p[0],Math.abs(to)*1.1,1.5,.14);add(p[1],-Math.abs(to)*1.1,1.5,R(.9,1.3));for(const i of mix_([0,1,2,3,4,5].filter(i=>!p.includes(i))).slice(0,2+(Math.random()*3|0)))add(i,to*R(.4,.9),1.5,R(.4,.8))}
 if(way==='arms'){for(const i of flip?[1,2,3]:[3,2,1])add(i,to*R(.9,1.2),1.6,R(.4,.75))}
 if(way==='all'){for(const i of mix_([0,1,2,3,4,5]))add(i,to*R(1,1.2),1.3,R(.04,.13))}
 if(way==='wander'){let i=k;for(let n=5+(Math.random()*4|0);n--;){add(i,to*R(-.6,1.1),1.5,R(.5,.95));i=(i+1+(Math.random()*4|0))%6}}
 return o}
const VS='attribute vec4 q;uniform vec2 dim;varying highp vec2 u;void main(){u=q.zw;gl_Position=vec4(q.x/dim.x*2.-1.,q.y/dim.y*2.-1.,0.,1.);}',
FS=`precision highp float;varying highp vec2 u;uniform sampler2D H;uniform vec4 a,b;uniform vec3 c0,c1;
void main(){float n=a.x,w=a.y,y=u.y/200.+b.x*7.,k=u.x/1100.+b.x*3.;vec3 t=texture2D(H,vec2(k,y)).rgb,e=texture2D(H,vec2(b.x,y*1.9)).rgb,o=texture2D(H,vec2(k*1.7,b.x)).rgb;
float hair=t.r*.36+t.g*.34+t.b*.30,s=clamp(u.x/n,0.,1.),st=-w*.10+w*.34*(e.g-.35)*(.6+e.r),en=a.z+w*.62*(e.g-.45)*(.5+e.r)-w*.05,side=w*.5-2.-5.*o.g*o.g*2.-1.5*t.r-abs(u.y);
float al=clamp((u.x-st)*b.w,0.,1.)*clamp((en-u.x)*b.w,0.,1.)*clamp(side*b.w,0.,1.);
float load=1.-b.y*s*sqrt(s)-.16*pow(abs(u.y)/(w*.5),3.),cov=al*clamp((load-.27+1.7*(hair-.5)-a.w*1.75)*7.,0.,1.);
float lip=smoothstep(26.,4.,en-u.x)*step(a.z,n+w*.2),tone=clamp(.80+b.z-.75*smoothstep(.40,.26,t.r*.6+t.g*.4)-.13*smoothstep(.45,.25,t.b)+.18*smoothstep(8.,3.,side)-.5*smoothstep(3.,.5,side),0.,1.);
gl_FragColor=vec4(mix(c1,c0,tone-lip*.35),1.)*cov;}`;
function gl(e,cv){const g=e.g=cv.getContext('webgl'),keep=g.getParameter(g.CURRENT_PROGRAM),sh=(t,s)=>{const x=g.createShader(t);g.shaderSource(x,s);g.compileShader(x);if(!g.getShaderParameter(x,g.COMPILE_STATUS))console.error(g.getShaderInfoLog(x));return x},p=e.p=g.createProgram();e.main=keep;
 g.attachShader(p,sh(g.VERTEX_SHADER,VS));g.attachShader(p,sh(g.FRAGMENT_SHADER,FS));g.bindAttribLocation(p,3,'q');g.linkProgram(p);e.l={};for(const n of['dim','a','b','c0','c1','H'])e.l[n]=g.getUniformLocation(p,n);e.buf=g.createBuffer();
 const tex=(u,w,h,d,wr)=>{const t=g.createTexture();g.activeTexture(g.TEXTURE0+u);g.bindTexture(g.TEXTURE_2D,t);g.texImage2D(g.TEXTURE_2D,0,g.RGBA,w,h,0,g.RGBA,g.UNSIGNED_BYTE,d);for(const[q,v]of[[g.TEXTURE_MIN_FILTER,g.LINEAR],[g.TEXTURE_MAG_FILTER,g.LINEAR],[g.TEXTURE_WRAP_S,wr],[g.TEXTURE_WRAP_T,wr]])g.texParameteri(g.TEXTURE_2D,q,v);return t};
 if(!e.hairs){sd=11;const W=512,H=256,d=e.hairs=new Uint8Array(W*H*4).fill(255);[[4,170],[10,46],[14,13]].forEach(([nx,ny],c)=>{const r=Array.from({length:nx*ny},rnd),s=t=>t*t*(3-2*t);for(let y=0;y<H;y++){const v=y*ny/H,b=v|0,q=s(v-b);for(let x=0;x<W;x++){const u=x*nx/W,a=u|0,p=s(u-a),at=(i,j)=>r[(j%ny)*nx+i%nx];d[(y*W+x)*4+c]=255*((at(a,b)*(1-p)+at(a+1,b)*p)*(1-q)+(at(a,b+1)*(1-p)+at(a+1,b+1)*p)*q)}}})}
 tex(2,512,256,e.hairs,g.REPEAT);const t=tex(1,e.w,e.h,null,g.CLAMP_TO_EDGE);e.fb=g.createFramebuffer();g.bindFramebuffer(g.FRAMEBUFFER,e.fb);g.framebufferTexture2D(g.FRAMEBUFFER,g.COLOR_ATTACHMENT0,g.TEXTURE_2D,t,0);g.bindFramebuffer(g.FRAMEBUFFER,null);g.useProgram(keep);g.uniform1i(g.getUniformLocation(keep,'paint'),1)}
place(11,{size:[[780,1000],[1600,1120]],max:[780,window.FULL||1400],pics:{M:['11-m-p.webp','11-m-d.webp']},
start(e){e.cv=[...wall.querySelectorAll('.move')].pop();e.z=G[e.wide?'d':'p'];e.z_=0;sd=-150611289;e.T=0;e.now=performance.now();e.all=[];for(const i of ORDER)e.all.push(pull(e,i,.55+.2*gs(),-9,1));e.plan=round(e,0,'early',4).map(q=>[q[0],q[1]+.8,q[2],q[3]]);e.next=null;e.px=null;e.cool=0;gl(e,e.cv)},
step(e){/* a clock of its own: on a slow machine the song gets fewer pictures, not a slower beat */const w=performance.now(),d=Math.min(.25,Math.max(0,(w-e.now)/1e3)),t=e.T+=d;e.now=w;
 /* somebody touches a stroke: it begins, at once, whatever the others do */
 if(e.x!==null&&e.still<.1&&t>e.cool){let b=1e9,k=-1;for(const o of e.all)if(!o.old){const d=Math.hypot(o.mid[0]-e.x,o.mid[1]-e.y);if(d<b){b=d;k=o.i}}if(b<150*e.z.s&&(e.px===null||Math.hypot(e.x-e.px,e.y-e.py)>30)){e.plan=round(e,t,'early',k);e.px=e.x;e.py=e.y;e.cool=t+3.5}}
 while(e.plan.length&&t>=e.plan[0][1]){const[i,,l,s]=e.plan.shift();for(const o of e.all)if(o.i===i&&!o.old)o.old=1e-4;e.all.push(pull(e,i,l,t,s));e.next=null}
 /* when the last one is on his way: how long is the breath? often none, the next begins while the last still pulls. never more than 3.2 seconds */
 if(!e.plan.length){if(e.next===null){const u=Math.random();e.next=Math.max(...e.all.map(o=>o.t0+o.len))+(u<.38?R(-.9,-.1):u<.8?R(.2,1.3):R(1.7,3.2))}if(t>=e.next)e.plan=round(e,t)}
 for(const o of e.all)if(o.old)o.old+=d*(o.old<.30?.22:.13);e.all=e.all.filter(o=>o.old<.82)},
uniforms:e=>{const g=e.g,l=e.l;/* while nobody paints, drying needs no more than ten pictures a second */if(e.fresh!==e.cv)e.fresh=e.cv,e.c=0;if(e.c++%6&&!e.all.some(o=>e.T-o.t0<o.len+.1))return{};g.bindFramebuffer(g.FRAMEBUFFER,e.fb);g.useProgram(e.p);g.clearColor(0,0,0,0);g.clear(g.COLOR_BUFFER_BIT);g.enable(g.BLEND);g.blendFunc(g.ONE,g.ONE_MINUS_SRC_ALPHA);g.uniform2f(l.dim,e.wide?1600:780,e.wide?1120:1000);g.uniform1i(l.H,2);g.activeTexture(g.TEXTURE2);g.bindBuffer(g.ARRAY_BUFFER,e.buf);g.enableVertexAttribArray(3);
 for(const o of e.all){const q=Math.max(0,Math.min(1,(e.T-o.t0)/o.len)),r=q<1?(1-(1-q)**1.7)*(o.n+o.w*.45):o.n+o.w*.12,dry=Math.min(1,o.old/.30);const k=Math.min(1,dry*1.2);
  g.bufferData(g.ARRAY_BUFFER,o.v,g.STREAM_DRAW);g.vertexAttribPointer(3,4,g.FLOAT,false,0,0);g.uniform4f(l.a,o.n,o.w,r,o.old<.3?.34*dry:.34+(o.old-.3)*.8);g.uniform4f(l.b,o.seed,o.dry,(o.i%3-1)*.07,e.s);
  const mix=(a,b)=>a.map((x,i)=>x+(b[i]-x)*k);g.uniform3f(l.c0,...mix(C.fresh,C.old));g.uniform3f(l.c1,...mix(C.deep,C.olddeep));g.drawArrays(g.TRIANGLE_STRIP,0,o.c)}
 g.disable(g.BLEND);g.bindFramebuffer(g.FRAMEBUFFER,null);g.useProgram(e.main);return{}},
frag:`uniform sampler2D paint;void main(){vec4 p=texture2D(paint,uv);vec3 m=texture2D(M,uv).rgb;m=mix(vec3(7.,9.,10.)/255.,m,smoothstep(.05,.10,m.g));gl_FragColor=vec4(m*(1.-p.a)+p.rgb,1.);}`});
const X=h=>[1,3,5].map(i=>parseInt(h.substr(i,2),16)/255),C={fresh:X('#14d2c6'),deep:X('#078a8a'),old:X('#0a6a6a'),olddeep:X('#064547')};
})();
