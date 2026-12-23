/* Page 05, Hilltop. The place is flat, the sign lies on the ground like the only hill there is. Then it gets up, for two seconds and a half it stands and you can read it, and it simply goes on growing:
   too big for the picture, strokes, then red. The red runs out. Yellow, nothing, and far up the small perfect one. A pause, and it explains it to us again, more slowly. */
place(5,{size:[[780,1000],[1600,1120]],max:[780,1200],pics:{F:['05-f-p.webp','05-f-d.webp'],M:['05-m.webp','05-m.webp']},
start(e){Object.assign(e,e.wide?{G:[752,800,708],h0:160,h1:668,w1:800,zm:18,T:[1240,54,52],mid:1156,cut:719}:{G:[20,740,384],h0:104,h1:350,w1:440,zm:30,T:[470,44,44],mid:390,cut:-1});
 Object.assign(e,{H:e.h0,W:e.G[1],z:1,D:-99,ty:e.T[1],mode:'lie',at:e.t,wait:2.2,slow:1,n:0})},
step(e){const q=e.t-e.at,u=Math.min(1,q/e.wait),sm=x=>x*x*(3-2*x),L=Math.log,k=e.slow,next=(m,w)=>{e.mode=m;e.at=e.t;e.wait=w};
 if(e.mode==='lie'){e.H=e.h0;e.W=e.G[1];e.z=1;e.D=-99;e.ty=e.T[1];if(u>=1)next('up',3.6*k)}
 else if(e.mode==='up'){e.H=Math.exp(L(e.h0)+(L(e.h1)-L(e.h0))*sm(u));e.W=e.G[1]+(e.w1-e.G[1])*sm(u);if(u>=1)next('there',2.4*Math.sqrt(k))} // now you could read it
 else if(e.mode==='there'){e.H=e.h1*(1+.02*u*u*u*u);if(u>=1)next('grow',5.4*k)}
 else if(e.mode==='grow'){e.H=e.h1*1.02;e.z=Math.exp(L(e.zm)*(.35*u*u+.65*Math.pow(u,1.35)));if(u>=1)next('red',.9+.5*Math.random())}
 else if(e.mode==='red'){e.D=e.G[2]+60;if(u>=1)next('out',.44)}
 else if(e.mode==='out'){e.D=(e.G[2]+60)*(1-Math.pow(u,1.7))-8*u;e.ty=e.T[1];if(u>=1){e.D=0;e.n++;e.slow=e.n<4?[1.45,2,2.7][e.n-1]:1.3+2*Math.random();next('empty',2+1.4*Math.random())}}
 else{e.D=-8;if(u>=1)next('lie',2.6+2*Math.random())}
 if(e.mode==='up'||e.mode==='there'||e.mode==='grow')e.ty=Math.min(e.ty,e.G[2]-e.H*e.z-e.T[2]-26)}, // never reached
uniforms(e){const a=Math.log(e.z)/Math.log(e.zm),c=e.G[0]+.6808*e.G[1];return{dim:e.wide?[1600,1120]:[780,1000],G:[c+(e.mid-c)*a*a*(3-2*a),e.W*e.z,e.G[2],e.H*e.z],T:[e.T[0],Math.max(-90,e.ty),e.T[2]],K:[e.D,1.5*e.z,.30*Math.min(1,a*1.7),e.cut]}},
frag:`uniform vec2 dim;uniform vec4 G,K;uniform vec3 T;
float s(float x,float y){return texture2D(M,vec2(x,clamp(1.-y,.0005,.9995)*.90698)).r;}
void main(){vec2 p=uv*dim;vec3 c=texture2D(F,uv).rgb;float h=G.z-p.y,m=0.,b=max(clamp((h+30.)/40.,0.,1.),smoothstep(.24,.32,c.g));
if(K.x>-50.){m=clamp(K.x-h+3.*sin(p.x*.021)+2.*sin(p.x*.083+1.)+1.3*sin(p.x*.31)+.5,0.,1.)*step(1.,K.x)*b;}
else{float q=h/G.w,x=(p.x-G.x)/G.y+.6808;if(q<1.&&h>-30.&&x>0.&&x<1.){float d=.25*max(1./G.w,1./780.),w=.5*max(0.,1./780.-1./G.y);
 m=(s(x-w,q-1.5*d)+s(x+w,q-.5*d)+s(x-w,q+.5*d)+s(x+w,q+1.5*d))*.25;m=clamp((m-.5+K.z)*K.y+.5,0.,1.)*b;}}
if(p.x<K.w)m*=smoothstep(.25,.5,c.g);
vec2 z=(p-T.xy)/T.z;if(z.x>0.&&z.x<1.&&z.y>0.&&z.y<1.)m=max(m,texture2D(M,vec2((8.+60.*z.x)/780.,(790.+60.*z.y)/860.)).r);
gl_FragColor=vec4(mix(c,vec3(.710,.208,.102),m)+(fract(sin(dot(floor(p),vec2(12.99,78.23)))*43758.5)-.5)*.014,1.);}`});
