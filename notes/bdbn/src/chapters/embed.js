const EB_N=['A','B','C','D','E','F'];
/* A graph as matrices */
(()=>{
  let E=[[0,1],[0,2],[1,2],[2,3],[3,4],[3,5],[4,5]],view=2,sel=null;const P=[[40,40],[40,150],[130,95],[240,95],[330,40],[330,150]];
  const pic=svg(370,190,'Graph; click two nodes to toggle an edge'),T=el('div',{style:'overflow-x:auto'}),m=say();
  function mat(){const A=emAdj(6,E),d=emDeg(A);return[EB_N.map((_,i)=>EB_N.map((_,j)=>+(i===j))),A.map((r,i)=>r.map((_,j)=>i===j?d[i]:0)),A,emInc(6,E),emLap(A)][view]}
  function draw(){tabs.forEach((b,i)=>b.setAttribute('aria-pressed',i===view?'true':'false'));
    ndDraw(pic,P,E,{r:()=>15,label:i=>EB_N[i],lin:true,lsize:13,fill:i=>i===sel?'var(--o)':'var(--b)',click:i=>{if(sel===null)sel=i;else{if(sel!==i){const k=E.findIndex(e=>(e[0]===sel&&e[1]===i)||(e[0]===i&&e[1]===sel));if(k>=0)E.splice(k,1);else E.push([Math.min(sel,i),Math.max(sel,i)])}sel=null}draw()},name:i=>'Node '+EB_N[i]});
    const M=mat(),cols=view===3?E.map((e,k)=>EB_N[e[0]]+EB_N[e[1]]):EB_N;
    T.replaceChildren(el('table',{class:'nums',style:'min-width:0'},el('thead',{},el('tr',{},el('th',{text:''}),...cols.map(c=>el('th',{text:c})))),el('tbody',{},...M.map((r,i)=>el('tr',{},el('th',{text:EB_N[i]}),...r.map(x=>el('td',{text:x<0?'−'+(-x):String(x),style:x?'font-weight:600':'color:var(--mut)'})))))));
    const A=emAdj(6,E);m.textContent=[`One-hot: the same whatever the edges. Every node is equally far from every other.`,`Degree: ${emDeg(A).join(', ')}. How many links, but not to whom.`,`Adjacency: row sums are the degrees, ${emDeg(A).join(', ')}. ${E.length} edges, ${2*E.length} ones.`,`Incidence: ${E.length} columns, one per edge, each summing to 2. It changes size when an edge is added.`,`Laplacian, D − A: every row sums to 0. The next chapter uses it to embed nodes.`][view]}
  const tabs=['One-hot','Degree','Adjacency','Incidence','Laplacian'].map((t,i)=>btn(t,()=>{view=i;draw()},''));const bar=el('div',{class:'seg',role:'group','aria-label':'Matrix'});tabs.forEach(b=>bar.append(b));
  body('d-mats').append(bar,el('div',{style:'max-width:390px'},pic),T,m);draw();
})();

/* Fit an embedding */
(()=>{
  const E=[[0,1],[0,2],[1,2],[2,3],[3,4],[3,5],[4,5]],A=emAdj(6,E),A2=A.map((r,i)=>r.map((_,j)=>A[i].reduce((s,x,k)=>s+x*A[k][j],0)));
  let sim=0,Z,seed=1,steps=0;const pic=svg(320,320,'Two-dimensional embedding of the six nodes'),m=say(),T=el('div',{});
  function reset(){const r=emRnd(seed);Z=A.map(()=>[r()-.5,r()-.5]);steps=0}
  function draw(){tabs.forEach((b,i)=>b.setAttribute('aria-pressed',i===sim?'true':'false'));const Sm=sim?A2:A;pic.replaceChildren();
    const X=x=>160+x*110,Y=y=>160-y*110;pic.append(S('line',{x1:0,y1:160,x2:320,y2:160,stroke:'var(--rule)'}),S('line',{x1:160,y1:0,x2:160,y2:320,stroke:'var(--rule)'}));
    E.forEach(e=>pic.append(S('line',{x1:X(Z[e[0]][0]),y1:Y(Z[e[0]][1]),x2:X(Z[e[1]][0]),y2:Y(Z[e[1]][1]),stroke:'var(--mut)','stroke-dasharray':'3 3'})));
    Z.forEach((z,i)=>pic.append(S('circle',{cx:X(z[0]),cy:Y(z[1]),r:12,fill:i<3?'var(--b)':'var(--o)'}),S('text',{x:X(z[0]),y:Y(z[1])+4,'text-anchor':'middle','font-size':11,style:'fill:#fff;font-weight:600'},EB_N[i])));
    T.replaceChildren(el('dl',{class:'nums'},el('dt',{text:'Gradient steps'}),el('dd',{text:String(steps)}),el('dt',{text:'Loss'}),el('dd',{text:emPairLoss(Sm,Z).toFixed(3)})));
    m.textContent=steps?`The dot product of two vectors now approximates ${sim?'the number of two-step paths between':'whether there is an edge between'} the nodes. Dashed lines are the graph's edges, drawn between the embedded points: each triangle has gathered on its own side.`:'Random starting vectors. Each step moves every vector to reduce the loss.'}
  const tabs=['Similarity: adjacency','Similarity: two-step paths'].map((t,i)=>btn(t,()=>{sim=i;reset();draw()},''));const bar=el('div',{class:'seg',role:'group','aria-label':'Similarity'});tabs.forEach(b=>bar.append(b));
  reset();body('d-encdec').append(bar,el('div',{style:'max-width:340px'},pic),row(btn('10 steps',()=>{emFit(sim?A2:A,Z,10,sim?0.005:0.02);steps+=10;draw()}),btn('200 steps',()=>{emFit(sim?A2:A,Z,200,sim?0.005:0.02);steps+=200;draw()},'btn quiet'),btn('New start',()=>{seed++;reset();draw()},'btn quiet')),T,m);draw();
})();
