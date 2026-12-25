/* Infer a network from expression */
(()=>{
  let n=60,noise=0.5,th=0.1,dpi=false,seed=1;
  const pic=svg(420,300,'True and inferred edges among seven genes'),m=say(),T=el('div',{});
  const P=[[70,60],[190,30],[190,140],[310,90],[90,230],[220,250],[350,230]];
  const truth=new Set(GR_TRUE.map(e=>[GR_GENES.indexOf(e[0]),GR_GENES.indexOf(e[1])].sort().join()));
  function draw(){
    const C=grCor(grSample(n,noise,seed)),E=grInfer(C,th,dpi),sc=grScore(E),got=new Set(E.map(e=>e[0]+','+e[1]));
    pic.replaceChildren();
    GR_TRUE.forEach(e=>{const a=GR_GENES.indexOf(e[0]),b=GR_GENES.indexOf(e[1]),k=[a,b].sort().join();if(!got.has(k))pic.append(S('line',{x1:P[a][0],y1:P[a][1],x2:P[b][0],y2:P[b][1],stroke:'var(--mut)','stroke-width':1.5,'stroke-dasharray':'4 4'}))});
    E.forEach(e=>{const ok=truth.has(e[0]+','+e[1]);pic.append(S('line',{x1:P[e[0]][0],y1:P[e[0]][1],x2:P[e[1]][0],y2:P[e[1]][1],stroke:ok?'var(--o)':'var(--r)','stroke-width':1+e[2]*2.2,'stroke-dasharray':ok?'':'7 4'}))});
    GR_GENES.forEach((g,i)=>pic.append(S('circle',{cx:P[i][0],cy:P[i][1],r:16,fill:'var(--b)'}),S('text',{x:P[i][0],y:P[i][1]+5,'text-anchor':'middle','font-size':13,fill:'#fff','font-weight':600},g)));
    T.replaceChildren(el('dl',{class:'nums'},el('dt',{text:'Real edges found'}),el('dd',{text:sc.tp+' of 6'}),el('dt',{text:'False edges'}),el('dd',{text:String(sc.fp)}),el('dt',{text:'Precision'}),el('dd',{text:sc.prec.toFixed(2)}),el('dt',{text:'Recall'}),el('dd',{text:sc.rec.toFixed(2)})));
    const miss=GR_TRUE.filter(e=>!got.has([GR_GENES.indexOf(e[0]),GR_GENES.indexOf(e[1])].sort().join())).map(e=>e[0]+e[1]);
    m.textContent=`Orange: a real edge found. Red dashes: a false edge. Grey dashes: a real edge missed${miss.length?' ('+miss.join(', ')+')':''}. `+(dpi?'Pruning has cut the weakest edge of each triangle. Most false edges go, but where two paths from A meet at D, a real edge can go too.':sc.fp?'The false edges join genes linked only through a middleman, such as A and D, or two targets of the same factor, B and C.':'No false edges at this threshold, but real ones may be missing.')}
  body('d-infer').append(el('div',{style:'max-width:440px'},pic),
    slider('Samples',10,300,10,n,v=>String(v),v=>{n=v;draw()}),slider('Noise',0.1,2,0.1,noise,v=>v.toFixed(1),v=>{noise=v;draw()}),
    slider('Threshold, nats',0,0.8,0.02,th,v=>v.toFixed(2),v=>{th=v;draw()}),
    row(btn('Prune triangles',function(){dpi=!dpi;this.setAttribute('aria-pressed',dpi?'true':'false');this.textContent=dpi?'Pruning on':'Prune triangles';draw()},'btn quiet'),btn('New data',()=>{seed++;draw()},'btn quiet')),T,m);draw();
})();

