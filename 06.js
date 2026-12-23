/* Page 06, Bassiani. Somebody is holding a star. It hovers, it slips, it is caught, two tenths of a second before it goes out. The wall has nothing else to see by. */
// While the track plays, the star slips where the hum almost goes out, and is caught on the beat on which it is held: beats 172, 320, 504, each time more slowly.
// star06.attach(audio, second at which this track begins in the file); or give the audio element data-track="6"
window.star06=Object.assign(window.star06||{a:document.querySelector('audio[data-track="6"]'),s:0},{attach(a,s=0){this.a=a;this.s=s},HELD:[[172,.62],[320,.95],[504,1.4]]});
place(6,{size:[[780,980],[1600,1120]],max:[780,1200],pics:{A:['06-1-p.webp','06-1-d.webp'],B:['06-2-p.webp','06-2-d.webp'],C:['06-3-p.webp','06-3-d.webp']},
start(e){Object.assign(e,{c:e.wide?[502.6,414.3,830]:[444.5,305.5,690],sx:0,sy:0,vx:0,vy:0,p:1,next:3.2,slip:0,ax:0,ay:0,D:.62,m:-1})},
step(e){const t=e.t;let tx=.022*Math.sin(t*.9)+.014*Math.sin(t*2.3+1),ty=.018*Math.sin(t*.7+2)+.010*Math.sin(t*3.1);
 const M=window.star06,pl=M.a&&!M.a.paused&&!M.a.ended,m=pl?M.a.currentTime-M.s:-1,fall=(D,hard)=>{e.slip=t;e.D=D;const a=Math.random()*6.28;e.ax=Math.cos(a);e.ay=Math.sin(a)*.8;e.hard=hard};
 if(m>=0){let near=false;for(const[b,D]of M.HELD){const at=b*60/129-D;if(m>at-9&&m<at+4)near=true;if(e.m>=0&&e.m<at&&m>=at&&m-e.m<.6)fall(D,true)}if(near&&!e.slip)e.next=Math.max(e.next,t+1)}e.m=m;
 if(!e.slip&&t>e.next)fall(.62,m<0&&Math.random()<.34)
 if(e.slip){const z=.62/e.D,q=(t-e.slip)*z;if(q<.62){const k=q*q*2.6*(e.hard?1.25:1);e.vx+=e.ax*k*e.dt*2.4*z*z;e.vy+=e.ay*k*e.dt*2.4*z*z;e.p+=((e.hard?.10:.55)-e.p)*Math.min(1,e.dt*z*(q>.3?9:2))}else{e.slip=0;e.next=t+4.5+5*Math.random()}}
 if(!e.slip){e.vx+=((tx-e.sx)*90-e.vx*9)*e.dt;e.vy+=((ty-e.sy)*90-e.vy*9)*e.dt;e.p+=(1+.05*Math.sin(t*11)*Math.sin(t*1.7)-e.p)*Math.min(1,e.dt*7)}
 e.sx+=e.vx*e.dt;e.sy+=e.vy*e.dt},
uniforms:e=>({star:[e.c[0]+e.sx*e.c[2],e.c[1]+e.sy*e.c[2],e.c[2]],off:[e.sx,e.sy],pw:e.p,dim:e.wide?[1600,1120]:[780,980]}),
frag:`uniform vec3 star;uniform vec2 off,dim;uniform float pw;
vec3 lin(sampler2D s){vec3 c=min(texture2D(s,uv).rgb,vec3(.996));return -log(1.-c);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);vec4 h=fract(sin(vec4(dot(i,vec2(127.1,311.7)),dot(i+vec2(1,0),vec2(127.1,311.7)),dot(i+vec2(0,1),vec2(127.1,311.7)),dot(i+1.,vec2(127.1,311.7))))*43758.55);return mix(mix(h.x,h.y,f.x),mix(h.z,h.w,f.x),f.y);}
void main(){vec2 a=vec2(-.085,-.03),b=vec2(.085,-.045),c=vec2(0.,.095);float d=(b.y-c.y)*(a.x-c.x)+(c.x-b.x)*(a.y-c.y);float u=((b.y-c.y)*(off.x-c.x)+(c.x-b.x)*(off.y-c.y))/d,v=((c.y-a.y)*(off.x-c.x)+(a.x-c.x)*(off.y-c.y))/d;vec3 w=max(vec3(u,v,1.-u-v),0.);w/=w.x+w.y+w.z;
vec3 l=(lin(A)*w.x+lin(B)*w.y+lin(C)*w.z)*pw;vec2 p=uv*dim;float R=star.z*.040*(.55+.45*pw);float r=length(p-star.xy)*(1.+.22*(n(p/star.z*17.+t*vec2(.7,-1.1))-.5));
l+=exp(-pow(r/(R*2.4),1.1))*4.4*pw*vec3(1.,.97,.9);l=mix(l,vec3(9.),smoothstep(1.4,.7,r/R)*smoothstep(.02,.3,pw));gl_FragColor=vec4(1.-exp(-l)+(n(gl_FragCoord.xy*1.7+t*60.)-.5)*.012,1.);}`});

