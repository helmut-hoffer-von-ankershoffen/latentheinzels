/* Page 14, Bar 25. The river throws its light on the boards. Now and then somebody stands between you and the sun, for a while, does not notice, notices, and steps aside. That is all 善 means here.
   One of them has horns, and nobody asks. One of them is about as tall as the bread. */
place(14,{alpha:true,size:[[780,900],[1600,1120]],max:[780,1200],pics:{A:['14-p.webp','14-d.webp']},
start(e){Object.assign(e,{who:0,x0:-2,px:-2,at:2.4,phase:0,lean:0,soft:.05,big:1,horn:0,k:0})},
step(e){const t=e.t,q=t-e.at;
 // phases: 0 nobody, 1 comes, 2 stands, 3 notices (a small turn of the head), 4 steps aside
 const people=[[1,0,1],[.86,2,-1],[1.06,1,1],[.42,0,1],[1.02,0,-1],[.84,2,1],[1,1,-1]]; // size, 1 horns 2 a pair, from which side
 if(e.phase===0&&q>0){const p=people[e.who%people.length];e.big=p[0];e.horn=p[1];e.dir=p[2];e.who++;e.phase=1;e.at=t;e.stand=3.6+2.6*Math.random();e.home=.5+.10*(Math.random()-.5);e.px=e.dir>0?-.55:1.55;return}
 const s=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)};
 if(e.phase===1){const from=e.dir>0?-.55:1.55;e.px=from+(e.home-from)*s(q/3.1);e.k=1;if(q>3.1){e.phase=2;e.at=t}}
 else if(e.phase===2){e.px=e.home+.012*Math.sin(t*.9);if(q>e.stand){e.phase=3;e.at=t}}
 else if(e.phase===3){e.lean=.9*Math.sin(Math.min(1,q/.7)*Math.PI/2);if(q>1.1){e.phase=4;e.at=t;e.sx=e.px}}
 else if(e.phase===4){const to=e.dir>0?1.62:-.62;e.lean=.9*(1-s(q/.8));e.px=e.sx+(to-e.sx)*s(q/2.3);if(q>2.4){e.phase=0;e.at=t+6+5*Math.random();e.px=-2}}
 e.walk=(e.phase===1||e.phase===4)?Math.abs(Math.sin(q*3.4))*.016:0},
uniforms:e=>({who:[e.px,e.big,e.horn,e.lean],up:e.walk||0,asp:e.wide?1120/880:900/780,wide:e.wide?1:0,sun:Math.min(1,e.t/1.5),warm:Math.min(1,e.t/40)}),
frag:`uniform vec4 who;uniform float up,asp,wide,sun,warm;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.55);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
float el(vec2 p,vec2 r){return (length(p/r)-1.)*min(r.x,r.y);}
float one(vec2 p){p/=who.y;p.y=(p.y-.045)+up;vec2 q=p-vec2(who.w*.035,.0);float d=el(q-vec2(0.,.17),vec2(.118,.150));
 d=min(d,max(abs(p.x)-.052,abs(p.y-.33)-.08));d=min(d,el(p-vec2(0.,.66),vec2(.315,.270)));d=min(d,max(abs(p.x)-.29,.62-p.y));
 if(who.z>.5&&who.z<1.5){q.y-=.12;p.y-=.12;vec2 g=q;g.x=abs(g.x);d=el(q-vec2(0.,.29),vec2(.105,.175));vec2 o=g-vec2(.045,.16);float a=atan(o.y,o.x-.11),R=length((o-vec2(.11,.0))/vec2(1.,1.35));float w=.034*smoothstep(-3.3,-.9,-abs(a+1.7)*1.9)+.006;float horn=abs(R-.112)-w;horn=max(horn,o.y-.02);d=min(d,horn);
  d=min(d,el(vec2(g.x-.135,g.y-.245),vec2(.070,.022)));d=min(d,max(abs(q.x)-.012-.02*smoothstep(.52,.40,q.y),abs(q.y-.46)-.055));d=min(d,max(abs(p.x)-.115+.05*(.66-p.y),abs(p.y-.52)-.16));d=min(d,el(p-vec2(0.,.86),vec2(.24,.33)));}
 return d*who.y;}
float body(vec2 p){if(who.z<1.5)return one(p);float w=who.w;return min(one(p-vec2(-.150,.0)*who.y+vec2(w*.012,0.)),one(p-vec2(.150,.055)*who.y+vec2(w*.02,0.)));}
void main(){vec4 c=texture2D(A,uv);vec2 p=vec2(uv.x*(wide>.5?1600./880.:1.),uv.y*asp);
 // the river: two nets of light that slide over each other, stronger below
 vec2 w=p*vec2(5.2,8.5)+vec2(n(p*3.+t*.13),n(p*3.3-t*.11))*1.7;float r1=abs(n(w+vec2(t*.16,t*.21))-.5),r2=abs(n(w*1.31+vec2(-t*.19,t*.12)+7.)-.5);float net=pow(clamp(1.-(r1+r2)*2.3,0.,1.),4.);float lo=smoothstep(.15,1.05,p.y);
 float cloud=.5+.5*n(vec2(t*.07,3.));
 // the shadow: the further from the wall, the softer
 vec2 b=p-vec2(who.x*(wide>.5?1.:1.),(1.-who.y)*1.02+(who.y<.6?.12:0.));float f=(.050+.05*n(vec2(who.x*2.,1.)))*(who.z>.5&&who.z<1.5?.36:.62);float s=who.x<-1.5?0.:smoothstep(f,-f*.55,body(b));
 vec3 col=c.rgb;float al=c.a;col*=1.+sun*(net*(.30+.75*lo)*(1.-s)*(.35+.65*cloud));col*=mix(vec3(1.),vec3(1.10,1.02,.88),warm);vec3 shade=vec3(.13,.13,.19);col*=mix(vec3(1.),shade,s*.97);
 float wall=(1.-al)*s*.34*(1.-smoothstep(.86,1.02,uv.y*(1.)+wide*.0))*(wide>.5?1.-smoothstep(.55,.60,uv.x):1.);col+=vec3(.10,.05,.02)*wall;al+=wall;gl_FragColor=vec4(min(col,vec3(al)),al);}`});
