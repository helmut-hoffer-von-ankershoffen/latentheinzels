/* Page 02, Revolver Upstairs. An old shade of green cloth hangs low over the bar; one sees it only where the bar is wet. Somebody has passed under it, and it swings by a hand's breadth. Then the longest stroke fills up, and a drop comes down to the reader and stops. The next one takes the same way and pushes it a little nearer. */
(()=>{const wall=document.querySelector('#track-2 .wall');if(!wall)return;const R=(a,b)=>a+(b-a)*Math.random(),sm=t=>(t=Math.max(0,Math.min(1,t)),t*t*(3-2*t));let nudge=0;
wall.parentNode.addEventListener('pointerdown',()=>{nudge=1},{passive:true,signal:placeSignal(2)});
// the way down: where the stroke ends, and the places where a drop hesitates
const WAY=[{x:764,y:284,stop:[322,430,470,655,840,1058],k:1},{x:836,y:424,stop:[470,588,634,770,884],k:1.18}];
place(2,{size:[[780,1180],[1600,1120]],max:[780,1600],pics:{P:['02-p.webp','02-d.webp'],W:['02-w-p.webp','02-w-d.webp'],T:['02-l-p.webp','02-l-d.webp'],S:['02-s-p.webp','02-s-d.webp']},
start(e){Object.assign(e,{t:0,w:WAY[e.wide?1:0],ax:0,vx:0,ay:0,vy:0,hit:1.3,swell:0,a:null,rest:null,from:1.8,n:0,wide_:0,dry:0,since:0,ph:0})},
step(e){const t=e.t,d=e.dt,w=e.w;
 // the lamp: a pendulum of three seconds and a bit, that loses its swing
 if(t>e.hit||nudge&&Math.abs(e.vx)<60){const s=(Math.random()<.5?-1:1)*(e.n||e.hit>2?R(.75,1.1):1);e.vx+=s*150*w.k;e.vy+=R(-1,1)*34*w.k;if(!nudge)e.hit=t+R(17,29);nudge=0}
 const o=3.75;e.vx+=(-o*e.ax-.26*e.vx)*d;e.ax+=e.vx*d;e.vy+=(-o*1.12*e.ay-.30*e.vy)*d;e.ay+=e.vy*d;
 // the stroke fills
 if(!e.a){if(t>e.from){e.swell=Math.min(1,e.swell+d/(e.n?6.5:3.4));if(e.swell>=1)e.a={y:w.y+10*w.k,r:12.5*w.k,i:0,go:t,y0:w.y+10*w.k}}}
 else{const a=e.a;e.swell=Math.max(0,e.swell-d*1.5);const S=e.rest?[e.rest.y-10*w.k]:w.stop,to=S[Math.min(a.i,S.length-1)],L=to-a.y0,T=.35+Math.abs(L)/(e.rest?380:300),q=(t-a.go)/T;
  if(q>0)a.y=a.y0+L*(q>=1?1:1-Math.pow(1-sm(q*.5)*2,1.7));a.v=q>0&&q<1?1:0;
  if(q>=1){a.y0=to;a.i++;a.go=t+[.45,.12,.7,.25,.8,.4][a.i%6]*R(.8,1.3);if(a.i>=S.length){if(e.rest){e.rest.r=Math.min(19*w.k,Math.sqrt(e.rest.r*e.rest.r+70*w.k*w.k));e.rest.y0=e.rest.y;e.rest.to=e.rest.y+R(24,34);e.rest.go=t}else e.rest={y:a.y,y0:a.y,to:a.y,r:a.r,go:t};e.a=null;e.n++;e.since=t;e.from=t+R(9,16);if(e.n>=3)e.from=1e9}}}
 if(e.rest){const r=e.rest,q=(t-r.go)/1.5;r.y=r.y0+(r.to-r.y0)*(q>=1?1:1-Math.pow(1-Math.max(0,q),2.4));
  // after the third everything dries, and the evening begins again
  if(e.n>=3&&t-e.since>9){e.dry=Math.min(1,e.dry+d/11);if(e.dry>=1){e.rest=null;e.dry=0;e.n=0;e.wide_=0;e.ph+=1.7;e.from=t+R(3,7)}}}
 e.wide_+=((e.a?1:0)-e.wide_)*Math.min(1,d*(e.a?5:.28))},
uniforms(e){const w=e.w,a=e.a,r=e.rest,k=w.k,dr=1-e.dry;const end=Math.max(a?a.y:0,r?r.y:0);
 return{dim:e.wide?[1600,1120]:[780,1180],box:e.wide?[920,960]:[780,720],lamp:e.wide?[752+e.ax,122+e.ay,1.24]:[694+e.ax,66+e.ay,1],turn:-e.ax/560/w.k,edge:e.wide?760:0,k,
 way:[w.x,w.y,end],hd:a?[a.y,a.r,a.v||0]:[-99,0,0],rs:r?[r.y,r.r*Math.sqrt(dr)]:[-99,0],sw:e.swell*e.swell*(3-2*e.swell),wt:a||r?dr:0,fresh:e.wide_,ph:e.ph,fade:e.wide?[900,1200,960,1110]:[9e3,9e4,900,1160]}},
frag:`uniform vec2 dim,box,rs;uniform vec3 lamp,way,hd;uniform vec4 fade;uniform float turn,edge,k,sw,wt,fresh,ph;
float U(float a,float b,float r){float h=clamp(.5+.5*(a-b)/r,0.,1.);return mix(b,a,h)+r*h*(1.-h);}
float track(float y){return way.x+ph+(3.2*sin(y*.021+ph)+2.*sin(y*.052+1.+ph)+(sin(y*.0061+ph)-1.)*3.)*k*smoothstep(0.,90.,y-way.y);}
float field(vec2 p){float f=-14.;if(p.x<box.x&&p.y<box.y)f=(texture2D(W,p/box).r-.5)*28.;
 if(sw>0.){vec2 b=p-way.xy-vec2(0.,(sw*17.-9.)*k);f=U(f,(8.+11.*sw)*k-length(b*vec2(1.,1.-.16*sw)),12.*k);}
 float X=abs(p.x-way.x);if(wt>0.&&X<34.*k){float x=p.x-track(p.y);
  float n=mix(2.1+2.7*sin(p.y*.083/k+2.*sin(p.y*.031)+ph),4.4+.8*sin(p.y*.05),fresh)*k-7.*(1.-wt);float g=min(n-abs(x),min(p.y-way.y+4.,way.z-p.y));f=U(f,g,4.*k);
  if(hd.y>0.){vec2 b=vec2(p.x-track(hd.x),p.y-hd.x);b.y*=b.y<0.?.62-.18*hd.z:1.04;f=U(f,hd.y-length(b),7.*k);}
  if(rs.y>0.){vec2 b=vec2(p.x-track(rs.x),p.y-rs.x);b.y*=b.y<0.?.80:1.;f=U(f,rs.y-length(b),7.*k);}}
 return f;}
void main(){vec2 p=uv*dim,mid=lamp.xy+vec2(-52.-turn*118.,118.)*lamp.z,v=mid-p;float f=field(p),z=length(v),q=z/(200.*lamp.z),o=max(smoothstep(fade.x,fade.y,p.x),smoothstep(fade.z,fade.w,p.y));vec3 c=vec3(0.);
 if(f<.7){vec3 far=vec3(.1725,.0196,.0314);float h=q*.5,calm=edge>0.?1.-.8*smoothstep(0.,320.,p.x-edge):1.;
  c=(far+(vec3(.910,.055,.071)-far)*exp(-h*sqrt(h))*calm)*texture2D(T_,uv).r;if(o>0.)c=mix(c,texture2D(P,uv).rgb,o);}
 if(f>-.7){vec3 rim=vec3(.871,.698,.408),l=vec3(.035,.010,.014)+vec3(.157,.078,.031)*exp(-q*q*.64);
  if(f<8.*k){vec2 g=vec2(field(p+vec2(2.,0.)),field(p+vec2(0.,2.)))-f,n=-g/(length(g)+1e-4);float s=1.-max(f,0.)/(8.*k),tilt=s*sqrt(s)*max(0.,dot(n,v)/(z+.01));l=mix(l,rim,smoothstep(188.,184.,length(p+n*tilt*760.*k-mid)/lamp.z)*smoothstep(0.,.10,tilt));}
  // a drop is a lens: the light goes in at the top and gathers at its front, so one sees it coming
  if(wt>0.&&abs(p.x-way.x)<34.*k)for(int i=0;i<2;i++){vec2 h=i==0?hd.xy:rs;if(h.y>4.&&abs(p.y-h.x)<h.y*1.1){vec2 m=vec2(track(h.x),h.x);float s=dot(p-m,normalize(m-mid))/h.y,a=smoothstep(-.55,.75,s);l=mix(l,mix(vec3(.50,.20,.05),vec3(1.,.77,.40),a*a),smoothstep(.05,.55,a)*smoothstep(h.y*.12,h.y*.12+1.4,f));}}
  // the shade itself, wherever it hangs just now
  if(q<1.9){vec2 b=(p-lamp.xy)/lamp.z;b=vec2(b.x+b.y*turn,b.y-b.x*turn);vec4 a=texture2D(S,(b+vec2(285.,150.))/vec2(525.,480.));l=mix(l,a.rgb,a.a);}
  c=mix(c,l,smoothstep(-.7,.7,f));}
 c+=(fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))))-.5)*.008;gl_FragColor=vec4(c,1.);}`.replace('T_','T')})})();
