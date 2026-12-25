/* Three readouts */
(()=>{
  const PAIRS=[['A graph and its double',[[1,0],[0,1],[1,1]],[[1,0],[0,1],[1,1],[1,0],[0,1],[1,1]]],['Same values, different counts',[[1,0],[0,1],[0,1]],[[1,0],[1,0],[0,1]]],['Different values',[[2,0],[0,1],[1,1]],[[1,0],[0,1],[1,1]]]];let q=0;const T=el('div',{style:'overflow-x:auto'}),m=say();
  function draw(){tabs.forEach((b,i)=>b.setAttribute('aria-pressed',i===q?'true':'false'));const [_,F1,F2]=PAIRS[q],f=v=>'('+v.map(x=>+x.toFixed(2)).join(', ')+')',same=(a,b)=>a.every((x,i)=>Math.abs(x-b[i])<1e-9);
    const rows=['mean','max','sum'].map(h=>{const a=gnRead(F1,h),b=gnRead(F2,h);return[h,a,b,same(a,b)]});
    T.replaceChildren(el('table',{class:'nums',style:'min-width:0'},el('thead',{},el('tr',{},el('th',{text:'Readout'}),el('th',{text:'Graph 1, '+F1.length+' nodes'}),el('th',{text:'Graph 2, '+F2.length+' nodes'}),el('th',{text:'Told apart'}))),el('tbody',{},...rows.map(([h,a,b,s])=>el('tr',{},el('th',{text:h}),el('td',{text:f(a)}),el('td',{text:f(b)}),el('td',{text:s?'no':'yes',style:s?'color:var(--r);font-weight:600':''}))))));
    m.textContent=`Node features: graph 1 ${F1.map(f).join(' ')}; graph 2 ${F2.map(f).join(' ')}. `+['The mean and the maximum see only proportions and values; the sum sees the size.','The maximum sees that both values occur, not how often; mean and sum see the counts.','When the values themselves differ, every readout notices.'][q]}
  const tabs=PAIRS.map((p,i)=>btn(p[0],()=>{q=i;draw()},''));const bar=el('div',{class:'seg',role:'group','aria-label':'Pair of graphs'});tabs.forEach(b=>bar.append(b));
  body('d-read').append(bar,T,m);draw();
})();

/* Top-k pooling */
(()=>{
  const E=[[0,1],[0,2],[1,2],[2,3],[3,4],[4,5],[4,6],[5,6],[6,7],[3,7]],F=[[0.9,0.1],[0.8,0.3],[0.6,0.5],[0.2,0.4],[0.1,0.9],[0.3,0.8],[0.4,0.7],[0.5,0.2]],P=[[40,40],[40,150],[130,95],[220,95],[320,40],[400,95],[320,150],[220,170]];
  let ang=0,k=4;const pic=svg(440,200,'Graph with the top nodes kept'),T=el('div',{}),m=say();
  function draw(){const p=[Math.cos(ang*Math.PI/180),Math.sin(ang*Math.PI/180)],r=gnTopK(F,p,k),keep=new Set(r.idx),E2=E.filter(e=>keep.has(e[0])&&keep.has(e[1]));
    const nb=Array.from({length:8},()=>[]);E2.forEach(e=>{nb[e[0]].push(e[1]);nb[e[1]].push(e[0])});const seen=new Set();let comp=0;r.idx.forEach(s=>{if(seen.has(s))return;comp++;const Q=[s];seen.add(s);while(Q.length){const x=Q.pop();nb[x].forEach(y=>{if(!seen.has(y)){seen.add(y);Q.push(y)}})}});
    ndDraw(pic,P,E,{r:()=>15,lin:true,lsize:10.5,label:i=>r.y[i].toFixed(2),fill:i=>keep.has(i)?'var(--o)':'var(--rule)',estroke:(q,e)=>keep.has(e[0])&&keep.has(e[1])?'var(--o)':'var(--rule)',ewidth:(q,e)=>keep.has(e[0])&&keep.has(e[1])?2.6:1,dash:(q,e)=>!(keep.has(e[0])&&keep.has(e[1]))});
    T.replaceChildren(el('dl',{class:'nums'},el('dt',{text:'Projection vector p'}),el('dd',{text:'('+p.map(x=>x.toFixed(2)).join(', ')+')'}),el('dt',{text:'Kept nodes'}),el('dd',{text:String(k)}),el('dt',{text:'Edges left'}),el('dd',{text:String(E2.length)}),el('dt',{text:'Pieces'}),el('dd',{text:String(comp)})));
    m.textContent=`Each label is the node's score, its two features projected onto p. ${comp>1?`The pooled graph has fallen into ${comp} pieces: information cannot pass between them in later layers.`:'The kept nodes are still connected.'}`}
  body('d-topk').append(el('div',{style:'max-width:460px'},pic),slider('Direction of p, degrees',0,360,5,ang,v=>v+'°',v=>{ang=v;draw()}),slider('Nodes kept, k',1,8,1,k,v=>String(v),v=>{k=v;draw()}),T,m);draw();
})();

/* Two super nodes */
(()=>{
  const A=emAdj(34,KARATE),Y=emEigenmap(A,1).Y.map(y=>y[0]);let soft=0;const T=el('div',{}),pic=svg(440,150,'Two super nodes and the edges between them'),m=say();
  const sc=Math.max(...Y.map(Math.abs));
  function draw(){const S=Y.map(y=>{if(soft===0)return y>0?[0,1]:[1,0];const z=gnSoft([0,y/sc*(6/soft)]);return z}),Ao=gnMul(gnMul(gnT(S),A),S),sz=[0,1].map(k=>S.reduce((s,r)=>s+r[k],0));
    pic.replaceChildren();const C=[[110,75],[330,75]];pic.append(S0('line',{x1:C[0][0],y1:75,x2:C[1][0],y2:75,stroke:'var(--mut)','stroke-width':1+Ao[0][1]/3}),S0('text',{x:220,y:65,'text-anchor':'middle','font-size':12,fill:'var(--ink)'},'between: '+Ao[0][1].toFixed(1)));
    C.forEach((c,k)=>pic.append(S0('circle',{cx:c[0],cy:c[1],r:20+sz[k],fill:k?'var(--o)':'var(--b)',opacity:.9}),S0('text',{x:c[0],y:c[1]+4,'text-anchor':'middle','font-size':12,fill:'#fff','font-weight':600},Ao[k][k].toFixed(1))));
    T.replaceChildren(el('dl',{class:'nums'},el('dt',{text:'Super node sizes'}),el('dd',{text:sz.map(x=>x.toFixed(1)).join(' and ')}),el('dt',{text:'Sᵀ A S'}),el('dd',{text:'['+Ao.map(r=>r.map(x=>x.toFixed(1)).join(', ')).join('; ')+']'})));
    m.textContent=soft===0?'Hard assignment by the sign of the first Laplacian eigenvector. The diagonal of SᵀAS counts each edge inside a super node twice; the off-diagonal counts the edges between them.':'Softer assignment: members near the boundary belong partly to both super nodes, so weight moves from inside to between.'}
  const S0=S;body('d-diff').append(el('div',{style:'max-width:460px'},pic),slider('Softness',0,10,0.5,soft,v=>v.toFixed(1),v=>{soft=v;draw()}),T,m);draw();
})();
