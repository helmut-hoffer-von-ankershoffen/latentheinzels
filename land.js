/* whoever lands on a track page from outside gets one more line there: what this is, and where it begins */
if(/^#track-/.test(location.hash))document.body.classList.add('arrived');
/* The one at the door counts. He clicks until everybody is in a pair, waits a breath, and has to click once more. In New York he puts the thing down.
   At breakfast it lies there, and when the last plate is laid somebody sets it back to nothing. */
(()=>{const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
for(const c of document.querySelectorAll('.ct')){const w=[...c.children];let n=+c.dataset.n,rounds=0,timer=0,seen=false;const last=c.dataset.last!==undefined;
 const set=(i,d,roll)=>{const e=w[i],o=+(e.dataset.d||0);if(o===d&&roll)return;const cl=k=>{e.className='n'+k};if(roll&&o===9&&d===0){cl(10);setTimeout(()=>{e.classList.add('jump');cl(0);e.classList.add('jump');void e.offsetWidth;e.classList.remove('jump')},260)}else cl(d);e.dataset.d=d};
 const show=roll=>String(n).padStart(4,'0').split('').forEach((d,i)=>set(i,+d,roll));show(false);if(calm){if(last){n=0;show(false)}continue}
 const later=(f,ms)=>{clearTimeout(timer);timer=setTimeout(()=>{if(seen&&!document.hidden)f()},ms)};
 const click=()=>{n++;show(true);later(()=>{n++;show(true);if(++rounds<(+c.dataset.rounds||99))later(click,14000+9000*Math.random())},1500)};
 const zero=()=>{let i=3;const f=()=>{set(i,0,false);if(i--)setTimeout(f,130)};f();n=0};
 new IntersectionObserver(q=>{seen=q[q.length-1].isIntersecting;if(!seen){clearTimeout(timer);if(n%2&&!last)return;if(!last){n++;show(false)}}else if(last){if(n)later(zero,2600)}else if(rounds<(+c.dataset.rounds||99))later(click,5200+2500*Math.random())},{threshold:last?1:.5}).observe(c)}
})();