/* The opening of the track in the movie (the owner, 23 December 2026: "can we have fusion fire burn through the intro graphics?"): the star sets fire to its sign. First the strokes
   burn out and the film is seen through the sign, then the wall, and on the beat on which the film begins nothing of the wall is left. 06-b: when the fire reaches a point. fusion fire */
{const tr=document.querySelector('.st-scene #track-6'),wall=tr&&tr.querySelector('.wall'),film=tr&&tr.parentNode.querySelector('video');
if(wall&&film&&!tr.querySelector('.burn')){const cv=document.createElement('canvas');cv.className='burn';cv.setAttribute('aria-hidden','true');wall.after(cv);
const g=cv.getContext('webgl',{alpha:true,antialias:false,premultipliedAlpha:true,powerPreference:'low-power'}),wide=matchMedia('(min-width:861px) and (min-height:521px),(min-width:961px)').matches,img=new Image();
const VS='attribute vec2 p;varying vec2 uv;void main(){uv=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}',FS=`precision highp float;varying vec2 uv;uniform sampler2D M,F;uniform vec4 V,C;uniform vec4 B;uniform float t;
float tx(vec2 c){vec4 q=texture2D(M,(c+.5)/C.xy);return(q.r*255.*256.+q.g*255.)/65535.;}
float when(vec2 p){vec2 g=clamp(p/6.-.5,vec2(0.),C.xy-1.001),i=floor(g),f=g-i;return mix(mix(tx(i),tx(i+vec2(1,0)),f.x),mix(tx(i+vec2(0,1)),tx(i+1.),f.x),f.y);}
float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+1.),f.x),f.y);}
float fb(vec2 p){return ns(p)*.5+ns(p*2.1+3.7)*.27+ns(p*4.3+9.1)*.15+ns(p*8.7+1.3)*.08;}
float front(vec2 p){return (B.x-when(p))/.00029+(fb(p/85.)-.5)*95.*B.w+(fb(p/22.)-.5)*22.;}       // in picture pixels: above nought it has burned
void main(){vec2 p=uv*V.xy;float e=front(p),k=B.y;
float fl=0.;float dz=h2(floor(p*.7)+floor(t*24.));for(int i=1;i<11;i++){float a=(float(i)-dz)*.75;vec2 q=p+vec2((fb(vec2(p.x/40.,p.y/70.+t*3.2))-.5)*a*9.,a*(11.+7.*k));float f=front(q);fl=max(fl,smoothstep(-6.,5.,f)*(1.-smoothstep(16.,48.,f))*(1.-a/7.5));} // tongues over the edge
fl*=.55+.9*fb(vec2(p.x/26.,p.y/44.+t*4.5));
float edge=smoothstep(-9.,2.,e)*(1.-smoothstep(6.,38.+22.*k,e)),heat=smoothstep(-70.-50.*k,0.,e)*(1.-smoothstep(0.,60.,e)),open=smoothstep(4.,24.,e);
float w=clamp(edge*1.15+fl,0.,1.6);vec3 fire=mix(vec3(.55,.08,.75),vec3(1.,.3,.05),smoothstep(.05,.45,w));fire=mix(fire,vec3(1.,.74,.28),smoothstep(.4,.85,w));fire=mix(fire,vec3(1.,.98,.95),smoothstep(.85,1.25,w));
vec2 f=(uv-.5)*V.zw+.5+vec2(fb(p/30.+vec2(0.,t*2.))-.5,fb(p/30.+vec2(7.,t*2.))-.5)*.03*(1.-smoothstep(20.,160.,e));vec3 film=texture2D(F,f).rgb;
film+=vec3(1.,.45,.15)*exp(-max(e,0.)/70.)*(.35+.4*k);
vec2 c=p/46.+vec2(sin(p.y/90.+t)*.4,t*2.6),id=floor(c);float r=h2(id),sp=step(.93,r)*smoothstep(.16,.02,length(fract(c)-.5-.25*vec2(sin(t*5.+r*40.),cos(t*4.+r*30.))))*smoothstep(-330.,-20.,e)*(1.-smoothstep(40.,260.,e)); // sparks
float a=max(open,clamp(w*1.4,0.,1.));vec3 o=mix(fire*min(1.,w*1.3),film+fire*w*.6,open);
o+=heat*vec3(.8,.28,.12)*(.35+.5*k)*(1.-open);a=max(a,heat*.35*(1.-open));o+=sp*vec3(1.,.7,.35);a=max(a,sp);
gl_FragColor=vec4(o,clamp(a,0.,1.))*B.z;}`;
if(g){const sh=(y,s)=>{const x=g.createShader(y);g.shaderSource(x,s);g.compileShader(x);if(!g.getShaderParameter(x,g.COMPILE_STATUS))console.error('burn',g.getShaderInfoLog(x));return x},P=g.createProgram();
g.attachShader(P,sh(g.VERTEX_SHADER,VS));g.attachShader(P,sh(g.FRAGMENT_SHADER,FS));g.linkProgram(P);g.useProgram(P);g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),g.STATIC_DRAW);
const at=g.getAttribLocation(P,'p');g.enableVertexAttribArray(at);g.vertexAttribPointer(at,2,g.FLOAT,false,0,0);const u=(n,...v)=>g['uniform'+v.length+'f'](g.getUniformLocation(P,n),...v);
const tex=(i,n,f)=>{g.activeTexture(g.TEXTURE0+i);g.bindTexture(g.TEXTURE_2D,g.createTexture());for(const[q,v]of[[g.TEXTURE_MIN_FILTER,f],[g.TEXTURE_MAG_FILTER,f],[g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE],[g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE]])g.texParameteri(g.TEXTURE_2D,q,v);g.uniform1i(g.getUniformLocation(P,n),i)};
tex(0,'M',g.NEAREST);tex(1,'F',g.LINEAR);const size=wide?[1600,1120]:[780,980],sign=wide?[840,870]:[700,680];let ready=false,run=0;const words=tr.querySelector('.wt-name');const t0=performance.now();
img.onload=()=>{g.activeTexture(g.TEXTURE0);g.pixelStorei(g.UNPACK_COLORSPACE_CONVERSION_WEBGL,g.NONE);g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,img);ready=true};img.src=(wall.dataset.art||'/assets/night/art/')+(wide?'06-b-d.png':'06-b-p.png');
const frame=()=>{if(!cv.isConnected){const x=g.getExtension('WEBGL_lose_context');x&&x.loseContext();return}run=(window.signFrame||requestAnimationFrame)(frame);
 const n=window.night,a=n&&n.data&&n.data().tracks[5];if(!a||!ready)return;const b=(n.place()-a.at)*129/60;if(!(b>0&&b<37)||film.readyState<2){if(cv.dataset.on){g.clear(g.COLOR_BUFFER_BIT);delete cv.dataset.on}return}cv.dataset.on=1;
 const W=innerWidth,H=innerHeight,k=Math.min(1,1280/Math.max(W,H))*Math.min(1.25,devicePixelRatio||1),cw=Math.round(W*k),ch=Math.round(H*k);if(cv.width!==cw||cv.height!==ch){cv.width=cw;cv.height=ch;g.viewport(0,0,cw,ch)}
 const m=wall.querySelector('canvas,img'),r=(m||wall).getBoundingClientRect(),z=size[0]/r.width,VW=W*z,VH=H*z,far=Math.hypot(Math.max(0,VW-sign[0]),Math.max(0,VH-sign[1]))+90;
 words&&words.classList.toggle('burnt',b>24);
 const i=Math.floor(b),f=b-i,kick=Math.exp(-f*3.4),go=b<3?.0:b<15?.25*Math.pow((b-3)/12,1.15):b<17?.25:b<31.4?.29+(.00029*far+.012)*Math.pow((b-17)/14.4,1.7):2;
 const q=(W/H)/(film.videoWidth/film.videoHeight);g.activeTexture(g.TEXTURE1);g.pixelStorei(g.UNPACK_COLORSPACE_CONVERSION_WEBGL,g.BROWSER_DEFAULT_WEBGL);try{g.texImage2D(g.TEXTURE_2D,0,g.RGB,g.RGB,g.UNSIGNED_BYTE,film)}catch(x){return}
 u('V',VW,VH,q>1?1:q,q>1?1/q:1);u('C',...(wide?[450,200]:[143,316]),0,0);u('B',go+.004*kick*(b>3?1:0),kick,Math.min(1,b/1.5),Math.min(1,.25+b/20));u('t',(performance.now()-t0)/1e3);g.drawArrays(g.TRIANGLES,0,3)};
frame()}}}
