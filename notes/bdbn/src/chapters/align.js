const AL_M={C:{C:2,T:1,A:-1,G:-1},T:{C:1,T:2,A:-1,G:-1},A:{C:-1,T:-1,A:2,G:1},G:{C:-1,T:-1,A:1,G:2}};

/* Constant or affine */
(()=>{
  const v='TTGACGTACT',w='TTGCT';let aff=false,op=2,ex=0.5;const A=el('div',{}),m=say();
  function draw(){tabs.forEach((b,i)=>b.setAttribute('aria-pressed',(i===1)===aff?'true':'false'));
    if(!aff){const T=alTable(v,w,{m:1,x:1,g:op}),L=alAll(v,w,T);A.replaceChildren(...L.slice(0,4).map((x,i)=>alShow(x[0],x[1],i?'':'Best alignments, constant gap')));
      m.textContent=`Every gap position costs ${op}. ${L.length>1?L.length+' alignments tie':'One alignment is best'} at ${neg(T.best,Number.isInteger(T.best)?0:1)}, some with the gaps scattered, because splitting a gap costs nothing extra.`}
    else{const r=alAffine(v,w,{m:1,x:1,open:op,ext:ex});A.replaceChildren(alShow(r.a,r.b,'Best alignment, affine gap'));
      const runs=(r.a+'|'+r.b).match(/-+/g)||[];m.textContent=`Opening a gap costs ${op}, each further position ${ex}. The best score is ${neg(r.score,Number.isInteger(r.score)?0:2)}, with ${runs.length===1?'the missing letters in one block, as one deletion would leave them':runs.length+' separate gaps'}.`}}
  const tabs=['Constant','Affine'].map((t,i)=>btn(t,()=>{aff=!!i;draw()},''));const bar=el('div',{class:'seg',role:'group','aria-label':'Gap penalty'});tabs.forEach(b=>bar.append(b));
  body('d-gap').append(bar,el('p',{class:'lab',text:'Match +1, mismatch −1.'}),slider('Gap, or opening a gap',0.5,4,0.5,op,v=>v.toFixed(1),z=>{op=z;draw()}),slider('Extending a gap',0,2,0.25,ex,v=>v.toFixed(2),z=>{ex=z;draw()}),A,m);draw();
})();

/* Fill the table */
(()=>{
  const v='CTAG',w='TCAGTG';let g=3,local=false,k=0;const pic=svg(100,100,'Score table'),A=el('div',{}),m=say();
  const order=[];for(let i=1;i<=v.length;i++)for(let j=1;j<=w.length;j++)order.push([i,j]);
  function draw(){tabs.forEach((b,i)=>b.setAttribute('aria-pressed',(i===1)===local?'true':'false'));const o={S:(a,b)=>AL_M[a][b],g},mode=local?'local':'global',T=alTable(v,w,o,mode),done=k>=order.length;
    const s=T.s.map((r,i)=>r.map((x,j)=>!i||!j||order.findIndex(q=>q[0]===i&&q[1]===j)<k?x:null));
    if(done){const t=alTrace(v,w,T,mode);alGrid(pic,v,w,T.s,{path:t.path,P:T.P,only:true});A.replaceChildren(alShow(t.a,t.b));
      const L=local?null:alAll(v,w,T);m.textContent=local?`Highest cell ${T.best}, traced back to the first zero: ${t.a} over ${t.b}. Negative values never appear; the table starts afresh wherever a run goes bad.`:`Bottom-right cell: ${neg(T.best,0)}. ${L.length>1?L.length+' alignments tie for best; one is shown.':'One best alignment.'}`}
    else{const[i,j]=order[k];alGrid(pic,v,w,s,{hot:[i,j]});A.replaceChildren();const sub=AL_M[v[i-1]][w[j-1]],c=[s[i-1][j-1]+sub,s[i-1][j]-g,s[i][j-1]-g];
      m.textContent=`Next cell: ${v[i-1]} against ${w[j-1]}, substitution score ${neg(sub,0)}. Diagonal ${neg(s[i-1][j-1],0)} + ${neg(sub,0)} = ${neg(c[0],0)}; from above ${neg(c[1],0)}; from the left ${neg(c[2],0)}${local?'; or 0':''}. Best: ${neg(Math.max(...c,local?0:-1e9),0)}.`}}
  const tabs=['Global','Local'].map((t,i)=>btn(t,()=>{local=!!i;k=0;draw()},''));const bar=el('div',{class:'seg',role:'group','aria-label':'Mode'});tabs.forEach(b=>bar.append(b));
  body('d-nw').append(bar,el('p',{class:'lab',text:'Scores from the purine and pyrimidine matrix.'}),slider('Gap penalty',1,6,1,g,v=>'−'+v,z=>{g=z;k=0;draw()}),
    row(btn('Next cell',()=>{if(k<order.length)k++;draw()}),btn('Fill all',()=>{k=order.length;draw()},'btn quiet'),btn('Clear',()=>{k=0;draw()},'btn quiet')),el('div',{class:'scroll'},pic),A,m);draw();
})();

/* Global against local */
(()=>{
  const L='GGTCATTACGCATGCAGTTA',Q=[['CATGCA','a piece that occurs exactly'],['CATCCA','a piece with one change'],['TTACGG','a piece across a mutation']];let q=0;const A=el('div',{}),m=say();
  function draw(){tabs.forEach((b,i)=>b.setAttribute('aria-pressed',i===q?'true':'false'));const w=Q[q][0],o={m:1,x:1,g:2},G=alTable(L,w,o),g=alTrace(L,w,G),S0=alTable(L,w,o,'local'),s=alTrace(L,w,S0,'local');
    A.replaceChildren(alShow(g.a,g.b,'Global, score '+neg(G.best,0)),alShow(s.a,s.b,'Local, score '+S0.best+', from position '+(s.from[0]+1)));
    m.textContent=`Global alignment must use all ${L.length} letters of the long sequence, so it spreads the short one out with gaps and scores ${neg(G.best,0)}. Local alignment finds the stretch where the short piece fits and ignores the rest.`}
  const tabs=Q.map((x,i)=>btn(x[0],()=>{q=i;draw()},''));const bar=el('div',{class:'seg',role:'group','aria-label':'Short sequence'});tabs.forEach(b=>bar.append(b));
  body('d-gl').append(el('p',{class:'lab',text:'Long sequence: '+L+'. Match +1, mismatch −1, gap −2.'}),bar,A,m);draw();
})();
