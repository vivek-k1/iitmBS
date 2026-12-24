const osP=[[1,2,7],[2,3,1],[3,5,3],[4,1,5]];
const osMet=(P,x,y)=>P.reduce((s,[a,b,w])=>s+w*(Math.abs(a-x)+Math.abs(b-y)),0);
const osEuc=(P,x,y)=>P.reduce((s,[a,b,w])=>s+w*Math.hypot(a-x,b-y),0);
const osCog=P=>{const W=P.reduce((s,p)=>s+p[2],0);return[0,1].map(k=>P.reduce((s,p)=>s+p[2]*p[k],0)/W)};
// Modified Weiszfeld step. Coincident demand contributes its weight to the subgradient test.
const osWei = (points, [x, y], steps = 1) => {
  for (let step = 0; step < steps; step++) {
    let moveX = 0;
    let moveY = 0;
    let scale = 0;
    let coincidentWeight = 0;
    for (const [px, py, weight] of points) {
      const dx = px - x;
      const dy = py - y;
      const distance = Math.hypot(dx, dy);
      if (distance === 0) {
        coincidentWeight += weight;
        continue;
      }
      const weightedInverseDistance = weight / distance;
      moveX += weightedInverseDistance * dx;
      moveY += weightedInverseDistance * dy;
      scale += weightedInverseDistance;
    }
    const pull = Math.hypot(moveX, moveY);
    if (pull <= coincidentWeight) break;
    const stepScale = (1 - coincidentWeight / pull) / scale;
    x += moveX * stepScale;
    y += moveY * stepScale;
  }
  return [x, y];
};
/* weighted median on a line: [left end, right end] */
const osMed=A=>{const s=[...A].sort((a,b)=>a[0]-b[0]),W=s.reduce((t,a)=>t+a[1],0);let c=0;for(let i=0;i<s.length;i++){c+=s[i][1];if(c===W/2)return[s[i][0],s[i+1][0]];if(c>W/2)return[s[i][0],s[i][0]]}};
if(typeof document!=='undefined'){
(()=>{const X=[1,2,4,9],w=[3,2,2,1];let p=6;const m=say(),pic=svg(440,112,'Four customers on a street and a depot'),x=v=>24+v*39;
  function draw(){const c=q=>X.reduce((s,a,i)=>s+w[i]*Math.abs(a-q),0),M=osMed(X.map((a,i)=>[a,w[i]])),b=c(M[0]),W=w.reduce((a,b)=>a+b),l=X.reduce((s,a,i)=>s+(a<p?w[i]:0),0),r=X.reduce((s,a,i)=>s+(a>p?w[i]:0),0);pic.replaceChildren(S('path',{d:'M14 62H430',class:'axis'}));for(let i=0;i<=10;i++)pic.append(S('text',{x:x(i),y:86,class:'tick','text-anchor':'middle'},String(i)));X.forEach((a,i)=>pic.append(S('circle',{cx:x(a),cy:62,r:5+w[i]*2.2,class:'f-b',style:'fill-opacity:.6'}),S('text',{x:x(a),y:46-w[i]*2,class:'lab','text-anchor':'middle'},String(w[i]))));pic.append(S('path',{d:`M${x(p)} 60l-9 -20h18z`,class:'f-o'}));
    m.textContent=`Depot at ${p}: ${c(p).toFixed(1).replace('.0','')} km a day. Left of it pull ${l}, right of it ${r}. `+(c(p)-b<1e-9?'No place is better.':l>r?'Moving left helps.':'Moving right helps.')}
  body('d-line').append(pic,m,slider('Depot',0,10,.5,p,String,v=>{p=v;draw()}),slider('Trips to 9',0,9,1,1,String,v=>{w[3]=v;draw()}));draw()})();
(()=>{let q=[4,4],k='grid';const m=say(),X=v=>36+v*66,Y=v=>330-v*54,pic=svg(440,356,'Four shops on a map');pic.style.cursor='crosshair';pic.style.touchAction='manipulation';
  pic.addEventListener('click',e=>{const r=pic.getBoundingClientRect(),f=440/r.width;const z=[((e.clientX-r.left)*f-36)/66,(330-(e.clientY-r.top)*f)/54];SL.forEach((l,i)=>{const n=l.querySelector('input');n.value=z[i];n.dispatchEvent(new Event('input'))})});
  const E=osWei(osP,[2,2],3000);let show=0;
  function draw(){const g=k==='grid',F=g?osMet:osEuc,b=g?35:F(osP,...E),v=F(osP,...q);pic.replaceChildren();for(let i=0;i<=6;i++)pic.append(S('path',{d:`M${X(i)} ${Y(6)}V${Y(0)}M${X(0)} ${Y(i)}H${X(6)}`,class:'g0',style:'stroke-opacity:.3'}),S('text',{x:X(i),y:350,class:'tick','text-anchor':'middle'},String(i)),S('text',{x:20,y:Y(i)+5,class:'tick','text-anchor':'middle'},String(i)));
    osP.forEach(([a,c,w])=>pic.append(S('path',{d:g?`M${X(a)} ${Y(c)}H${X(q[0])}V${Y(q[1])}`:`M${X(a)} ${Y(c)}L${X(q[0])} ${Y(q[1])}`,class:'c-b',style:'stroke-width:3;stroke-opacity:.55'})));osP.forEach(([a,c,w],i)=>pic.append(S('circle',{cx:X(a),cy:Y(c),r:5+w*1.6,class:'f-b'}),S('text',{x:X(a)+8+w*1.6,y:Y(c)-8,class:'lab'},'ABCD'[i]+' '+w)));
    if(show)pic.append(g?S('path',{d:`M${X(2)} ${Y(2)}H${X(3)}`,class:'c-g',style:'stroke-width:8;stroke-opacity:.6;stroke:var(--g)'}):S('circle',{cx:X(E[0]),cy:Y(E[1]),r:11,style:'fill:none;stroke:var(--g);stroke-width:3'}));
    pic.append(S('circle',{cx:X(q[0]),cy:Y(q[1]),r:8,class:'f-o'}));m.textContent=`Depot at (${q[0]}, ${q[1]}): ${v.toFixed(1)}. `+(v-b<.05?'This is the best.':`The best is ${b.toFixed(1)}.`)}
  const SL=['East','North'].map((t,i)=>slider(t,0,6,.1,4,v=>v.toFixed(1),v=>{q[i]=v;draw()}));
  body('d-map').append(row(choice('Distance',[['along streets','grid'],['straight','air']],k,v=>{k=v;draw()}),btn('Show the best place',()=>{show=!show;draw()},'btn quiet')),pic,m,...SL);draw()})();
(()=>{const P=[[1,1,2],[2,5,3],[6,5,2],[5,1,1],[3,2,2]];let q,T;const m=say(),X=v=>30+v*55,Y=v=>280-v*42,pic=svg(440,300,'Steps towards the best place');
  const best=osWei(P,[3,3],5000),B=osEuc(P,...best);
  function draw(){pic.replaceChildren();P.forEach(([a,b,w])=>pic.append(S('path',{d:`M${X(a)} ${Y(b)}L${X(q[0])} ${Y(q[1])}`,class:'g0'}),S('circle',{cx:X(a),cy:Y(b),r:5+w*2.5,class:'f-b'}),S('text',{x:X(a)+15,y:Y(b)-9,class:'lab'},String(w))));pic.append(S('path',{d:'M'+T.map(t=>X(t[0])+' '+Y(t[1])).join('L'),class:'c-o',style:'fill:none'}));T.forEach(t=>pic.append(S('circle',{cx:X(t[0]),cy:Y(t[1]),r:3,class:'f-o'})));pic.append(S('circle',{cx:X(q[0]),cy:Y(q[1]),r:7,class:'f-o'}));const c=osEuc(P,...q);m.textContent=`Step ${T.length-1}: (${q[0].toFixed(2)}, ${q[1].toFixed(2)}), cost ${c.toFixed(3)}. `+(c-B<5e-4?'The cost is within 0.0005 of the reference minimum.':'')}
  const reset=s=>{q=s;T=[q];draw()},step=()=>{q=osWei(P,q);T.push(q);draw()};body('d-steps').append(pic,m,row(btn('Step',step),btn('Ten steps',()=>{for(let i=0;i<10;i++)step()},'btn quiet'),btn('Start at the top right',()=>reset([6.8,6.2]),'btn quiet'),btn('Start at the weighted centroid',()=>reset(osCog(P)),'btn quiet'),btn('Start at a customer',()=>reset(P[0].slice(0,2)),'btn quiet')));reset([6.8,6.2])})();
(()=>{let d=5;const X=[0,1,2,3],m=say(),x=v=>20+v*19.5,pic=svg(440,130,'Mean and median when one point moves away');
  function draw(){const A=[...X,d],mean=A.reduce((a,b)=>a+b)/5;pic.replaceChildren(S('path',{d:'M14 70H430',class:'axis'}));A.forEach((a,i)=>pic.append(S('circle',{cx:x(a),cy:70,r:7,class:'f-b',style:i===4?'':'fill-opacity:.55'})));pic.append(S('path',{d:`M${x(2)} 60l-8 -18h16z`,class:'f-o'}),S('text',{x:x(2),y:34,class:'lab','text-anchor':'middle'},'median'),S('path',{d:`M${x(mean)} 80l-8 18h16z`,class:'f-g'}),S('text',{x:x(mean),y:118,class:'lab','text-anchor':'middle'},'mean'));const c=q=>A.reduce((s,a)=>s+Math.abs(a-q),0);m.textContent=`The last customer is at ${d}. Median 2, mean ${mean.toFixed(1)}. Way in total: ${c(2)} from the median, ${c(mean).toFixed(1)} from the mean.`}
  body('d-far').append(pic,m,slider('Last customer',3,20,1,d,String,v=>{d=v;draw()}));draw()})();
}
if(typeof module!=='undefined')module.exports={osMet,osEuc,osCog,osWei,osMed,osP};
