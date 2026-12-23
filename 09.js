/* Page 09, fabric. Two wet colours would like to, and do not know how. They come nearer, stop, go to the same side, bump, draw back. A long nothing. Then one of them comes, very slowly,
   and where they touch the third colour runs along the hairs of the brush into both. It never gets to the end. Whoever moves (scrolls, touches) catches them at it: they wait until nobody seems to look. */
(()=>{const wall=document.querySelector('#track-9 .wall');if(!wall||wall.wet)return;/* started twice: the first goes on. a copy of the wall does not have this mark */wall.wet=1;for(const c of wall.querySelectorAll('.move'))c.remove();
const R=(a,b)=>a+(b-a)*Math.random();
/* the script: [what, seconds, mouth leans, "do not" leans, both sideways, run of the third colour px, haste of the bodies, haste of the colour] ; 1 = one full lean towards the other */
const first=[[1.3,0,0,0,112,2,1],[1.7,-1,-.9,0,74,2.6,.5],[1.5,-.1,-.25,0,62,2.4,.3],[1.0,-.05,-.1,0,60,3,.2],[.42,-.05,-.05,-1,60,9,.2],[.55,0,-.05,1,60,8,.2],[.30,.75,.75,.5,108,17,6],[.9,-1.15,-1.1,0,84,5,.7],[3.2,-1,-1.05,0,52,1.6,.35]];
const kiss=(one,far)=>one?[[3.6,-.75,1.35,.12,60,1.05,.3],[4.6,.25,1.5,.2,far,.9,.62],[2.6,.55,1.45,.1,far+40,.8,.35],[2.2,.5,.55,0,far+46,.7,.25],[5,0,0,0,220,.6,.16],[7,0,0,0,112,.7,.16]]
 :[[3.9,1.4,-.7,-.12,60,1,.3],[4.4,1.5,.3,-.2,far,.9,.62],[2.8,1.4,.6,-.1,far+40,.8,.35],[2.4,.5,.5,0,far+46,.7,.25],[5,0,0,0,220,.6,.16],[7,0,0,0,112,.7,.16]];
const more=n=>{const s=Math.random()<.5?-1:1,a=[[R(2,5),0,0,0,112,.8,.2],[1.9,-1,-.9,0,72,2.4,.4]];
 if(n%3!==2)a.push([R(1.3,2),-.1,-.2,0,64,2.2,.3],[R(.8,1.6),0,-.1,0,62,3,.2],[.42,0,-.05,s,62,9,.2],[R(.45,.7),-.05,0,-s,62,8,.2],...(Math.random()<.6?[[.30,.75,.75,-s*.5,112,17,6]]:[[.5,.12,.1,-s*.8,66,6,1]]),[.9,-1.15,-1.1,0,84,5,.7]);
 a.push([R(4,8),-1,-1.05,0,50,1.6,.3]);return a.concat(kiss(Math.random()<.5,R(330,470)))};
place(9,{size:[[780,1000],[1600,1120]],max:[780,1400],pics:{M:['09-m-p.webp','09-m-d.webp'],N:['09-n-p.webp','09-n-d.webp'],W:['09-w-p.webp','09-w-d.webp']},
start(e){/* also when somebody comes back: from the painted picture */e.q=e.n===undefined?first.concat(kiss(1,400)):more(1);e.n=e.n||0;e.left=e.q[0][0];Object.assign(e,{a:0,b:0,c:0,va:0,vb:0,vc:0,k:112,shy:0,z:[1,1,1]})},
step(e){if(e.still<.25){if(!e.shy){const z=e.t>2?.4:0;e.sa=Math.min(e.a,Math.max(-1.2,e.a-z));e.sb=Math.min(e.b,Math.max(-1.2,e.b-z))}e.shy=1}else if(e.still>1.1)e.shy=0;
 if(!e.shy)e.left-=e.dt;if(e.left<0){e.q.shift();if(!e.q.length)e.q=more(e.n++);e.left=e.q[0][0]}
 const[,A,B,C,K,h,g]=e.q[0],d=e.dt,p=e.shy,go=(x,v,T,w)=>{e[v]+=((T-e[x])*w*w-2*w*e[v])*d;e[x]+=e[v]*d};
 const br=.05*Math.sin(e.t*1.13)+.04*Math.sin(e.t*.71+2);go('a','va',p?e.sa:A+br,p?2:h);go('b','vb',p?e.sb:B-br*.8,p?2:h*.94);go('c','vc',p?0:C,p?2:h);
 if(!p)e.k+=(K-e.k)*Math.min(1,d*g);
 /* wet paint draws threads when two let go; they get thin and break, each at its own length, and are not there again before the next touch */
 const l=-e.a-e.b;e.z=e.z.map((z,i)=>l<-.35?1:z>0&&l<[1.5,3,1.3][i]?i===1&&l>1.2?Math.max(0,z-d*.24):z:0)},
uniforms:e=>{const w=e.wide,s=w?23:19,l=-e.a-e.b,f=w?1.18:1,H=w?[[1200,276,1222,284],[1200,490,1196,470],[1200,512,1252,510]]:[[350,222,384,224],[352,386,366,375],[352,402,398,397]],o={};
 H.forEach((q,i)=>{const L=y=>.55+.45*Math.exp(-1.6*((y-(w?480:400))/(420*f))**2);o['h'+i]=[q[0]+e.a*s*L(q[1]),q[1]+e.c*s*.8*L(q[1]),q[2]-e.b*s*L(q[3]),q[3]+e.c*s*.86*L(q[3])]});
 o.hw=e.z.map((z,i)=>f*Math.max(0,Math.min(1,l*3))*(z*Math.max(0,1-l/[1.5,3,1.3][i]))**.6*[5,12,5][i]);return{...o,dim:w?[1600,1120]:[780,1000],m:[e.a*s,e.c*s*.8],o:[-e.b*s,e.c*s*.86],K:e.k,g:w?[660,1205,1600,480]:[0,345,780,400],f:w?1.18:1}},
frag:`uniform vec2 dim,m,o;uniform vec4 g;uniform float K,f;uniform vec4 h0,h1,h2;uniform vec3 hw;const vec3 R=vec3(.933,.141,.078),B=vec3(.141,.220,.918),P=vec3(1.,.345,.706);
float n(vec2 p){return fract(sin(dot(floor(p),vec2(127.1,311.7)))*43758.55);}
float th(vec4 q,float w){vec2 b=q.zw-q.xy,p=uv*dim-q.xy;float l=length(b),x=dot(p,b)/l,h=clamp(x/l,0.,1.),k=2.*h-1.,y=(p.y*b.x-p.x*b.y)/l-(1.-k*k)*w*1.2;return clamp(w*(.30+.8*k*k*k*k)-length(vec2(x-h*l,y))+.5,0.,1.)*step(.01,w);}
void main(){vec2 p=uv*dim;float y=(p.y-g.w)/(420.*f),lip=.55+.45*exp(-y*y*1.6);
vec2 a=(p-m*lip*smoothstep(g.x+20.*f,g.y-30.*f,p.x))/dim,b=(p-o*mix(1.,.30,smoothstep(g.y+40.*f,g.z,p.x))*lip)/dim;
vec4 M=texture2D(M_,a),N=texture2D(N_,b);float d=texture2D(W,vec2(a.x,a.y*.5)).r*900.,e=texture2D(W,vec2(b.x,b.y*.5+.5)).r*900.;
float t=smoothstep(-3.5,3.5,K-d),u=smoothstep(-3.5,3.5,K-e),sm=.56+.64*M.r,sn=.56+.64*N.r;
vec3 c=vec3(.0392,.0325,.0382);c=mix(c,P*.86,max(th(h0,hw.x),max(th(h1,hw.y),th(h2,hw.z))));c=mix(c,mix(R,P,t)*sm,M.a);c=mix(c,mix(mix(B,P,u)*sn,P*min(sm,sn),M.a),N.a);gl_FragColor=vec4(c,1.);}`.replace('M_','M').replace('N_','N')})})();
