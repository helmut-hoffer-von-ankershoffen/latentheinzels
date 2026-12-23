/* Page 01, Kiritimati. The sea comes up over the sign and goes back. The half a heel has dug is softer afterwards, after the second time almost gone; the exact half stands. Then somebody digs the soft half again, a little differently.
   Nobody is seen. Whoever is there stops as soon as the reader moves. */
(()=>{const wall=document.querySelector('#track-1 .wall');if(!wall)return;const R=(a,b)=>a+(b-a)*Math.random(),N=64,sm=t=>(t=Math.max(0,Math.min(1,t)),t*t*(3-2*t));
let gl,noise,line,buf=new Uint8Array(N*4);
const field=()=>{const n=256,o=new Uint8Array(n*n*4),v=(g,s)=>{let r=s;const q=new Float32Array(g*g);for(let i=0;i<g*g;i++){r=(r*16807)%2147483647;q[i]=r/2147483647}return(x,y)=>{const X=x*g/n,Y=y*g/n,i=X|0,j=Y|0;let a=X-i,b=Y-j;a=a*a*(3-2*a);b=b*b*(3-2*b);const k=(i+1)%g,l=(j+1)%g;return(q[j*g+i]*(1-a)+q[j*g+k]*a)*(1-b)+(q[l*g+i]*(1-a)+q[l*g+k]*a)*b}};
 const a=v(8,11),b=v(16,23),c=v(32,37),d=v(64,41),e=v(128,53);for(let y=0;y<n;y++)for(let x=0;x<n;x++){const i=(y*n+x)*4;o[i]=255*(.62*a(x,y)+.38*b(x,y));o[i+1]=255*(.6*b(x,y)+.4*c(x,y));o[i+2]=255*(.45*c(x,y)+.35*d(x,y)+.2*e(x,y));o[i+3]=255}return o};
const tex=(unit,w,h,data,wrap)=>{const T=gl.createTexture();gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(gl.TEXTURE_2D,T);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,data);for(const[q,v]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,wrap],[gl.TEXTURE_WRAP_T,wrap]])gl.texParameteri(gl.TEXTURE_2D,q,v);return T};
// what happens, in order; states of the soft half: -1 painted, 0 1 worn, 2 dug again, 3 worn. w: a wave (how far, from which state to which), d: somebody digs, p: nothing
const ACT=[['p',.5],['w',.17],['p',.3],['w',1,-1,0],['p',4],['w',1.03,0,1],['p',2.2],['d',2,1],['p',5],['w',.45],['p',3],['w',1,2,3],['p',6],['w',1.04,3,1],['p',3.5],['w',.22],['p',2],['d',-1,0],['p',7]];
let S=null;
// two pictures nobody has to load: ripples, and the edge of the water. made as soon as the canvas hangs in the page
const setup=()=>{const c=wall.querySelector('.move');gl=c&&c.getContext('webgl');if(!gl)return;const pr=gl.getParameter(gl.CURRENT_PROGRAM);noise=tex(5,256,256,field(),gl.REPEAT);line=tex(6,N,1,buf,gl.CLAMP_TO_EDGE);gl.uniform1i(gl.getUniformLocation(pr,'N'),5);gl.uniform1i(gl.getUniformLocation(pr,'F'),6)};
const enter=(e,i)=>{const s=S,a=ACT[i%ACT.length];s.i=i;s.a=a;s.t=e.t;s.first=i<ACT.length;const j=s.first&&i<5?1:R(.85,1.25);if(a[0]=='p')s.len=a[1]*j;
 if(a[0]=='w'){s.from=a.length>2?a[2]:s.st;s.to=a.length>2?a[3]:s.st;s.up=1+1.5*Math.min(1,a[1]);s.down=1.4+3.2*Math.min(1,a[1]);s.far=a[1]*(a.length>2?1:R(.8,1.25));s.ph=[R(0,9),R(0,9),R(0,9),R(0,9)];s.max.fill(-9)}
 if(a[0]=='d'){s.from=s.st;s.to=a[1];s.path=a[2];s.dig=0;s.lag=-.05;s.wait=0}};
