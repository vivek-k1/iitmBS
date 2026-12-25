const WK_P=ndLayout(34,KARATE,{W:360,H:300,iter:700,len:42}),WK_A=emAdj(34,KARATE),WK_NB=emNb(WK_A);
/* Walks as sentences */
(()=>{
  let T=8,win=2,seed=1,ctr=3;const pic=svg(360,300,'A random walk on the karate club'),chips=el('div',{style:'display:flex;flex-wrap:wrap;gap:4px;margin:8px 0'}),m=say();let w;
  function make(){w=emWalk(WK_NB,0,T,1,1,emRnd(seed*31));ctr=Math.min(ctr,T-1)}
  function draw(){const on=new Set(w);const E=KARATE.map(e=>[e[0],e[1]]),step=(a,b)=>w.some((x,k)=>k&&((w[k-1]===a&&x===b)||(w[k-1]===b&&x===a)));
    ndDraw(pic,WK_P,E,{r:i=>i===w[0]?8:6,fill:i=>i===w[ctr]?'var(--o)':on.has(i)?'var(--b)':'var(--rule)',estroke:(k,e)=>step(e[0],e[1])?'var(--b)':'var(--rule)',ewidth:(k,e)=>step(e[0],e[1])?2.4:.7});
    chips.replaceChildren(...w.map((x,k)=>btn(String(x+1),()=>{ctr=k;draw()},k===ctr?'btn':Math.abs(k-ctr)<=win?'btn quiet':'btn quiet')));
    [...chips.children].forEach((b,k)=>{if(Math.abs(k-ctr)>win)b.style.opacity='.45'});
    const pairs=w.filter((x,k)=>k!==ctr&&Math.abs(k-ctr)<=win).map(x=>x+1);
    m.textContent=`The walk is a sentence of ${T} nodes, starting at member 1. With window ${win}, the context of position ${ctr+1} (member ${w[ctr]+1}) is ${pairs.join(', ')}: skip-gram learns to predict these from member ${w[ctr]+1}. Click a node in the sentence to move the centre.`}
  make();body('d-rw').append(el('div',{style:'max-width:380px'},pic),slider('Walk length, T',2,15,1,T,v=>String(v),v=>{T=v;make();draw()}),slider('Window, s',1,4,1,win,v=>String(v),v=>{win=v;draw()}),chips,row(btn('New walk',()=>{seed++;make();draw()},'btn quiet')),m);draw();
})();

/* DeepWalk on the karate club */
(()=>{
  let seed=1,Z=null,ep=3;const pic=svg(320,300,'DeepWalk vectors of the karate club'),m=say();
  function cen(Z){let ok=0;for(let i=0;i<34;i++){const c=[0,1].map(k=>{const S0=Z.filter((z,j)=>j!==i&&KARATE_CLUB[j]===k);return S0[0].map((_,d)=>S0.reduce((a,z)=>a+z[d],0)/S0.length)});const d=c.map(cc=>cc.reduce((a,x,dd)=>a+(x-Z[i][dd])**2,0));if((d[1]<d[0]?1:0)===KARATE_CLUB[i])ok++}return ok}
  function train(){const r=emRnd(seed);Z=emSkip(34,emPairs(emWalks(WK_NB,10,10,1,1,r),3),2,ep,4,0.05,r)}
  function draw(){pic.replaceChildren();if(!Z){m.textContent='Press Train: 340 walks of length 10, window 3, four negative samples per pair, vectors of length 2.';return}
    const xs=Z.map(z=>z[0]),ys=Z.map(z=>z[1]),mn=a=>Math.min(...a),mx=a=>Math.max(...a),X=x=>20+280*(x-mn(xs))/(mx(xs)-mn(xs)||1),Y=y=>280-260*(y-mn(ys))/(mx(ys)-mn(ys)||1);
    Z.forEach((z,i)=>pic.append(S('circle',{cx:X(z[0]),cy:Y(z[1]),r:i===0||i===33?8:5.5,fill:KARATE_CLUB[i]?'var(--o)':'var(--b)',stroke:'var(--bg)'})));
    m.textContent=`Leaving each member out in turn and assigning it to the nearer faction centre gets ${cen(Z)} of 34 right. The method saw only the walks; the colours were added afterwards. A new start gives a different, often rotated or mirrored picture with the same grouping.`}
  body('d-dw').append(el('div',{style:'max-width:340px'},pic),slider('Epochs',1,10,1,ep,v=>String(v),v=>{ep=v}),row(btn('Train',()=>{train();draw()}),btn('Train from a new start',()=>{seed++;train();draw()},'btn quiet')),m);draw();
})();

/* Set p and q */
(()=>{
  let p=1,q=1,seed=1;const pic=svg(360,300,'One biased walk on the karate club'),T=el('div',{}),m=say();
  const D=Array.from({length:34},(_,u)=>{const d=Array(34).fill(-1),Q=[u];d[u]=0;while(Q.length){const x=Q.shift();WK_NB[x].forEach(y=>{if(d[y]<0){d[y]=d[x]+1;Q.push(y)}})}return d});
  function draw(){const r=emRnd(seed*7+1),w=emWalk(WK_NB,0,10,p,q,r);let dist=0,uniq=0,c=0;const r2=emRnd(99);for(let k=0;k<100;k++)for(let u=0;u<34;u++){const x=emWalk(WK_NB,u,10,p,q,r2);dist+=D[u][x[x.length-1]];uniq+=new Set(x).size;c++}
    const step=(a,b)=>w.some((x,k)=>k&&((w[k-1]===a&&x===b)||(w[k-1]===b&&x===a)));
    ndDraw(pic,WK_P,KARATE,{r:i=>i===w[0]?8:6,fill:i=>i===w[0]?'var(--o)':w.includes(i)?'var(--b)':'var(--rule)',estroke:(k,e)=>step(e[0],e[1])?'var(--b)':'var(--rule)',ewidth:(k,e)=>step(e[0],e[1])?2.4:.7});
    T.replaceChildren(el('dl',{class:'nums'},el('dt',{text:'Distinct nodes in a walk of 10'}),el('dd',{text:(uniq/c).toFixed(2)}),el('dt',{text:'Steps from the start at the end'}),el('dd',{text:(dist/c).toFixed(2)})));
    m.textContent=`Averages over 100 walks from every member. `+(p<1&&q>1?'Small p and large q: the walk keeps returning and stays near its start.':p>1&&q<1?'Large p and small q: the walk avoids going back and wanders outward.':p===1&&q===1?'p = q = 1: the uniform walk of DeepWalk.':'Mixed settings: compare the averages with p = q = 1.')}
  body('d-n2v').append(el('div',{style:'max-width:380px'},pic),slider('Return, p',0.25,4,0.25,p,v=>v.toFixed(2),v=>{p=v;draw()}),slider('In-out, q',0.25,4,0.25,q,v=>v.toFixed(2),v=>{q=v;draw()}),row(btn('Another walk',()=>{seed++;draw()},'btn quiet')),T,m);draw();
})();
