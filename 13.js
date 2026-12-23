/* Page 13, Waikiki. The last rocket on Earth is on its way, and it does not burst. It gets thinner, one has to decide whether one still sees it, and then one waits.
   Meanwhile the wind takes the smoke, and with it the sign for heaven. When it is gone, somebody else's rocket goes off, very far away, behind the cloud, and for a second it stands there again.
   The smoke is not blurred and not looped: a net of points remembers where every piece of it came from, and the wind pulls at the net. */
(()=>{
const R=Math.random,rnd=(a,b)=>a+(b-a)*R(),cl=t=>t<0?0:t>1?1:t,sm=t=>{t=cl(t);return t*t*(3-2*t)};
const NX=56,NY=74,N=(NX+1)*(NY+1),LINE=[[[764,1080],[764,690],[705,330],[585,-10]],[[730,1120],[730,760],[790,330],[925,-10]]],SG=[[-20,-6,820],[688,18,930]],NL=150;
let e,g,W,H,L,Z,M,Q,V,src,rib,prA,prB,un,bA,bB,bE,bI,b0,fr=0,P0,AT,wav,wind,acc,D;
const VA='attribute vec4 a;attribute float m;uniform vec2 d;varying vec2 u,p;varying float q;void main(){q=m;p=a.xy;u=a.zw/d;gl_Position=vec4(a.x/d.x*2.-1.,1.-a.y/d.y*2.,0.,1.);}',
FA=`precision highp float;varying vec2 u,p;varying float q;uniform sampler2D S,A,B;uniform vec2 d;uniform float front,back,ero;uniform vec2 lid;uniform vec4 far;
void main(){vec3 s=texture2D(S,p/d).rgb,a=texture2D(A,u).rgb;float b=texture2D(B,u).r;vec2 o=step(abs(u-.5),vec2(.5));
b*=smoothstep(lid.x,lid.y,p.y);float r=length((p-far.xy)*vec2(.8,1.15))/far.z;float k=smoothstep(ero,ero+.30,b)*front*q*smoothstep(lid.x,lid.y,p.y);
vec3 c=s+a*k*o.x*o.y;if(back>.002)c+=back*(b*o.x*o.y*vec3(1.,.94,.85)*(.34+1.25*exp(-r*r*2.4))+vec3(.115,.098,.080)*exp(-r*2.1));
gl_FragColor=vec4(c+(fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))))-.5)*.010,1.);}`,
VB='attribute vec4 a;attribute vec2 c;uniform vec2 d;varying vec4 v;void main(){v=vec4(a.zw,c);gl_Position=vec4(a.x/d.x*2.-1.,1.-a.y/d.y*2.,0.,1.);}',
/* v: across in px, half width in px, light, how fresh */
FB='precision highp float;varying vec4 v;void main(){float x=abs(v.x);float l=clamp(v.y+.5-x,0.,min(1.,v.y*2.));gl_FragColor=vec4((l*mix(vec3(1.,.87,.70),vec3(1.,.95,.84),v.w)+v.w*vec3(1.,.55,.28)*.20*exp(-x*x/18.))*v.z,1.);}';
const mk=(v,f)=>{const P=g.createProgram();for(const[t,s]of[[g.VERTEX_SHADER,v],[g.FRAGMENT_SHADER,f]]){const x=g.createShader(t);g.shaderSource(x,s);g.compileShader(x);if(!g.getShaderParameter(x,g.COMPILE_STATUS))console.error(13,g.getShaderInfoLog(x));g.attachShader(P,x)}g.linkProgram(P);return P};
const bz=(s,k)=>{const q=1-s;return q*q*q*L[0][k]+3*q*q*s*L[1][k]+3*q*s*s*L[2][k]+s*s*s*L[3][k]};
/* the wind: out to sea, and in it eddies of six sizes. Under the top line of the sign it blows only along the line: if anything rose through it, 天, the sky, would be 夫, a husband */
const gust=()=>{const z=Z[2];for(const w of wav)w[2]+=w[4]*.4;for(let i=0;i<N;i++){const x=M0[i*2],y=M0[i*2+1];let a=wind[0]*z,b=wind[1]*z;for(const w of wav){const c=Math.cos(w[0]*x+w[1]*y+w[2])*w[3];a+=c*w[1];b-=c*w[0]}const u=(y-Z[1])/z,k=sm((u-.13)/.24);V[i*2]=a*(.45+.55*k);V[i*2+1]=b<0?b*k:b*(.25+.75*k)}};
let M0;const calm=()=>{const z=Z[2];wav=[.95,.60,.40,.26,.17,.115].map((s,i)=>{const a=rnd(0,6.28),k=6.283/(s*z);return[Math.cos(a)*k,Math.sin(a)*k,rnd(0,6.28),z*.0105*[.55,.75,.95,.95,.8,.6][i]/k*1.4,rnd(-.25,.25)]});wind=[rnd(.006,.012),-rnd(.003,.007)]};
const from=(m,x,y,o,k)=>{const i=Math.max(0,Math.min(NX-1e-3,x/W*NX)),j=Math.max(0,Math.min(NY-1e-3,y/H*NY)),a=i|0,b=j|0,u=x/W*NX-a,v=y/H*NY-b,q=(b*(NX+1)+a)*2,r=q+(NX+1)*2,A=(1-u)*(1-v),B=u*(1-v),C=(1-u)*v,E=u*v;o[k]=m[q]*A+m[q+2]*B+m[r]*C+m[r+2]*E;o[k+1]=m[q+1]*A+m[q+3]*B+m[r+1]*C+m[r+3]*E};
/* what happens, one thing after the other */
const life=function*(){let n=0;for(;;){e.fly=1;if(n){e.h=.10;e.born=e.t;yield()=>e.h>.45}e.blow=1;e.pull=n?rnd(.32,.44):.72;e.thin=n?[5,rnd(18,25)]:[2.6,10.5];yield()=>e.h>1.03;e.fly=0;e.left=e.t;
 yield()=>e.see<.02;yield n?rnd(2.5,6):1.4;e.blow=0;M.set(M0);e.age=0;acc=0;calm();e.see=0;
 e.far=[Z[0]+Z[2]*rnd(.42,.72),Z[1]+Z[2]*rnd(.70,.92)];e.lit=1;e.lt=0;e.come=1;yield n%2?rnd(9,15):7.5;
 if(n%3==1){/* and one more, further off */e.far[0]=Z[0]+Z[2]*rnd(.15,.35);e.lt=0;e.lit=.42;yield rnd(6,10)}
 e.come=0;n++}};
const tick=dt=>{const w=D.w;if(typeof w=='function'){if(!w())return}else if((D.w-=dt)>0)return;D.w=D.g.next().value||0};
const start=x=>{e=x;const w=e.wide?1:0;[W,H]=w?[1600,1120]:[780,1080];L=LINE[w];Z=SG[w];g=[...document.querySelectorAll('#track-13 .move')].pop().getContext('webgl');
 M0=new Float32Array(N*2);for(let j=0,k=0;j<=NY;j++)for(let i=0;i<=NX;i++,k+=2){M0[k]=i/NX*W;M0[k+1]=j/NY*H}M=new Float32Array(M0);Q=new Float32Array(N*2);V=new Float32Array(N*2);src=new Float32Array(N*5);rib=new Float32Array((NL+1)*2*6);
 const I=new Uint16Array(NX*NY*6);for(let j=0,k=0;j<NY;j++)for(let i=0;i<NX;i++){const a=j*(NX+1)+i,b=a+NX+1;I.set([a,a+1,b,b,a+1,b+1],k);k+=6}
 calm();acc=0;Object.assign(e,{h:.58,born:-9,left:0,fly:1,blow:0,pull:1,age:0,see:1,come:0,lit:0,lt:9,far:[Z[0]+Z[2]*.55,Z[1]+Z[2]*.8]});
 P0=g.getParameter(g.CURRENT_PROGRAM);prA=mk(VA,FA);prB=mk(VB,FB);bA=g.createBuffer();bB=g.createBuffer();bI=g.createBuffer();b0=g.createBuffer();g.bindBuffer(g.ELEMENT_ARRAY_BUFFER,bI);g.bufferData(g.ELEMENT_ARRAY_BUFFER,I,g.STATIC_DRAW);
 g.bindBuffer(g.ARRAY_BUFFER,b0);g.bufferData(g.ARRAY_BUFFER,new Float32Array(6),g.STATIC_DRAW);
 g.useProgram(prA);['S','A','B'].forEach((k,i)=>g.uniform1i(g.getUniformLocation(prA,k),i));g.useProgram(P0);AT=[g.getAttribLocation(prA,'a'),g.getAttribLocation(prA,'m'),g.getAttribLocation(prB,'a'),g.getAttribLocation(prB,'c'),g.getAttribLocation(P0,'p')];un={};fr=0;D={g:life(),w:0};gust()};
const step=()=>{const dt=e.dt;tick(dt);
 if(e.fly)e.h+=dt*(.074*(1.16-e.h)+.010);
 if(e.blow){e.age+=dt;const p=e.pull*sm(e.age/6);acc+=dt*p;if(acc>=.4){net(.4);M.set(Q);acc-=.4;gust()}}
 /* it thins as it goes; by the time one notices, it is gone */
 if(e.come)e.see=Math.min(1,e.see+dt*.34);else if(e.blow){e.see=1-sm((e.age-e.thin[0])/e.thin[1])}
 e.lt+=dt};
const net=t=>{for(let i=0;i<N*2;i+=2)from(M,M0[i]-V[i]*t,M0[i+1]-V[i+1]*t,Q,i)};
const U=(P,k)=>{const n=k+(P===prA?1:2);return n in un?un[n]:(un[n]=g.getUniformLocation(P,k))};
const o2=[0,0];
/* place.js draws one triangle after this: it gets a buffer full of zeros, so it draws nothing */
const uniforms=()=>{net(acc);
 /* where the wind has pulled it long, it is thin */const r=NX*2+2,sx=NX/W,sy=NY/H;for(let i=0,k=0;i<N*2;i+=2,k+=5){src[k]=M0[i];src[k+1]=M0[i+1];src[k+2]=Q[i];src[k+3]=Q[i+1];const a=i+2<N*2&&(i/2+1)%(NX+1)?i:i-2,b=i+r<N*2?i:i-r,p=(Q[a+2]-Q[a])*sx,q=(Q[a+3]-Q[a+1])*sx,u=(Q[b+r]-Q[b])*sy,v=(Q[b+r+1]-Q[b+1])*sy;src[k+4]=1/(1+.30*Math.max(0,p*p+q*q+u*u+v*v-2.2))}
 const t=e.lt,back=e.lit*sm(t/.38)*(t<.38?1:Math.exp(-(t-.38)/.95))*(1-.16*Math.max(0,Math.sin(t*23)*Math.sin(t*9.1))*sm((t-.2)/.3)*Math.exp(-t));e.back=back;
 g.useProgram(prA);for(let i=0;i<4;i++)g.disableVertexAttribArray(i);g.bindBuffer(g.ARRAY_BUFFER,bA);g.bufferData(g.ARRAY_BUFFER,src,g.DYNAMIC_DRAW);const a=AT[0];g.enableVertexAttribArray(a);g.vertexAttribPointer(a,4,g.FLOAT,false,20,0);const m=AT[1];g.enableVertexAttribArray(m);g.vertexAttribPointer(m,1,g.FLOAT,false,20,16);g.bindBuffer(g.ELEMENT_ARRAY_BUFFER,bI);
 g.uniform2f(U(prA,'d'),W,H);g.uniform1f(U(prA,'front'),e.see);g.uniform2f(U(prA,'lid'),Z[1]+Z[2]*.020,Z[1]+Z[2]*.058);g.uniform1f(U(prA,'back'),back);g.uniform1f(U(prA,'ero'),-.30+.62*(1-e.see));g.uniform4f(U(prA,'far'),e.far[0],e.far[1],Z[2]*.62,1);g.drawElements(g.TRIANGLES,NX*NY*6,g.UNSIGNED_SHORT,0);g.disableVertexAttribArray(a);g.disableVertexAttribArray(m);
 ribbon();g.enable(g.BLEND);g.blendFunc(g.ONE,g.ONE);g.useProgram(prB);g.bindBuffer(g.ARRAY_BUFFER,bB);g.bufferData(g.ARRAY_BUFFER,rib,g.DYNAMIC_DRAW);const b=AT[2],c=AT[3];g.enableVertexAttribArray(b);g.enableVertexAttribArray(c);g.vertexAttribPointer(b,4,g.FLOAT,false,24,0);g.vertexAttribPointer(c,2,g.FLOAT,false,24,16);g.uniform2f(U(prB,'d'),W,H);g.drawArrays(g.TRIANGLE_STRIP,0,(NL+1)*2);g.disableVertexAttribArray(b);g.disableVertexAttribArray(c);g.disable(g.BLEND);
 g.useProgram(P0);g.bindBuffer(g.ARRAY_BUFFER,b0);const p=AT[4];g.enableVertexAttribArray(p);g.vertexAttribPointer(p,2,g.FLOAT,false,0,0);return{}};
/* the line: thick at the foot, at the top so thin that one has to decide. what the rocket has left behind cools and drifts */
const ribbon=()=>{const h=Math.min(1.03,e.h),wide=e.wide?1.16:1,gone=e.fly?0:e.blow?sm((e.t-e.left)/4.2):1;for(let i=0,k=0;i<=NL;i++){const s=i/NL*h,x=bz(s,0),y=bz(s,1),x1=bz(s+.004,0)-x,y1=bz(s+.004,1)-y,l=Math.hypot(x1,y1),nx=-y1/l,ny=x1/l;
 const w=.45+4.35*Math.pow(1-cl(s),1.25),old=(h-s)/.05,fresh=Math.exp(-old/.9)*(e.fly?1:0);
 /* it was there before the wind: the older a piece, the further it went */let dx=0,dy=0;if(e.blow&&s>.12){from(Q,x,y,o2,0);const q=sm((s-.12)/.25)*cl(old/12)*.12;dx=-(o2[0]-x)*q;dy=-(o2[1]-y)*q}
 const rest=1-sm((s-.02)/.26),li=(1-.86*sm((s-.30)/.66))*(rest+(1-rest)*(1-gone)*(.62+.38*Math.exp(-old/3))),hw=w*wide/2,z=hw+7;
 const hd=e.fly?Math.exp(-Math.pow((h-s)/.0035,2))*(1-.72*sm((h-.45)/.5)):0,ww=hw+hd*1.1;
 for(const v of[-z,z]){rib[k++]=x+dx+nx*v;rib[k++]=y+dy+ny*v;rib[k++]=v;rib[k++]=ww;rib[k++]=Math.max(li,hd);rib[k++]=Math.max(hd,fresh*.25*(1-.7*s))}}};
place(13,{size:[[780,1080],[1600,1120]],max:[780,1200],pics:{S:['13-s-p.webp','13-s-d.webp'],A:['13-m-p.webp','13-m-d.webp'],B:['13-l-p.webp','13-l-d.webp']},start,step,uniforms,frag:'void main(){gl_FragColor=vec4(texture2D(S,uv).r+texture2D(A,uv).r+texture2D(B,uv).r+res.x*0.+t*0.);}'});
})();
