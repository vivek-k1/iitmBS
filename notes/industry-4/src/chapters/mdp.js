/* a shop for one kind of drill */
const mdP=[.1,.3,.4,.2],MD={M:5,p:10,c:4,K:5,h:1,g:.95};
/* next stock from u pieces after delivery: [probability of 0, 1, .. u] ; everything that is at least u leads to 0 */
const mdNext=u=>{const q=Array(u+1).fill(0);mdP.forEach((w,d)=>q[Math.max(0,u-d)]+=w);return q};
const mdGain=(s,a,o=MD)=>{const u=s+a;return mdP.reduce((t,w,d)=>t+w*(o.p*Math.min(u,d)-o.h*Math.max(0,u-d)),0)-(a?o.K+o.c*a:0)};
const mdQ=(s,a,v,o=MD)=>mdGain(s,a,o)+o.g*mdNext(s+a).reduce((t,w,j)=>t+w*v[j],0);
const mdSweep=(v,o=MD)=>{const n=[],a=[];for(let s=0;s<=o.M;s++){let b=-1/0,k=0;for(let x=0;x<=o.M-s;x++){const q=mdQ(s,x,v,o);if(q>b+1e-9){b=q;k=x}}n.push(b);a.push(k)}return{v:n,a}};
const mdSolve=(o=MD)=>{let r={v:Array(o.M+1).fill(0)},n=0;for(;;){const z=mdSweep(r.v,o);n++;const d=Math.max(...z.v.map((x,i)=>Math.abs(x-r.v[i])));r=z;if(d<1e-9||n>5000)return{...r,n}}};
const mdDraw=R=>{let x=R(),d=0;while(d<3&&x>=mdP[d])x-=mdP[d++];return d};
const mdRun=(f,n,R,s=0)=>{let g=0,lost=0,H=[];for(let i=0;i<n;i++){const a=f(s),u=s+a,d=mdDraw(R),t=Math.max(0,u-d);g+=MD.p*Math.min(u,d)-MD.h*t-(a?MD.K+MD.c*a:0);lost+=Math.max(0,d-u);if(i<40)H.push([s,a,d]);s=t}return{avg:g/n,lost,H}};
/* learning without knowing the probabilities */
const mdLearn=(R,Q,N,n,s=0)=>{for(let i=0;i<n;i++){const m=MD.M-s,e=R()<.15,q=Q[s];let a=0;if(e)a=Math.floor(R()*(m+1));else for(let x=1;x<=m;x++)if(q[x]>q[a])a=x;const u=s+a,d=mdDraw(R),t=Math.max(0,u-d),r=MD.p*Math.min(u,d)-MD.h*t-(a?MD.K+MD.c*a:0);N[s][a]++;const l=1/N[s][a]**.7;q[a]+=l*(r+MD.g*Math.max(...Q[t].slice(0,MD.M-t+1))-q[a]);s=t}return s};
const mdBest=q=>q.map((r,s)=>{let a=0;for(let x=1;x<=MD.M-s;x++)if(r[x]>r[a])a=x;return a});
if(typeof document!=='undefined'){
const O=mdSolve();
(()=>{let s=4,S1=4;const m=say(),pic=svg(440,170,'Stock over forty days');
  const f=x=>x<s?S1-x:0;
  function draw(){const r=mdRun(f,20000,rnd(5)),b=mdRun(x=>O.a[x],20000,rnd(5));pic.replaceChildren(S('path',{d:'M24 146H430',class:'axis'}));[0,5].forEach(v=>pic.append(S('text',{x:18,y:150-v*24,class:'tick','text-anchor':'end'},String(v))));r.H.forEach(([x,a,d],i)=>{const u=28+i*10;pic.append(S('rect',{x:u,y:146-x*24,width:8,height:x*24,class:'f-b',style:'fill-opacity:.7'}));if(a)pic.append(S('rect',{x:u,y:146-(x+a)*24,width:8,height:a*24,class:'f-o',style:'fill-opacity:.7'}));if(d>x+a)pic.append(S('path',{d:`M${u} 152h8`,style:'stroke:var(--r);stroke-width:4'}))});
    m.textContent=`With fewer than ${s} in stock, fill up to ${S1}. Profit ${r.avg.toFixed(2)} a day over 20 000 days. `+(b.avg-r.avg<.02?'Nothing is better.':`The best rule brings ${b.avg.toFixed(2)}.`)}
  body('d-shop').append(pic,m,slider('Order below',0,5,1,s,String,v=>{s=v;draw()}),slider('Fill up to',1,5,1,S1,String,v=>{S1=v;draw()}));draw()})();
(()=>{let s=1,a=1;const m=say(),pic=svg(440,180,'Chances for the stock tomorrow'),box=el('div',{});
  function draw(){const u=s+a,q=mdNext(u);pic.replaceChildren(S('path',{d:'M20 140H430',class:'axis'}),...[0,1,2,3,4,5].flatMap(j=>{const w=q[j]||0;return[S('rect',{x:36+j*66,y:140-w*110,width:44,height:w*110,class:j===0?'f-o':'f-b',style:'fill-opacity:.7'}),S('text',{x:58+j*66,y:132-w*110,class:'lab','text-anchor':'middle'},w?w.toFixed(1):''),S('text',{x:58+j*66,y:160,class:'tick','text-anchor':'middle'},String(j))]}));m.textContent=`${u} pieces after the delivery. `+(u?`The store is empty tomorrow if ${u} or more are wanted: ${q[0].toFixed(1)}.`:'Without goods it stays empty.')}
  const sl=()=>box.replaceChildren(slider('Stock now',0,5,1,s,String,v=>{s=v;if(a>5-s)a=5-s;sl();draw()}),slider('Order',0,5,1,a,String,v=>{a=Math.min(v,5-s);if(a!==v)sl();draw()}));sl();body('d-next').append(pic,m,box);draw()})();
(()=>{let v=Array(6).fill(0),n=0,a=null,k=0;const m=say(),t=el('div',{class:'scroll'});
  function draw(){const c='text-align:center;padding:4px 5px';t.replaceChildren(el('table',{style:'width:100%;min-width:0'},el('thead',{},el('tr',{},el('th',{text:'Stock',style:'padding:4px 5px'}),...v.map((_,i)=>el('th',{text:String(i),style:c})))),el('tbody',{},el('tr',{},el('td',{text:'Value',style:'padding:4px 5px'}),...v.map(x=>el('td',{text:x.toFixed(x>=99.5?0:1).replace('-','−'),style:c}))),el('tr',{},el('td',{text:'Order',style:'padding:4px 5px'}),...v.map((_,i)=>el('td',{text:a?String(a[i]):'?',style:c+';font-weight:600'}))))));m.textContent=n?`After ${n} round${n>1?'s':''}. The largest change was ${k.toFixed(k<1?3:1)}. `+(k<.01?'Finished.':a.join()===O.a.join()?'The orders are already the final ones.':'The orders can still change.'):'Nothing is known yet. All values are 0.'}
  const go=x=>{for(;x--;){const z=mdSweep(v);k=Math.max(...z.v.map((y,i)=>Math.abs(y-v[i])));v=z.v;a=z.a;n++}draw()};
  body('d-sweep').append(t,m,row(btn('One round',()=>go(1)),btn('Ten rounds',()=>go(10),'btn quiet'),btn('Start again',()=>{v=Array(6).fill(0);n=0;a=null;draw()},'btn quiet')));draw()})();
(()=>{let R,Q,N,s,n;const m=say(),t=el('div',{class:'scroll'});const reset=()=>{R=rnd(11);Q=Array.from({length:6},()=>Array(6).fill(0));N=Array.from({length:6},()=>Array(6).fill(0));s=0;n=0;draw()};
  function draw(){const b=mdBest(Q),c='text-align:center;padding:4px 5px',r=mdRun(x=>b[x],20000,rnd(5)).avg,o=mdRun(x=>O.a[x],20000,rnd(5)).avg;t.replaceChildren(el('table',{style:'width:100%;min-width:0'},el('thead',{},el('tr',{},el('th',{text:'Stock',style:'padding:4px 5px'}),...b.map((_,i)=>el('th',{text:String(i),style:c})))),el('tbody',{},el('tr',{},el('td',{text:'Learnt',style:'padding:4px 5px'}),...b.map((x,i)=>el('td',{text:N[i].some(Boolean)?String(x):'?',style:c+(x===O.a[i]||!N[i].some(Boolean)?'':';color:var(--o);font-weight:600')}))),el('tr',{},el('td',{text:'Best',style:'padding:4px 5px'}),...O.a.map(x=>el('td',{text:String(x),style:c}))))));m.textContent=`${n} days of experience. The learnt rule would earn ${neg(r)} a day, the best one ${o.toFixed(2)}.`}
  const go=k=>{s=mdLearn(R,Q,N,k,s);n+=k;draw()};body('d-learn').append(t,m,row(btn('100 days',()=>go(100)),btn('1000 days',()=>go(1000),'btn quiet'),btn('20 000 days',()=>go(20000),'btn quiet'),btn('Forget all',reset,'btn quiet')));reset()})();
}
if(typeof module!=='undefined')module.exports={mdP,MD,mdNext,mdGain,mdQ,mdSweep,mdSolve,mdRun,mdLearn,mdBest};
