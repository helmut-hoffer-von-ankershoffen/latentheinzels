/* The cover. One card, folded, torn a little: there is light behind it. Paper parts, the shared paint does not: it gets longer and thinner and holds.
   It opens by a hair every now and then; it opens further where somebody touches it; it never comes apart. */
place('.cv .wall',{size:[[780,1960],[1600,1300]],max:[640,1200],pics:{A:['00-p.webp','00-d.webp']},
start(e){Object.assign(e,{g:0,v:0,next:2.2,end:0,want:0,y0:.5,yy:.5,near:0})},
step(e){const t=e.t,H=e.wide?1300:1960,W=e.wide?1600:780,u=e.wide?1.35:1;if(t>e.next){e.end=t+2.6+1.8*Math.random();e.want=5+5*Math.random();e.yy=.03+.30*Math.random();e.next=e.end+4.5+5*Math.random()}
 let a=t<e.end?e.want:1.2*(1-Math.exp(-t/6));const n=e.x!==null&&e.still<2.5&&e.y>0&&e.y<H?Math.exp(-(((e.x-W/2)/(W*.20))**2)):0;e.near+=(n-e.near)*Math.min(1,e.dt*4);if(e.near>.05){a=Math.max(a,20*e.near);e.yy=e.y/H}a=Math.max(a,Math.min(1,e.scroll*2.2)*22);
 e.v+=((a*u-e.g)*16-e.v*7)*e.dt;e.g=Math.max(0,e.g+e.v*e.dt);e.y0+=(e.yy-e.y0)*Math.min(1,e.dt*2.2)},
uniforms:e=>({open:e.g,at:e.y0,dim:e.wide?[1600,1300]:[780,1960],wide:e.wide?1:0,all:Math.min(1,e.near+e.scroll*2)}),
frag:`uniform float open,at,wide,all;uniform vec2 dim;
float fp(float y){y*=26.;return -1.4+0.4*clamp(y-0.,0.,1.)+2.6*clamp(y-1.,0.,1.)-1.1*clamp(y-2.,0.,1.)-0.7*clamp(y-3.,0.,1.)-2.2*clamp(y-4.,0.,1.)+0.1*clamp(y-5.,0.,1.)+3.0*clamp(y-6.,0.,1.)-0.5*clamp(y-7.,0.,1.)-0.2*clamp(y-8.,0.,1.)+2.5*clamp(y-9.,0.,1.)+0.6*clamp(y-10.,0.,1.)-1.5*clamp(y-11.,0.,1.)+1.4*clamp(y-12.,0.,1.)-2.9*clamp(y-13.,0.,1.)-1.0*clamp(y-14.,0.,1.)+0.9*clamp(y-15.,0.,1.)-1.6*clamp(y-16.,0.,1.)+0.4*clamp(y-17.,0.,1.)+1.1*clamp(y-18.,0.,1.)+0.8*clamp(y-19.,0.,1.)-3.6*clamp(y-20.,0.,1.)+0.8*clamp(y-21.,0.,1.)+0.1*clamp(y-22.,0.,1.)+0.5*clamp(y-23.,0.,1.)+3.2*clamp(y-24.,0.,1.)+1.1*clamp(y-25.,0.,1.);}
float fd(float y){y*=26.;return 1.3+0.0*clamp(y-0.,0.,1.)-0.6*clamp(y-1.,0.,1.)-1.4*clamp(y-2.,0.,1.)-0.2*clamp(y-3.,0.,1.)+0.1*clamp(y-4.,0.,1.)+1.0*clamp(y-5.,0.,1.)+0.2*clamp(y-6.,0.,1.)-1.8*clamp(y-7.,0.,1.)+1.6*clamp(y-8.,0.,1.)-1.1*clamp(y-9.,0.,1.)+1.2*clamp(y-10.,0.,1.)-0.3*clamp(y-11.,0.,1.)-1.1*clamp(y-12.,0.,1.)+4.3*clamp(y-13.,0.,1.)+0.0*clamp(y-14.,0.,1.)-1.3*clamp(y-15.,0.,1.)-1.3*clamp(y-16.,0.,1.)+0.1*clamp(y-17.,0.,1.)+0.5*clamp(y-18.,0.,1.)+0.8*clamp(y-19.,0.,1.)-2.2*clamp(y-20.,0.,1.)+0.5*clamp(y-21.,0.,1.)+2.5*clamp(y-22.,0.,1.)-2.0*clamp(y-23.,0.,1.)+0.4*clamp(y-24.,0.,1.)-1.3*clamp(y-25.,0.,1.);}
vec3 S(float x,float y){return texture2D(A,vec2(x/dim.x,y)).rgb;}
float pc(vec3 c){return c.r-c.g;}
float pa(vec3 c){return smoothstep(.34,.50,pc(c));}
float ps(float x,float y,float h){return smoothstep(.30,.42,max(pc(S(x,y)),max(pc(S(x,y-h)),pc(S(x,y+h)))));}
void main(){float y=uv.y,x=uv.x*dim.x;float F=dim.x*.5+(wide>.5?fd(y):fp(y));float dy=(y-at)*dim.y/dim.x;float g=open*(.42+.58*exp(-dy*dy*mix(5.,1.6,all)));
 float l=F-g*.36,r=F+g*.64;vec3 c;
 if(x<l)c=S(x+g*.36,y);else if(x>r)c=S(x-g*.64,y);else{
  float s=(x-l)/max(g,.01),k=4.*s*(1.-s),px=1./dim.y,nk=min(g*.55,13.)*k*px;
  vec3 cl=S(F-5.,y),cr=S(F+5.,y);float h=7.*px,P=min(ps(F-5.,y-nk,h),ps(F-5.,y+nk,h))*min(ps(F+5.,y-nk,h),ps(F+5.,y+nk,h));if(pc(cl)<.34)cl=cr;if(pc(cr)<.34)cr=cl;if(pc(cl)<.34)cl=cr=vec3(.86,.16,.06);
  vec3 light=mix(vec3(1.,.80,.56),vec3(1.,.97,.90),smoothstep(0.,.45,min(s,1.-s)));c=mix(light,mix(cl,cr,smoothstep(.2,.8,s))*(1.-.16*k),P);c=mix(S(F,y),c,smoothstep(.4,1.6,g));}
 // the halves turn a little out of the picture
 float o=min(open/22.,1.);c*=x<l?1.:1.-o*.10*exp(-(x-r)/(dim.x*.22))*step(r,x);
 c+=vec3(.20,.10,.035)*o*exp(-(l-x)/(dim.x*.035))*step(x,l)*(1.-pa(c))*.6;
 gl_FragColor=vec4(c,1.);}`});
