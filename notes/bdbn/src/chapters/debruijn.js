/* Build a de Bruijn graph */
(()=>{
  const SEQ=[['Short','ATCGATCAGTCA'],['With repeats','TTACGTACGTTAGCACGTAGGCTTACG'],['No repeats','GCATTACGGATTC']];let q=0,k=3;
  const pic=svg(480,330,'De Bruijn graph'),T=el('div',{}),m=say(),sp=el('div',{class:'mono',style:'display:flex;flex-wrap:wrap;gap:4px 12px;margin:6px 0;font-size:12.5px'});
  function draw(){tabs.forEach((b,i)=>b.setAttribute('aria-pressed',i===q?'true':'false'));const s=SEQ[q][1],K=dnKmers(s,k),G=dnGraph(K),idx={};G.V.forEach((v,i)=>idx[v]=i);
    const E=G.E.map(e=>[idx[e[0]],idx[e[1]]]),P=ndLayout(G.V.length,E,{W:480,H:330,iter:600,len:k>4?55:62});
    const path=asEuler(G.E),on={};(path||[]).forEach((i,j)=>on[i]=j);
    const d=asBal(G.E),off=G.V.filter(v=>d[v].i!==d[v].o);
    ndDraw(pic,P,E,{multi:true,dir:true,mid:'ahdb',r:()=>k>5?7:9,label:i=>G.V[i],lsize:k>5?8.5:10,fill:i=>off.includes(G.V[i])?'var(--r)':'var(--b)',estroke:()=>'var(--o)',ewidth:()=>1.4});
    const all=asEulerAll(G.E,50),ov=dnOverlap(K);
    T.replaceChildren(el('dl',{class:'nums'},el('dt',{text:'De Bruijn graph'}),el('dd',{text:G.V.length+' nodes, '+G.E.length+' edges'}),el('dt',{text:'Overlap graph'}),el('dd',{text:K.length+' nodes, '+ov.E.length+' edges'}),el('dt',{text:'Strings that fit the reads'}),el('dd',{text:all.length>=50?'50 or more':String(all.length)})));
    sp.replaceChildren(...all.slice(0,6).map(x=>el('span',{text:x,style:x===s?'color:var(--o);font-weight:600':''})));
    m.textContent=`Red nodes are out of balance: ${off.join(' and ')}, the start and end of the path. `+(all.length===1?'Only one string uses every edge once, the original.':`${all.length>=50?'At least 50':all.length} different strings use every edge once${all.length>6?'; the first six are listed':''}. The original, in orange, is only one of them. Raise k to break the repeats.`)}
  const tabs=SEQ.map((x,i)=>btn(x[0],()=>{q=i;draw()},''));const bar=el('div',{class:'seg',role:'group','aria-label':'Sequence'});tabs.forEach(b=>bar.append(b));
  body('d-dbg').append(bar,slider('k',3,8,1,k,v=>String(v),v=>{k=v;draw()}),el('div',{style:'overflow-x:auto'},el('div',{style:'min-width:440px'},pic)),T,sp,m);draw();
})();

/* Hierholzer, step by step */
(()=>{
  const s='ATCGATCAGTCA',K=dnKmers(s,3),G=dnGraph(K),idx={};G.V.forEach((v,i)=>idx[v]=i);const E=G.E.map(e=>[idx[e[0]],idx[e[1]]]);
  const P=ndLayout(G.V.length,E,{W:440,H:260,iter:600,len:70}),pic=svg(440,260,'Hierholzer on a de Bruijn graph'),m=say(),T=el('div',{});
  let stack,path,out,log;
  function reset(){out={};G.E.forEach((e,i)=>(out[e[0]]=out[e[0]]||[]).push(i));Object.keys(out).forEach(v=>out[v].sort((a,b)=>G.E[a][2]<G.E[b][2]?-1:1).reverse());stack=[['AT',-1]];path=[];log='Start at AT, the node with one more arrow out than in.'}
  function step(){if(!stack.length)return;const top=stack[stack.length-1],L=out[top[0]];
    if(L&&L.length){const i=L.pop();stack.push([G.E[i][1],i]);log=`Walk along ${G.E[i][2]} to ${G.E[i][1]}.`}
    else{stack.pop();if(top[1]>=0){path.push(top[1]);const left=G.E.length-path.length-(stack.length-1);log=`Stuck at ${top[0]}: no unused arrow. Move ${G.E[top[1]][2]} to the finished part`+(left>0?`, and back up to look for unused arrows (${left} still unwalked).`:'.')}}}
  function draw(){const inWalk=new Set(stack.map(x=>x[1])),done=new Set(path);
    ndDraw(pic,P,E,{multi:true,dir:true,mid:'ahhz',r:()=>10,lsize:10.5,label:i=>G.V[i],fill:i=>stack.length&&G.V[i]===stack[stack.length-1][0]?'var(--o)':'var(--b)',
      estroke:(q)=>done.has(q)?'var(--ink)':inWalk.has(q)?'var(--o)':'var(--rule)',ewidth:(q)=>done.has(q)||inWalk.has(q)?2.4:1.2,dash:(q)=>done.has(q)?'5 3':''});
    const fin=path.slice().reverse();T.replaceChildren(el('dl',{class:'nums'},el('dt',{text:'Current walk'}),el('dd',{text:stack.map(x=>x[0]).join(' → '),style:'white-space:normal;overflow-wrap:anywhere'}),el('dt',{text:'Finished, from the end'}),el('dd',{text:fin.length?asSpellE(G.E,fin):'–'})));
    m.textContent=stack.length?log:`Done: ${asSpellE(G.E,path.slice().reverse())}. Every edge used once. The first walk got stuck at CA with four arrows unused; the loop TCG, CGA, GAT, ATC was spliced in at TC.`}
  reset();body('d-hier').append(el('div',{style:'max-width:460px'},pic),row(btn('Step',()=>{step();draw()}),btn('Finish',()=>{while(stack.length)step();draw()},'btn quiet'),btn('Start again',()=>{reset();draw()},'btn quiet')),T,m);draw();
})();