place(1,{size:[[780,1080],[1600,1120]],max:[780,1200],pics:{P:['01-p.webp','01-d.webp'],S:['01-s-p.webp','01-s-d.webp'],M:['01-m-p.webp','01-m-d.webp']},
start(e){gl=null;
 S={st:-1,from:-1,to:-1,path:0,dig:0,lag:0,er:0,U:-200,wet:0,max:new Float32Array(N).fill(-9)};e.t=0;enter(e,0)},
step(e){const s=S,a=s.a,q=e.t-s.t;s.wet=Math.max(0,s.wet-e.dt*(s.U>0?0:.085));
 if(a[0]=='p'){if(q>s.len)enter(e,s.i+1)}
 else if(a[0]=='w'){const L=(e.wide?868:850)*s.far,b=q-s.up;let k;if(b<0){k=1-Math.pow(1-q/s.up,2.1);s.er=0;s.wet=Math.max(s.wet,.001)}else{k=1-Math.pow(b/s.down,1.7);s.er=sm(b/.9+.25)}s.U=-60+(L+60)*k;s.k=k;if(b>=0&&b<.1)s.wet=1;
  if(b>s.down){s.st=s.to;s.from=s.to;s.er=0;s.U=-200;enter(e,s.i+1)}}
 else{ // somebody digs, and stops when the reader moves
  s.hold=e.still>.7?Math.min(1,(s.hold||0)+e.dt*1.6):Math.max(0,(s.hold||0)-e.dt*7);const d=s.dig,gap=d>.375&&d<.46;s.wait+=e.dt;const push=.16+.84*Math.pow(Math.abs(Math.sin(s.wait*(d<.4?2.1:1.75)+.4)),1.5);
  s.dig=Math.min(1.05,d+e.dt*s.hold*(gap?.075:(d<.4?.26:.185)*push));s.lag+=Math.max(0,(s.dig-.012-s.lag))*Math.min(1,e.dt*.62)+(s.dig>=1.05?e.dt*.06:0);if(s.lag>1.24){s.st=s.to;s.from=s.to;s.dig=0;enter(e,s.i+1)}}},
uniforms(e){const s=S,p=s.ph||[0,0,0,0],A=(30+44*Math.min(1,s.far||0))*(e.wide?.6:1);
 for(let i=0;i<N;i++){const v=i/(N-1)*9.5,arc=x=>1-Math.abs(Math.sin(x))*1.7,o=s.U<=-60?0:(A*(arc(v*.42+p[0]+e.t*.02)*.55+arc(v*.83+p[1]-e.t*.03)*.32+Math.sin(v*2.3+p[2]+e.t*.2)*.10+Math.sin(v*5.1+p[3])*.05))*Math.min(1,Math.max(0,(s.U+60)/200));s.o=o;const f=s.U-o;if(f>s.max[i])s.max[i]=f;buf[i*4]=128+Math.max(-127,Math.min(127,o));buf[i*4+1]=0}
 let hi=-9;for(const m of s.max)if(m>hi)hi=m;s.hi=hi;for(let i=0;i<N;i++)buf[i*4+1]=128+Math.max(-127,Math.min(127,s.max[i]-hi+100));
 if(!gl)setup();if(gl){gl.activeTexture(gl.TEXTURE6);gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,N,1,gl.RGBA,gl.UNSIGNED_BYTE,buf)}
 return{dim:e.wide?[1600,1120]:[780,1080],box:e.wide?[700,0,344,1000]:[0,0,300,700],foot:e.wide?940:660,side:e.wide?1:0,U:Math.max(-60,s.U),X:s.hi-100,wet:s.wet,er:s.er,sa:s.from,sb:s.to,pth:s.path,dig:s.a[0]=='d'?s.dig:-1,lag:s.lag}},
frag:`uniform vec2 dim;uniform vec4 box;uniform float foot,side,U,X,wet,er,sa,sb,pth,dig,lag;uniform sampler2D N,F;
vec3 sea(float v){return vec3(.102,.235,.886)*(1.10-.42*v);}
vec3 soft(float i,vec2 q,vec2 b){return i<0.?texture2D(P,b).rgb:texture2D(S,vec2((i+clamp(q.x,.004,.996))*.25,q.y)).rgb;}
// never more than six pictures are read for one pixel
void main(){vec2 p=uv*dim;float y=p.y/foot;
 // from where the sea comes: on the phone from the top, a little from the right; on the desktop from the right
 vec2 q=side>.5?vec2(dim.x-p.x,p.y):vec2(p.y+(dim.x-p.x)*.22,p.x);vec4 l=texture2D(F,vec2(q.y/dim.y,.5));
 vec3 n=texture2D(N,vec2(q.y*(1.+.5*side),q.x-U*.5)/vec2(1050.,170.)+t*vec2(.007,-.015)).rgb;float d=U-(l.r*255.-128.)-q.x+(n.b-.5)*9.,on=smoothstep(-.8,.8,d);
 float cover=on*(.34+.66*smoothstep(0.,150.,d+(n.g-.5)*60.));vec2 b=uv+(n.gb-.5)*cover*.013;vec2 r=(b*dim-box.xy)/box.zw;bool in_=r.x>0.&&r.y>0.&&r.x<1.&&r.y<1.;float dug=0.;vec3 c;
 if(!in_)c=texture2D(P,b).rgb;
 else{c=soft(sa,r,b);float rand_=max(smoothstep(.97,1.,r.x),smoothstep(.98,1.,r.y));
  if(rand_>0.)c=mix(c,texture2D(P,b).rgb,rand_);
  else if(dig>=0.){vec2 m=texture2D(M,vec2((pth+clamp(r.x,.01,.99))*.5,r.y)).rg;vec3 h=soft(sb,r,b);float T=m.x,D=m.y;
   float w=smoothstep(.02,.12,D),fill=smoothstep(-.10,.06,D-1.+clamp((lag-T)*5.,0.,1.12)),press=smoothstep(.035,.0,abs(T-dig-.012))*w*step(dig,1.),o=smoothstep(.004,-.004,T-dig);
   h=mix(h,h*.09+vec3(.008,.014,.045)*(.6+n.b),w*(1.-fill));dug=o*smoothstep(.0,.05,D);c=mix(c,h,o)*(1.-.72*press);}
  else if(er>0.)c=mix(c,soft(sb,r,b),er);}
 float lum=smoothstep(.30,.55,c.b);c*=1.+lum*(1.-cover)*(n.r-.5)*.26*smoothstep(0.,2.,t); // the water in the furrows breathes
 // what the last wave has left: the sand is a mirror, and dries in patches
 vec3 sky=sea(y);if(wet>0.){vec3 z=texture2D(N,p/vec2(700.,420.)).rgb;float m=l.g*255.-128.+X,was=smoothstep(-3.,16.,m-q.x+(z.b-.5)*22.)*wet,film=smoothstep(.0,.13,was*1.12-z.r*.80-z.b*.14)*(1.-dug);c=mix(c,max(c,sky*(.26+.30*n.r)),film*(1.-on));}
 // the sea itself: no foam, no line; one sees its edge only because the blue changes
 c=mix(c,sky*(.93+((n.r-.5)*.24+(n.g-.5)*.26)*(1.-.4*side)),cover*.94);gl_FragColor=vec4(c,1.);}`})})();
