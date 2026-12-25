const rwM=[1,-7,6,-10,9,-8,2,-11,-3,5,4],rwId=n=>[...Array(n)].map((_,i)=>i+1);
(()=>{
  const P0=[2,-4,-3,5,-8,-7,-6,1];let P=[...P0],hist=[],i=0,j=2;
  const m=say(),box=el('div',{}),s1=slider('From',1,P0.length,1,i+1,String,x=>{i=x-1;if(j<i)j=i;s2.set(j+1);draw()}),
   s2=slider('To',1,P0.length,1,j+1,String,x=>{j=x-1;if(i>j)i=j;s1.set(i+1);draw()});
  const draw=(msg)=>{const b=reBreaks(P),sorted=P.every((v,k)=>v===k+1);
    box.replaceChildren(rdRow(P,{mark:[i,j]}));
    m.textContent=sorted?`Sorted, in ${hist.length} reversal${hist.length===1?'':'s'}. The shortest way needs 4.`:
     `${msg||''} ${b} breakpoint${b===1?'':'s'} (the orange marks), so at least ${Math.ceil(b/2)} more reversal${Math.ceil(b/2)===1?'':'s'} are needed. You have used ${hist.length}.`.trim()};
  body('d-rev').append(box,m,row(s1,s2,btn('Reverse',()=>{hist.push([...P]);const a=reBreaks(P);P=reRev(P,i,j);const d=a-reBreaks(P);
    draw(`Blocks ${i+1} to ${j+1} turned round: ${d>0?`${d} breakpoint${d===1?'':'s'} gone.`:d<0?`${-d} more breakpoint${d===-1?'':'s'}.`:'no change.'}`)}),
   btn('Back',()=>{if(hist.length){P=hist.pop();draw('One step back.')}},'btn quiet'),
   btn('Start again',()=>{P=[...P0];hist=[];draw('')},'btn quiet')));draw('');
})();
(()=>{
  const ST=reGreedy(rwM);let k=-1;const m=say(),box=el('div',{}),bar=svg(460,120,'Breakpoints after each step');
  const draw=()=>{const P=k<0?rwM:ST[k].P,b=reBreaks(P);box.replaceChildren(rdRow(P,{mark:k<0?null:[ST[k].from,ST[k].to]}));
    const B=[reBreaks(rwM),...ST.map(s=>reBreaks(s.P))],mx=Math.max(...B),X=t=>30+t*(410/(B.length-1));
    bar.replaceChildren(S('path',{class:'axis',d:'M26 96H450'}),S('text',{x:26,y:14,class:'tick',style:'font-size:13px'},'breakpoints after each reversal'),
     S('path',{class:'c-b',d:B.map((v,t)=>(t?'L':'M')+X(t).toFixed(1)+' '+(96-v/mx*78).toFixed(1)).join('')}),
     ...B.map((v,t)=>S('circle',{cx:X(t),cy:96-v/mx*78,r:t===k+1?5:3,style:`fill:var(${t===k+1?'--o':'--b'})`})));
    m.textContent=k<0?`The mouse X chromosome, eleven blocks, ${b} breakpoints. The greedy method puts block 1 in place, then block 2, and so on.`:
     `Step ${k+1} of ${ST.length}: ${b} breakpoint${b===1?'':'s'} left.${k===ST.length-1?` Greedy needed ${ST.length} reversals. Seven are enough, so four of these were wasted.`:''}`};
  body('d-greedy').append(box,bar,m,row(btn('Next reversal',()=>{k=Math.min(k+1,ST.length-1);draw()}),btn('All of them',()=>{k=ST.length-1;draw()},'btn quiet'),btn('Start again',()=>{k=-1;draw()},'btn quiet')));draw();
})();
(()=>{
  const P0=[3,4,5,-12,-8,-7,-6,1,2,10,9,-11,13,14];let P=[...P0];
  const m=say(),box=el('div',{}),tab=el('div',{});
  const draw=(msg)=>{const n=P.length,E=[0,...P,n+1],b=reBreaks(P),rows=[];
    for(let i=0;i<E.length-1;i++)rows.push([`${E[i]>0&&i>0?'+':''}${E[i]} ${E[i+1]>0&&i+1<E.length-1?'+':''}${E[i+1]}`,E[i+1]-E[i]===1]);
    box.replaceChildren(rdRow(P,{}));
    tab.replaceChildren(el('div',{class:'scroll'},el('p',{style:'font:400 14px/1.9 "Plex Mono",monospace;margin:4px 0;white-space:nowrap'},
      ...rows.flatMap(([t,ok],i)=>[el('span',{style:`color:var(${ok?'--b':'--o'});font-weight:${ok?400:700}`,text:t}),el('span',{style:'color:var(--mut)',text:i<rows.length-1?'   ':''})]))));
    m.textContent=`${msg||''} ${b} breakpoints (orange) and ${reAdj(P)} adjacencies (blue). Together ${b+reAdj(P)} = n + 1 = ${n+1}.`.trim()};
  body('d-break').append(box,tab,m,row(btn('A good reversal',()=>{const n=P.length;let best=null,bb=reBreaks(P);
     for(let i=0;i<n;i++)for(let j=i;j<n;j++){const q=reRev(P,i,j),v=reBreaks(q);if(v<bb){bb=v;best=q}}
     if(best){P=best;draw('A reversal that removes two breakpoints at once:')}else draw('No single reversal removes a breakpoint here.')}),
    btn('Sorted order',()=>{P=rwId(P0.length);draw('The identity:')},'btn quiet'),btn('Start again',()=>{P=[...P0];draw('')},'btn quiet')));draw('');
})();
(()=>{
  const sets={'Two small genomes':[[1,-2,-3,4],[1,2,-4,-3]],'The mouse X chromosome':[rwM,rwId(11)],'Already equal':[[1,-2,3],[1,-2,3]]};
  let name='Two small genomes';const m=say(),pic=svg(560,300,'The breakpoint graph'),note=el('p',{class:'lab'});
  const draw=()=>{const [P,Q]=sets[name],n=P.length,ends=reEnds(P),R=reRed(P),B=reRed(Q),id=([b,s])=>b+s,
    pos=new Map(),cx=280,cy=146,r=n>8?118:100;
    ends.forEach((e,i)=>{const t=-Math.PI/2+i*2*Math.PI/ends.length;pos.set(id(e),[cx+r*Math.cos(t),cy+r*Math.sin(t)])});
    pic.replaceChildren();
    // the two sets of joins are drawn with different curvature, so that equal joins stay visible
    const arc=(a,b,col,k)=>{const[x1,y1]=pos.get(id(a)),[x2,y2]=pos.get(id(b)),mx=(x1+x2)/2,my=(y1+y2)/2,
      qx=cx+(mx-cx)*k,qy=cy+(my-cy)*k;
      pic.append(S('path',{d:`M${x1} ${y1}Q${qx} ${qy} ${x2} ${y2}`,style:`fill:none;stroke:var(${col});stroke-width:2.4;opacity:.85`}))};
    for(const[a,b]of R)arc(a,b,'--r',.34);
    for(const[a,b]of B)arc(a,b,'--b',.66);
    for(let i=0;i<ends.length;i+=2){const[x1,y1]=pos.get(id(ends[i])),[x2,y2]=pos.get(id(ends[i+1]));
      pic.append(S('path',{d:`M${x1} ${y1}L${x2} ${y2}`,style:'stroke:var(--mut);stroke-width:5;opacity:.5'}))}
    ends.forEach(e=>{const[x,y]=pos.get(id(e));pic.append(S('circle',{cx:x,cy:y,r:11,style:'fill:var(--bg);stroke:var(--mut);stroke-width:1.5'}),
      S('text',{x,y:y+4,'text-anchor':'middle',class:'tick',style:'font-size:11px'},e[0]+e[1]))});
    const c=reCycles(P,Q),d=re2(P,Q);
    note.textContent='Grey: the blocks themselves, each with a tail t and a head h. Red: the joins of the first genome. Blue: the joins of the second.';
    m.textContent=`${n} blocks, ${c} red and blue cycle${c===1?'':'s'}, so the 2-break distance is ${n} − ${c} = ${d}.${d===0?' The genomes are equal, and every cycle is as short as it can be.':''}`};
  pic.style.maxWidth='560px';
  body('d-cycle').append(choice('Genomes',Object.keys(sets).map(x=>[x,x]),name,x=>{name=x;draw()}),el('div',{class:'scroll'},pic),note,m);draw();
})();
