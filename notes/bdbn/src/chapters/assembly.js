/* Slide the window */
(()=>{
  const G='GCATTACGGATTCAT';let k=3;const box=el('div',{style:'display:flex;flex-wrap:wrap;gap:6px;margin:8px 0'}),T=el('div',{}),m=say();
  function draw(){const K=dnKmers(G,k),c={};K.forEach(x=>c[x]=(c[x]||0)+1);const rep=Object.keys(c).filter(x=>c[x]>1);
    box.replaceChildren(...K.map(x=>el('span',{class:'mono',text:x,style:'padding:2px 6px;border:1px solid var(--rule);border-radius:4px'+(c[x]>1?';background:var(--r);color:#fff':'')})));
    T.replaceChildren(el('dl',{class:'nums'},el('dt',{text:'Length of the sequence'}),el('dd',{text:String(G.length)}),el('dt',{text:'k-mers, n − k + 1'}),el('dd',{text:String(K.length)}),el('dt',{text:'Distinct k-mers'}),el('dd',{text:String(Object.keys(c).length)}),el('dt',{text:'Possible k-mers, 4^k'}),el('dd',{text:Math.pow(4,k).toLocaleString('en-GB')})));
    m.textContent=rep.length?`${rep.join(' and ')} occur${rep.length>1?'':'s'} more than once, in red. Repeated k-mers are what make assembly ambiguous.`:`At k = ${k} every k-mer is unique. Longer words make repeats rarer, but real reads cannot be made arbitrarily long.`}
  body('d-kmers').append(el('p',{class:'mono',text:G,style:'font-size:16px;letter-spacing:1px'}),slider('k',1,8,1,k,v=>String(v),v=>{k=v;draw()}),box,T,m);draw();
})();

/* Assemble by hand */
(()=>{
  const K=dnKmers('GCATTACGGATTC',3),order=[2,9,10,0,5,7,1,3,8,4,6];let path=[0];
  const pool=el('div',{style:'display:flex;flex-wrap:wrap;gap:6px;margin:8px 0'}),str=el('p',{class:'mono',style:'font-size:17px;letter-spacing:1px;margin:6px 0'}),m=say();
  const pic=svg(460,220,'Overlap graph of the k-mers');
  const C0=ndCircle(K.length,{W:460,H:220,pad:26}),P=K.map((_,i)=>C0[order.indexOf(i)]);const E=dnOverlap(K).E;
  function draw(){const used=new Set(path),last=K[path[path.length-1]],nxt=order.filter(i=>!used.has(i)&&K[i].slice(0,2)===last.slice(1));
    str.textContent=asSpellK(K,path);
    pool.replaceChildren(...order.filter(i=>!used.has(i)).map(i=>{const ok=nxt.includes(i);const b=btn(K[i],()=>{if(ok){path.push(i);draw()}},ok?'btn':'btn quiet');if(!ok)b.disabled=true;return b}));
    const onE=(a,b)=>path.some((x,j)=>j&&path[j-1]===a&&x===b);
    ndDraw(pic,P,E,{dir:true,mid:'ahov',r:()=>15,lin:true,lsize:9.5,label:i=>K[i],fill:i=>used.has(i)?'var(--o)':'var(--b)',estroke:(q,e)=>onE(e[0],e[1])?'var(--o)':'var(--rule)',ewidth:(q,e)=>onE(e[0],e[1])?2.4:1});
    if(path.length===K.length)m.textContent=`Every k-mer used: ${asSpellK(K,path)}, ${K.length} k-mers plus k − 1 = ${K.length+2} letters. In the graph this is a path through every node once.`;
    else if(!nxt.length)m.textContent=`Dead end: nothing starts with ${last.slice(1)}, but ${K.length-path.length} k-mers are left. Go back and take the other branch.`;
    else m.textContent=nxt.length>1?`Two k-mers start with ${last.slice(1)}: a choice. The wrong one leads to a dead end.`:`Only ${K[nxt[0]]} overlaps ${last}.`}
  body('d-recon').append(str,pool,row(btn('Undo',()=>{if(path.length>1)path.pop();draw()},'btn quiet'),btn('Start again',()=>{path=[0];draw()},'btn quiet')),el('div',{style:'overflow-x:auto'},el('div',{style:'min-width:420px'},pic)),m);draw();
})();

/* Shotgun a genome */
(()=>{
  const G=2000,L=100;let c=2,seed=1;const pic=svg(460,110,'Covered and uncovered stretches of a genome'),T=el('div',{}),m=say();
  function draw(){const r=dnRnd(seed*7919);const res=asCover(G,Math.round(c*G/L),L,r);pic.replaceChildren();
    const w=440/G;let i=0;while(i<G){let j=i;while(j<G&&res.cov[j]===res.cov[i])j++;pic.append(S('rect',{x:10+i*w,y:30,width:(j-i)*w,height:40,fill:res.cov[i]?'var(--b)':'var(--r)'}));i=j}
    pic.append(S('text',{x:10,y:20,'font-size':11,fill:'var(--mut)'},'genome of 2,000 bases, reads of 100'),S('text',{x:10,y:95,'font-size':11,fill:'var(--mut)'},'red: not read at all'));
    T.replaceChildren(el('dl',{class:'nums'},el('dt',{text:'Reads'}),el('dd',{text:String(Math.round(c*G/L))}),el('dt',{text:'Share not covered'}),el('dd',{text:(100*res.uncovered).toFixed(1)+'%'}),el('dt',{text:'Expected, e^−c'}),el('dd',{text:(100*Math.exp(-c)).toFixed(1)+'%'}),el('dt',{text:'Gaps'}),el('dd',{text:String(res.gaps)})));
    m.textContent=c<3?'At low coverage the genome falls apart into many pieces.':c<6?'Gaps get rare quickly: each extra unit of coverage divides the missing share by about e.':'Almost nothing is missed. The rest of the coverage goes to outvoting errors.'}
  body('d-cover').append(el('div',{style:'max-width:480px'},pic),slider('Coverage, c',0.5,10,0.5,c,v=>v.toFixed(1),v=>{c=v;draw()}),row(btn('New reads',()=>{seed++;draw()},'btn quiet')),T,m);draw();
})();