/* Two small circuits */
(()=>{
  const C=[{name:'Toggle switch',rules:{A:s=>!s.B,B:s=>!s.A,C:s=>s.A},txt:{A:'A = not B',B:'B = not A',C:'C = A'}},
           {name:'Ring of three',rules:{A:s=>!s.C,B:s=>s.A,C:s=>s.B},txt:{A:'A = not C',B:'B = A',C:'C = B'}}];
  let k=0,st={A:1,B:1,C:0},hist=[];
  const box=el('div',{}),m=say(),rl=el('div',{class:'mono',style:'display:flex;flex-wrap:wrap;gap:6px 18px;margin:8px 0'}),seq=el('div',{style:'display:flex;flex-wrap:wrap;gap:6px;margin:8px 0'});
  function draw(){
    tabs.forEach((b,i)=>b.setAttribute('aria-pressed',i===k?'true':'false'));rl.replaceChildren(...Object.values(C[k].txt).map(t=>el('span',{text:t})));
    box.replaceChildren(...['A','B','C'].map(g=>btn(g+(st[g]?' on':' off'),()=>{st={...st,[g]:1-st[g]};hist=[];draw()},st[g]?'btn':'btn quiet')));
    const all=hist.concat([st]);seq.replaceChildren(el('span',{text:'States, as A B C:',style:'color:var(--mut);align-self:center'}),...all.map((s,i)=>el('span',{class:'mono',text:grKey(s),style:'padding:2px 6px;border:1px solid var(--rule);border-radius:4px'+(i===all.length-1?';background:var(--o);color:#fff':'')})));
    const A=grAttractors(C[k].rules,['A','B','C']),r=grRun(C[k].rules,st),cyc=r.cycle.map(grKey);
    m.textContent=`From ${grKey(st)} the circuit ends in ${cyc.length===1?'the fixed point '+cyc[0]:'a cycle of '+cyc.length+' states: '+cyc.join(' → ')}. This circuit has ${A.length} attractor${A.length>1?'s':''}: `+A.map(a=>(a.states.length===1?a.states[0]:a.states.join('→'))+' ('+a.basin+' of 8 starts)').join(', ')+'.'}
  const tabs=C.map((c,i)=>btn(c.name,()=>{k=i;hist=[];draw()},''));const bar=el('div',{class:'seg',role:'group','aria-label':'Circuit'});tabs.forEach(b=>bar.append(b));
  body('d-bool').append(bar,rl,el('p',{text:'Starting state (tap a gene to switch it):',style:'margin:6px 0 2px'}),box,seq,
    row(btn('Step',()=>{hist.push(st);st=grStep(C[k].rules,st);if(hist.length>14)hist.shift();draw()}),btn('Clear',()=>{hist=[];draw()},'btn quiet')),m);draw();
})();

/* Amplification in a cascade */
(()=>{
  let stages=3,gain=10;const pic=svg(440,170,'Molecules active at each stage, on a log scale'),m=say();
  function draw(){pic.replaceChildren();const v=[1];for(let i=0;i<stages;i++)v.push(v[i]*gain);const top=Math.log10(Math.max(...v))||1,w=400/(v.length);
    v.forEach((x,i)=>{const h=10+130*Math.log10(x)/Math.max(top,1);pic.append(S('rect',{x:20+i*w,y:150-h,width:w*0.7,height:h,fill:i?'var(--o)':'var(--b)'}),S('text',{x:20+i*w+w*0.35,y:165,'text-anchor':'middle','font-size':10.5,fill:'var(--mut)'},i?'stage '+i:'receptor'),S('text',{x:20+i*w+w*0.35,y:145-h,'text-anchor':'middle','font-size':10.5,fill:'var(--ink)'},x>=1e6?x.toExponential(0).replace('e+',' × 10^'):x.toLocaleString('en-GB')))});
    const f=v[v.length-1];m.textContent=`One active receptor, ${stages} stage${stages>1?'s':''}, each active molecule switching on ${gain} of the next: ${f.toLocaleString('en-GB')} molecules at the end, ${gain} to the power ${stages}. Gain multiplies, so a few stages turn a handful of signalling molecules into a large response.`}
  body('d-cascade').append(el('div',{style:'max-width:460px'},pic),slider('Stages',1,5,1,stages,v=>String(v),v=>{stages=v;draw()}),slider('Gain per stage',2,50,1,gain,v=>String(v),v=>{gain=v;draw()}),m);draw();
})();
