/* four modules, four orders: r real, s stub, d driver for it */
(()=>{
  const M={Order:[210,34],Cart:[110,112],Payment:[310,112],Stock:[110,190]},Ed=[['Order','Cart'],['Order','Payment'],['Cart','Stock']];
  const O={td:['Top-down',[{Order:'r',Cart:'s',Payment:'s'},{Order:'r',Cart:'r',Payment:'s',Stock:'s'},{Order:'r',Cart:'r',Payment:'r',Stock:'s'},{Order:'r',Cart:'r',Payment:'r',Stock:'r'}]],
   bu:['Bottom-up',[{Stock:'r',Cart:'d'},{Stock:'r',Cart:'r',Order:'d'},{Stock:'r',Cart:'r',Payment:'r',Order:'d'},{Order:'r',Cart:'r',Payment:'r',Stock:'r'}]],
   sw:['Sandwich',[{Order:'r',Payment:'s',Cart:'s'},{Stock:'r',Cart:'d'},{Order:'r',Cart:'r',Payment:'r',Stock:'r'}]],bb:['Big bang',[{Order:'r',Cart:'r',Payment:'r',Stock:'r'}]]};
  let o='td',i=0;const m=say(),pic=el('div'),nx=btn('',()=>{i=(i+1)%O[o][1].length;draw()});
  function draw(){const S0=O[o][1],s=S0[i],p=svg(420,226,L('The modules and their stand-ins','Modules aur unke nakli'));p.style.cssText='display:block;width:100%;max-width:440px;margin:12px auto 0';
    Ed.forEach(([a,b])=>{if(s[a]&&s[b])p.append(S('line',{x1:M[a][0],y1:M[a][1]+20,x2:M[b][0],y2:M[b][1]-22,style:'stroke:var(--mut);stroke-width:2','marker-end':'url(#ah)'}))});
    for(const n in M){const[x,y]=M[n],t=s[n],nm=t==='s'?'stub: '+n:t==='d'?'driver':n;p.append(S('rect',{x:x-66,y:y-20,width:132,height:40,rx:8,style:`fill:var(${t==='r'?'--at':'--bg'});stroke:var(${t==='r'?'--b':t?'--o':'--rule'});stroke-width:2;stroke-dasharray:${t==='r'?'none':'5 4'}`}),S('text',{x,y:y+5,'text-anchor':'middle',style:`font:600 14px "Plex Sans",sans-serif;fill:var(${t?'--ink':'--mut'})`},t?nm:'…'))}
    pic.replaceChildren(p);const cnt=k=>new Set(S0.flatMap(z=>Object.entries(z).filter(e=>e[1]===k).map(e=>e[0]))).size,ns=cnt('s'),nd=cnt('d');
    m.textContent=(i===S0.length-1?L('All real modules together. ','Saare asli modules ek saath. '):L(`Step ${i+1} of ${S0.length}. `,`Step ${i+1} / ${S0.length}. `))+(o==='bb'?L('Nothing extra was written, but a failure can come from any of the four.','Kuch extra nahi likha, par failure chaaron mein se kahin se bhi aa sakta hai.'):L(`This order needs ${ns} stubs and ${nd} drivers in total.`,`Is tareeke mein kul ${ns} stubs aur ${nd} drivers lagte hain.`));
    nx.textContent=i===S0.length-1?L('From the start','Shuru se'):L('Next step','Agla step');nx.hidden=S0.length<2}
  body('d-order').append(row(choice('Order',Object.entries(O).map(([k,v])=>[v[0],k]),o,v=>{o=v;i=0;draw()})),pic,m,row(nx));onLang(draw);
})();
/* the metro gate */
(()=>{
  const T=[['Closed','Open',['Card, balance is enough','Card, balance kaafi hai']],['Closed','Closed',['Card, balance is low','Card, balance kam hai']],['Open','Closed',['A person walks through','Koi andar gaya']],['Open','Open',['Card again','Card phir se']]],PAIR=T.flatMap((a,i)=>T.map((b,j)=>a[1]===b[0]?i+'-'+j:0).filter(Boolean));
  let at='Closed',log=[];const pic=el('div'),r=el('div',{class:'ctl'}),m=say();
  function draw(){const p=svg(420,170,L('The gate and its two states','Gate aur uske do states')),X={Closed:120,Open:300},last=log[log.length-1];p.style.cssText='display:block;width:100%;max-width:440px;margin:12px auto 0';
    const D=['M146 78Q210 40 272 76','M100 66C70 20 150 14 128 60','M274 98Q210 136 148 98','M292 60C270 14 350 20 320 66'],tx=[[210,48],[113,16],[210,134],[311,16]];
    T.forEach((t,i)=>{const on=last===i,done=log.includes(i);p.append(S('path',{d:D[i],style:`fill:none;stroke:var(${on?'--b':done?'--g':'--mut'});stroke-width:${on?3.6:2}`,'marker-end':`url(#${on?'ahb':done?'ahg':'ah'})`}),S('text',{x:tx[i][0],y:tx[i][1],'text-anchor':'middle',style:'font:600 13px "Plex Sans",sans-serif;fill:var(--ink)'},'t'+(i+1)))});
    for(const n in X)p.append(S('circle',{cx:X[n],cy:88,r:29,style:`fill:var(${n===at?'--b':'--bg'});stroke:var(--ink);stroke-width:2`}),S('text',{x:X[n],y:93,'text-anchor':'middle',style:`font:600 13px "Plex Sans",sans-serif;fill:var(${n===at?'--bg':'--ink'})`},n));
    pic.replaceChildren(p);r.replaceChildren(...T.map((t,i)=>{const b=btn(`t${i+1}: ${L(...t[2])}`,()=>{log.push(i);at=t[1];draw()},'btn quiet');b.disabled=t[0]!==at;return b}),btn(L('Start again','Phir se'),()=>{log=[];at='Closed';draw()},'btn quiet'));
    const st=new Set(['Closed',...log.map(i=>T[i][1])]).size,tr=new Set(log).size,pr=new Set(log.slice(1).map((x,k)=>log[k]+'-'+x)).size;
    m.textContent=`States ${st}/2, transitions ${tr}/4, transition pairs ${pr}/${PAIR.length}. `+(pr===PAIR.length?L(`Everything with ${log.length} events. The least possible is 9.`,`${log.length} events mein sab ho gaya. Kam se kam 9 lagte hain.`):tr===4?L('All transitions are done. Now the pairs.','Saare transitions ho gaye. Ab pairs.'):'')}
  body('d-fsm').append(pic,r,m);onLang(draw);
})();
graphLab('d-vg',[['DD-paths',g=>G.dd(g)],['Edges',g=>g.E]],g=>{const d=g.N.filter(n=>g.next[n].length>1).reduce((t,n)=>t+g.next[n].length-1,0);return[el('p',{},el('b',{text:`V(G) = ${g.E.length} − ${g.N.length} + 2 = ${G.vg(g)}`}),L(`. Decisions + 1 = ${d+1}.`,`. Decisions + 1 = ${d+1}.`)+(d+1!==G.vg(g)?L(' They differ, because this graph does not have exactly one exit.',' Dono alag hain, kyunki graph mein theek ek exit nahi hai.'):''))]});
