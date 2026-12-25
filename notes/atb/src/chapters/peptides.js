(()=>{
  let word='NQEL',cyc=1;const m=say(),ring=svg(300,224,'The peptide as a ring'),lst=el('div',{});
  const draw=()=>{const a=peOf(word),n=a.length,SP=peSpec(a,!!cyc),R=80,cx=150,cy=104;
    ring.replaceChildren(S('circle',{cx,cy,r:R,style:'fill:none;stroke:var(--rule);stroke-width:2.5'}));
    if(!cyc){const g=-Math.PI/2-Math.PI/n,a1=g-.26,a2=g+.26;ring.append(S('path',{d:`M${cx+R*Math.cos(a1)} ${cy+R*Math.sin(a1)}A${R} ${R} 0 0 1 ${cx+R*Math.cos(a2)} ${cy+R*Math.sin(a2)}`,style:'fill:none;stroke:var(--bg);stroke-width:7'}),S('text',{x:cx+(R-16)*Math.cos(g),y:cy+(R-16)*Math.sin(g)+4,'text-anchor':'middle',class:'tick',style:'font-size:12px'},'open'));}
    [...word].forEach((c,i)=>{const t=-Math.PI/2+i*2*Math.PI/n,x=cx+R*Math.cos(t),y=cy+R*Math.sin(t);
      ring.append(S('circle',{cx:x,cy:y,r:17,class:'f-b'}),S('text',{x,y:y+5,'text-anchor':'middle',style:'fill:#fff;font-weight:700;font-size:15px'},c),S('text',{x:cx+(R+30)*Math.cos(t),y:cy+(R+30)*Math.sin(t)+4,'text-anchor':'middle',class:'tick'},String(peM[c])));});
    const parts=peSub(n,!!cyc).map(([i,l])=>({w:[...Array(l)].map((_,j)=>word[(i+j)%n]).join(''),m:[...Array(l)].map((_,j)=>a[(i+j)%n]).reduce((x,y)=>x+y,0),over:i+l>n}));
    lst.replaceChildren(el('div',{class:'scroll'},el('p',{style:'font:400 14px/1.8 "Plex Mono",monospace;margin:6px 0;white-space:nowrap'},...parts.flatMap((p,i)=>[el('span',{style:p.over?'color:var(--o);font-weight:600':'',text:`${p.w} ${p.m}`},),el('span',{style:'color:var(--mut)',text:i<parts.length-1?'  \u00b7  ':''})]))));
    m.textContent=`${cyc?'Ring':'Chain'} of ${n} residues, parent mass ${peSum(a)}. The spectrum has ${SP.length} numbers: ${SP.join(' ')}.${cyc?' The pieces in orange run over the join.':''}`};
  body('d-spec').append(choice('Peptide',[['NQEL','NQEL'],['LEQN','LEQN'],['TLAM','TLAM'],['PSLR','PSLR']],word,x=>{word=x;draw()}),choice('Shape',[['ring',1],['chain',0]],1,x=>{cyc=x;draw()}),ring,lst,m);draw();
})();
(()=>{
  const word='NQEL',a=peOf(word),SP=peSpec(a,true),R=peSeq(SP);let k=0;const m=say(),bars=svg(420,130,'Candidates per round'),box=el('div',{});
  const draw=()=>{const mx=Math.max(...R.rounds.map(r=>r.tried));
    bars.replaceChildren(S('path',{class:'axis',d:'M30 104H410'}),S('text',{x:30,y:14,class:'tick',style:'font-size:13px'},'tried, and kept'));
    R.rounds.forEach((r,i)=>{const x=46+i*90,h=v=>v/mx*84;bars.append(S('rect',{x,y:104-h(r.tried),width:30,height:Math.max(h(r.tried),1),style:`fill:var(--b);opacity:${i<k?.3:i===k?.55:.12}`}),S('rect',{x:x+34,y:104-h(r.kept.length),width:30,height:Math.max(h(r.kept.length),1),style:`fill:var(--o);opacity:${i===k?1:i<k?.4:.12}`}),S('text',{x:x+32,y:120,'text-anchor':'middle',class:'tick'},'round '+(i+1)),S('text',{x:x+15,y:100-h(r.tried),'text-anchor':'middle',class:'tick'},String(r.tried)),S('text',{x:x+49,y:100-h(r.kept.length),'text-anchor':'middle',class:'tick'},String(r.kept.length)))});
    const r=R.rounds[k],show=r.kept.slice(0,12).map(p=>p.join('-'));
    box.replaceChildren(el('p',{class:'lab',style:'margin:8px 0 0',text:show.length?'Survivors: '+show.join(' \u00b7 ')+(r.kept.length>12?' \u2026':''):'Nothing is left: everything of this length is either too heavy or does not fit.'}));
    m.textContent=`Round ${k+1}: every survivor is extended in every way, which gives ${r.tried} candidates. Of these ${r.kept.length} fit the spectrum and are not too heavy.${k===R.rounds.length-1?` The search ends with ${R.out.length} answers, all of them the same ring read from another place or in the other direction.`:''}`};
  body('d-grow').append(el('p',{class:'lab',text:'The spectrum of a ring of four residues: '+SP.join(' ')}),bars,box,m,row(btn('Next round',()=>{k=Math.min(k+1,R.rounds.length-1);draw()}),btn('Back to the start',()=>{k=0;draw()},'btn quiet')));draw();
})();
(()=>{
  const word='TLAM',a=peOf(word),truth=peSum(a);let N=10,drop=2,seed=5,SP=null,res=null;const m=say(),out=el('div',{});
  const mk=()=>{const full=peSpec(a,true),R=dnRnd(seed);let s=full.filter(()=>R()>drop*.12);for(let i=0;i<drop;i++)s.push(57+Math.floor(R()*(truth-114)));if(!s.includes(truth))s.push(truth);if(!s.includes(0))s.push(0);return s.sort((x,y)=>x-y)};
  const run=()=>{SP=mk();res=peBoard(SP,N);const nmOf=x=>x===113?'I/L':x===128?'K/Q':Object.keys(peM).find(c=>peM[c]===x),names=res.best.slice(0,4).map(p=>p.map(nmOf).join('-'));
    const ok=res.best.some(p=>peScore(p,peSpec(a,true),true)===peSpec(a,true).length);
    out.replaceChildren(el('p',{class:'lab',style:'margin:6px 0',text:'The spectrum used: '+SP.join(' ')}),el('p',{class:'lab',style:'margin:6px 0',text:'Best candidates: '+(names.join(' \u00b7 ')||'none')+(res.best.length>4?' \u2026':'')}));
    m.textContent=`With N = ${N} and ${drop} mass${drop===1?'':'es'} removed and added, the best score is ${res.s}. ${ok?'The true peptide TLAM is among the answers, as one of its rotations.':'TLAM is not among them: the leaderboard lost it.'}`};
  body('d-board').append(slider('N',1,40,1,N,String,x=>{N=x;run()}),slider('Noise',0,5,1,drop,String,x=>{drop=x;run()}),out,m,row(btn('Another spectrum',()=>{seed=1+Math.floor(Math.random()*999);run()})));run();
})();
(()=>{
  let word='TLC';const m=say(),bars=svg(520,150,'How often each difference appears'),note=el('p',{class:'lab'});
  const draw=()=>{const a=peOf(word),SP=peSpec(a,true),C=peConv(SP).filter(x=>x[0]>=57&&x[0]<=200).slice(0,14),mx=Math.max(...C.map(x=>x[1]),1),xw=Math.min(34,470/Math.max(1,C.length));
    bars.replaceChildren(S('path',{class:'axis',d:`M30 110H${40+C.length*xw}`}),S('text',{x:30,y:14,class:'tick',style:'font-size:13px'},'differences between 57 and 200, by how often they appear'));
    C.forEach(([v,c],i)=>{const real=a.includes(v),h=c/mx*80;bars.append(S('rect',{x:36+i*xw,y:110-h,width:xw-4,height:Math.max(h,1.5),style:`fill:var(${real?'--o':'--b'});opacity:${real?1:.4}`}),S('text',{x:36+i*xw+(xw-4)/2,y:126,'text-anchor':'middle',class:'tick',style:'font-size:11px'},String(v)),S('text',{x:36+i*xw+(xw-4)/2,y:106-h,'text-anchor':'middle',class:'tick'},String(c)))});
    note.textContent='Orange: a mass that really is in the peptide.';
    m.textContent=`${word}: the spectrum has ${SP.length} numbers, which give ${C.length} differences in the plausible range. The true residues ${a.join(', ')} are among the most frequent.`};
  body('d-conv').append(choice('Peptide',[['TLC','TLC'],['GAS','GAS'],['NQEL','NQEL']],word,x=>{word=x;draw()}),bars,note,m);bars.style.maxWidth='520px';draw();
})();
