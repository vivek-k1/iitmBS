const gbD=mfPlant(8,32,'TTGACCTA',1,dnRnd(41));
(()=>{
  const D=gbD.D,k=8,N=D.map((_,i)=>'s'+(i+1));let pos,run=0,best,hist;const m=say(),box=el('div',{}),lg=svg(380,150,'Logo of the words found'),tab=el('div',{});
  function draw(msg){const M=mfWords(D,pos,k),s=mfScore(M);box.replaceChildren(lgSeqs(D,pos,k,N));lgLogo(lg,mfProf(M,1),380,150);tab.replaceChildren(el('p',{class:'lab',style:'margin:10px 0 2px',text:'Consensus '+mfCons(M)}));
    const stop=hist.length>1&&s>=hist[hist.length-2];m.textContent=`${msg} Score ${s}${hist.length>1?`, before ${hist[hist.length-2]}`:''}.${stop?' The score no longer falls, so the run ends here and reports its best set, '+best+'.':s===best?' That is the best score of this run.':''}`;nx.disabled=stop}
  const start=()=>{pos=mfStart(D,k,Math.random);best=mfScore(mfWords(D,pos,k));hist=[best];draw(`Start ${++run}: ${k} letters chosen at random in each sequence.`)},
   step=()=>{const P=mfProf(mfWords(D,pos,k),1);pos=D.map(s=>mfBest(s,P));const s=mfScore(mfWords(D,pos,k));hist.push(s);best=Math.min(best,s);draw(s<hist[hist.length-2]?'New words: in each sequence the most probable one under the profile.':'New words, but they are no better.')},
   nx=btn('Next round',step);
  body('d-rand').append(box,lg,tab,m,row(nx,btn('New start',start,'btn quiet')));start();
})();
(()=>{
  const D=gbD.D,k=8,N=D.map((_,i)=>'s'+(i+1));let pos,best,bs,n,cur;const m=say(),box=el('div',{}),bar=svg(520,110,'Chance of each window'),hi=el('div',{});bar.style.maxWidth='520px';
  function show(txt){const M=mfWords(D,pos,k),s=mfScore(M);box.replaceChildren(lgSeqs(D,pos,k,N,{cold:cur===null?[]:[cur]}));
    if(cur===null)bar.replaceChildren();else{const P=mfProf(M.filter((_,j)=>j!==cur),1),w=mfWin(D[cur],k).map(x=>mfP(x,P)),t=w.reduce((a,b)=>a+b,0),mx=Math.max(...w),X=j=>30+j*(470/w.length);bar.replaceChildren(S('path',{class:'axis',d:`M26 86H${X(w.length)+4}`}),S('text',{x:26,y:14,class:'tick',style:'font-size:13px'},`chance for each window of ${N[cur]}`));w.forEach((v,j)=>{const h=mx?v/mx*62:0;bar.append(S('rect',{x:X(j),y:86-h,width:470/w.length-2,height:Math.max(h,1.2),style:`fill:var(${pos[cur]===j?'--o':'--b'});opacity:${pos[cur]===j?1:.45}`}))})}
    hi.replaceChildren(el('p',{class:'lab',style:'margin:8px 0 0',text:`Consensus ${mfCons(M)}, score ${s}, best so far ${bs} after ${n} step${n===1?'':'s'}`}));m.textContent=txt}
  const start=()=>{pos=mfStart(D,k,Math.random);best=pos;bs=mfScore(mfWords(D,pos,k));n=0;cur=null;show('Start: one word chosen at random in each sequence. Each step takes one sequence out again.')},
   step=q=>{for(let i=0;i<q;i++){const r=mfGibbsStep(D,k,pos,Math.random);pos=r.pos;cur=r.i;n++;const s=mfScore(mfWords(D,pos,k));if(s<bs){bs=s;best=pos}}const s=mfScore(mfWords(D,pos,k));show(q===1?`${N[cur]} was taken out. Its new word was drawn: the taller the bar, the better the chance. The score is now ${s}.`:`After ${q} steps the score is ${s}. It may go up and down, so the best set is kept separately.`)};
  body('d-gibbs').append(box,el('div',{class:'scroll'},bar),hi,m,row(btn('One step',()=>step(1)),btn('Twenty steps',()=>step(20),'btn quiet'),btn('Show the best set',()=>{pos=best;cur=null;show(`The best set found, with the score ${bs}.`)},'btn quiet'),btn('New start',start,'btn quiet')));start();
})();
(()=>{
  const D=gbD.D,k=8,truth=mfScore(mfWords(D,gbD.pos,k));let how='Randomised search',res=null;const m=say(),chart=svg(520,180,'How often each score was reached'),note=el('p',{class:'lab'});chart.style.maxWidth='520px';
  function draw(){if(!res){chart.replaceChildren();m.textContent=`The planted word is TTGACCTA, in each sequence with one letter changed. Its set has the score ${truth}. How many of 100 runs will reach it?`;return}
    const K=[...new Set(res)].sort((a,b)=>a-b),c=K.map(s=>res.filter(x=>x===s).length),mx=Math.max(...c),X=j=>40+j*Math.min(48,460/K.length);chart.replaceChildren(S('path',{class:'axis',d:`M34 140H${X(K.length)}`}));
    K.forEach((s,j)=>{const h=c[j]/mx*110;chart.append(S('rect',{x:X(j),y:140-h,width:Math.min(40,440/K.length),height:Math.max(h,1.5),style:`fill:var(${s<=truth?'--o':'--b'});opacity:${s<=truth?1:.5}`}),S('text',{x:X(j)+Math.min(20,220/K.length),y:158,'text-anchor':'middle',class:'tick'},String(s)),S('text',{x:X(j)+Math.min(20,220/K.length),y:134-h,'text-anchor':'middle',class:'tick'},String(c[j])))});
    chart.append(S('text',{x:34,y:174,class:'tick',style:'font-size:13px'},'score of the result'));const g=res.filter(x=>x<=truth).length;m.textContent=`${how}: ${g} of 100 runs reached the score ${truth} or better. The best was ${Math.min(...res)}.`}
  body('d-race').append(choice('Method',[['Randomised search','Randomised search'],['Gibbs, 200 steps','Gibbs, 200 steps']],how,x=>{how=x;res=null;draw()}),el("div",{class:"scroll"},chart),note,m,row(btn('Run 100 times',()=>{res=[...Array(100)].map(()=>how==='Randomised search'?mfRandom(D,k,Math.random).s:mfGibbs(D,k,200,Math.random).s);draw()})));draw();
})();
