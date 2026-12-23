/* Page 03, WOMB. Somebody jumps in the dark and a strobe catches it: always a little higher, never on the way down. Whoever tries to touch it only sees it above the finger.
   No picture needed: the sign is 13 pieces of cut card. At most one flash in 1.1 seconds. */
(()=>{const P=[[15.7,6.4,15.9,40.3,7.7,40.7,7.2,6.5],[6.1,7.6,36.4,7.5,36.0,37.6,27.2,36.5,27.4,16.4,5.4,16.2],[7.6,33.0,36.7,32.8,36.6,40.4,7.4,40.9],[28.2,40.1,28.2,83.9,19.7,84.8,19.7,40.4],[24.4,52.7,37.8,52.6,37.3,61.2,24.8,61.0],[15.2,47.5,15.5,86.8,7.2,87.1,7.1,47.2],[1.7,85.3,5.4,84.5,8.7,83.9,11.9,83.3,15.0,82.6,18.1,81.8,21.1,80.9,24.1,79.8,27.2,78.7,30.2,77.5,33.4,76.4,37.7,74.7,39.8,82.8,36.3,84.1,33.2,85.3,30.1,86.5,26.9,87.6,23.6,88.8,20.3,89.7,16.9,90.6,13.6,91.3,10.3,92.0,7.1,92.6,2.9,93.5],[60.9,3.7,61.0,7.3,61.0,10.4,61.0,13.5,61.2,16.7,61.3,19.8,61.3,22.9,61.4,26.1,61.4,29.2,61.5,32.4,61.5,35.6,61.5,38.8,61.4,42.0,61.3,45.2,61.1,48.4,60.9,51.6,60.6,54.8,60.2,58.0,59.7,61.3,59.1,64.6,58.3,67.8,57.3,71.0,56.1,74.2,54.8,77.3,53.3,80.3,51.8,83.2,50.1,85.9,48.6,88.6,47.0,91.3,45.2,94.7,37.8,90.4,39.5,87.1,41.1,84.3,42.7,81.6,44.3,79.0,45.7,76.3,47.1,73.7,48.2,71.1,49.2,68.4,50.0,65.6,50.7,62.7,51.3,59.8,51.7,56.9,52.1,53.9,52.3,50.9,52.6,47.8,52.7,44.8,52.9,41.7,52.9,38.7,53.0,35.6,53.0,32.5,52.9,29.4,52.9,26.3,52.8,23.2,52.7,20.0,52.6,16.9,52.6,13.8,52.5,10.6,52.4,7.5,52.4,3.9],[45.5,17.2,52.9,36.3,45.1,39.8,37.7,20.8],[37.8,60.4,41.5,57.9,44.3,55.9,46.8,53.6,49.1,51.0,51.5,48.0,53.2,45.9,60.3,51.6,58.6,53.8,56.1,56.8,53.3,60.0,50.1,63.0,46.6,65.5,42.9,68.0],[77.2,3.6,77.2,79.0,80.1,85.7,84.5,86.3,86.6,82.3,89.2,70.3,97.6,72.5,95.0,85.7,89.0,94.8,74.1,94.5,68.4,80.8,68.6,3.2],[95.6,18.5,85.8,39.8,77.5,35.6,87.6,14.1],[76.6,42.3,79.9,44.5,83.0,46.2,86.1,48.3,89.2,50.9,91.8,53.9,94.0,56.8,96.0,59.6,98.1,62.5,91.3,68.0,89.0,64.7,87.0,61.9,85.1,59.3,83.1,57.1,80.9,55.3,78.3,53.6,75.4,51.8,72.0,49.7]];
const S=new Path2D;for(const q of P){S.moveTo(q[0],q[1]);for(let i=2;i<q.length;i+=2)S.lineTo(q[i],q[i+1]);S.closePath()}
const K=[[0,10,7,15],[.12,24,8,46],[.3,56,6,112],[.55,92,4,190],[.8,126,14,255],[.88,150,60,255],[1,246,243,255]];
const col=l=>{let i=1;while(i<6&&K[i][0]<l)i++;const a=K[i-1],b=K[i],f=Math.max(0,Math.min(1,(l-a[0])/(b[0]-a[0])));return'rgb('+[1,2,3].map(k=>Math.round(a[k]+(b[k]-a[k])*f))+')'};
const PH=[[24,760,212,112,.16],[38,636,300,200,.27],[74,430,400,360,.42],[120,146,528,520,.68],[4,-196,772,836,1]],DE=[[744,790,214,104,.16],[772,668,312,196,.27],[816,456,446,356,.42],[878,182,604,548,.68],[722,-210,858,860,1]];
// the letters of the title are the stairs: how low a throw may come down on the phone, by its right edge
const stair=x=>x<150?900:x<270?874:x<390?840:x<510?796:x<628?741:671;
const R=(a,b)=>a+(b-a)*Math.random();let tap=null;
const wall=document.querySelector('#track-3 .wall');if(!wall)return;wall.parentNode.addEventListener('pointerdown',()=>{tap=1},{passive:true,signal:placeSignal(3)});
place(3,{size:[[780,1140],[1600,1120]],max:[780,1600],
start(e){const A=e.wide?DE:PH;Object.assign(e,{t:0,lift:0,sx:0,A,ex:A.map((q,i)=>({q,l:q[4],on:i==4?1.5:0,up:1})),k:5,round:0,next:0,end:0,last:0})},
step(e){const t=e.t,A=e.A,d=e.dt;
 // the light goes out of what was caught: at once from white to violet, then slowly; when the last one has left, everything lets go
 for(const x of e.ex){if(x.up<1){x.up=Math.min(1,x.up+d*18);x.l=x.up}else if(x.on>0)x.on-=d;else if(x.l>.84)x.l=Math.max(.84,x.l-d*.55);else x.l*=Math.exp(-d/(e.k>4&&t-e.end>.7?1.15:4.4))}
 e.ex=e.ex.filter(x=>x.l>.012);
 if(e.k>4&&!e.end){e.end=t;e.next=t+(e.round?R(4.2,6.5):4.3)}
 const catchIt=tap&&e.x!==null&&t-e.last>1.1&&t>1.6;if(tap&&!catchIt&&t-e.last>1.1)tap=null;
 if(t>=e.next||catchIt){
  if(e.k>4){e.k=0;e.end=0;e.round++;if(e.round>4)e.round=1;e.sx=R(-1,1);e.lift=0}
  // each round starts where the last one had already been once, and is a little nearer
  const r=e.round-1,h=e.wide?1120:1140,b=A[e.k],f=Math.pow(1.13,r),w=b[2]*f*(1+R(-.03,.03)),g=b[3]*f*(1+R(-.04,.04))*(1+.05*r);
  let x=b[0]+b[2]/2+e.sx*(4-e.k)*(e.wide?52:44)-w/2+(4-e.k)*r*9,y=b[1]+b[3]-r*h*.085*(1+.12*e.k)-g-(e.lift||0);const lo=e.wide?722:4,hi=(e.wide?1580:776)-w;x=hi>lo?Math.max(lo,Math.min(hi,x)):(lo+hi)/2;
  if(!e.wide)y=Math.min(y,stair(x+w*.97)-g);if(catchIt){const Y=e.y-g-g*.06;if(Y<y){e.lift=(e.lift||0)+y-Y;y=Y}if(!e.wide)x=Math.max(lo,Math.min(Math.max(lo,hi),e.x-w/2));tap=null}
  e.ex.push({q:[x,y,w,g],l:.3,up:.3,on:.10});e.last=t;e.k++;
  // round four has gone through the roof: two flashes, then a long time nothing
  if(e.round==4&&e.k==3)e.k=5;if(y+g<h*.09)e.k=5;
  e.next=t+[1.55,1.2,2.05,1.35,9][e.k-1]*R(.92,1.35)}},
draw(g,e){g.setTransform(1,0,0,1,0,0);g.fillStyle='#0a070f';g.fillRect(0,0,e.w,e.h);for(const x of e.ex){const[X,Y,W,H]=x.q;g.setTransform(W/100*e.s,0,0,H/100*e.s,X*e.s,Y*e.s);g.fillStyle=col(x.l);g.fill(S)}}})})();
