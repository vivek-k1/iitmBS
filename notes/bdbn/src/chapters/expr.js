/* Counts, CPM, RPKM, TPM for four genes */
(()=>{
  const C=[400,1200,50,3000],LN=[2.0,0.5,5.0,1.0],NM=['Gene A','Gene B','Gene C','Gene D'];
  let len=LN.slice(),cnt=C.slice(),pick=1;
  const T=el('div',{}),m=say();
  function draw(){
    const tot=cnt.reduce((a,b)=>a+b,0),rate=cnt.map((c,i)=>c/len[i]),sr=rate.reduce((a,b)=>a+b,0);
    const cpm=cnt.map(c=>c/tot*1e6),rpkm=cnt.map((c,i)=>c/(tot/1e6)/len[i]),tpm=rate.map(r=>r/sr*1e6);
    const rank=v=>{const s=[...v].map((x,i)=>[x,i]).sort((a,b)=>b[0]-a[0]);const o=[];s.forEach(([,i],k)=>o[i]=k+1);return o};
    const rc=rank(cnt),rt=rank(tpm);
    const rows=NM.map((n,i)=>el('tr',{},el('th',{text:n.replace('Gene ','')}),
      el('td',{text:cnt[i].toLocaleString('en-GB')}),el('td',{text:len[i].toFixed(1)}),
      el('td',{text:Math.round(cpm[i]).toLocaleString('en-GB')}),
      el('td',{text:Math.round(rpkm[i]).toLocaleString('en-GB')}),
      el('td',{text:Math.round(tpm[i]).toLocaleString('en-GB')}),
      el('td',{text:rc[i]+' → '+rt[i],style:rc[i]!==rt[i]?'color:var(--o);font-weight:600':''})));
    const sum=(v)=>Math.round(v.reduce((a,b)=>a+b,0)).toLocaleString('en-GB');
    T.replaceChildren(el('table',{style:'min-width:0;width:100%;font-size:13.5px'},
      el('thead',{},el('tr',{},...['Gene','Count','kb','CPM','RPKM','TPM','Rank'].map(t=>el('th',{text:t})))),
      el('tbody',{},...rows,
        el('tr',{},el('th',{text:'Total'}),el('td',{text:tot.toLocaleString('en-GB')}),el('td',{text:''}),
          el('td',{text:sum(cpm)}),el('td',{text:sum(rpkm),style:'color:var(--r);font-weight:600'}),
          el('td',{text:sum(tpm)}),el('td',{text:''})))));
    m.textContent=`CPM and TPM both add up to a million, so a value is a share of the sample. RPKM adds up to ${sum(rpkm)} here, and that total changes whenever a length or a count does, which is why the same RPKM value can mean different shares in two samples.`}
  const sel=el('div',{class:'seg',role:'group','aria-label':'Gene'});
  NM.forEach((n,i)=>{const b=btn(n,()=>{pick=i;sl.set(len[i]);cl.set(cnt[i]);sel.querySelectorAll('button').forEach((x,k)=>x.setAttribute('aria-pressed',k===i?'true':'false'))},'');sel.append(b)});
  const sl=slider('Length in kilobases',0.2,8,.1,len[pick],v=>v.toFixed(1),v=>{len[pick]=v;draw()});
  const cl=slider('Count',0,5000,10,cnt[pick],v=>v.toLocaleString('en-GB'),v=>{cnt[pick]=v;draw()});
  body('d-tpm').append(sel,sl,cl,el('div',{style:'overflow-x:auto'},T),m,row(btn('Back to the example',()=>{len=LN.slice();cnt=C.slice();sl.set(len[pick]);cl.set(cnt[pick]);draw()},'btn quiet')));
  sel.querySelectorAll('button').forEach((x,k)=>x.setAttribute('aria-pressed',k===pick?'true':'false'));
  draw();
})();

/* A volcano plot */
(()=>{
  let lfc=1,alpha=0.05,nTrue=120;
  const M=4000;
  const pic=svg(440,280,'Fold change against significance for four thousand genes'),m=say(),T=el('div',{});
  function draw(){
    const rnd=stRnd(5),pts=[];
    for(let i=0;i<M;i++){
      const real=i<nTrue;
      const effect=real?(rnd()<0.5?-1:1)*(0.8+2.2*rnd()):0;
      const se=0.18+0.5*rnd();                       // genes differ in how well they are measured
      const obs=effect+se*stNorm(rnd);
      const z=obs/se,p=stTwo(z);
      pts.push([obs,p,real])}
    /* Benjamini and Hochberg: keep the largest k with p <= k/M * alpha */
    const ord=pts.map((p,i)=>[p[1],i]).sort((a,b)=>a[0]-b[0]);
    let kmax=0;
    ord.forEach(([p],k)=>{if(p<=(k+1)/M*alpha)kmax=k+1});
    const cutP=kmax?ord[kmax-1][0]:0;
    let hit=0,wrong=0,missed=0;
    pts.forEach(([o,p,real])=>{const take=p<=cutP&&Math.abs(o)>=lfc;
      if(take){hit++;if(!real)wrong++}else if(real)missed++});
    pic.replaceChildren();
    const X=v=>220+Math.max(-4,Math.min(4,v))*48,Y=p=>250-Math.min(14,-Math.log10(Math.max(p,1e-300)))*(236/14);
    pic.append(S('line',{x1:20,x2:430,y1:250,y2:250,stroke:'var(--rule)','stroke-width':1.2}));
    [-1,1].forEach(s=>pic.append(S('line',{x1:X(s*lfc),x2:X(s*lfc),y1:10,y2:250,stroke:'var(--rule)','stroke-width':1,'stroke-dasharray':'4 3'})));
    if(cutP>0)pic.append(S('line',{x1:20,x2:430,y1:Y(cutP),y2:Y(cutP),stroke:'var(--o)','stroke-width':1.5,'stroke-dasharray':'5 4'}));
    pts.forEach(([o,p,real])=>{const take=p<=cutP&&Math.abs(o)>=lfc;
      pic.append(S('circle',{cx:X(o),cy:Y(p),r:take?2.4:1.6,
        fill:take?(real?'var(--o)':'var(--r)'):'var(--b)','fill-opacity':take?.95:.35}))});
    [-4,-2,0,2,4].forEach(v=>pic.append(S('text',{x:X(v),y:266,'text-anchor':'middle','font-size':10,fill:'var(--mut)'},String(v))));
    pic.append(S('text',{x:220,y:278,'text-anchor':'middle','font-size':10.5,fill:'var(--mut)'},'log fold change'));
    T.replaceChildren(el('dl',{class:'nums'},
      el('dt',{text:'Genes reported'}),el('dd',{text:String(hit)}),
      el('dt',{text:'Of those, not really changed'}),el('dd',{text:wrong+' ('+(hit?(100*wrong/hit).toFixed(1):'0')+'%)'}),
      el('dt',{text:'Really changed but missed'}),el('dd',{text:missed+' of '+nTrue}),
      el('dt',{text:'Significance cut-off used'}),el('dd',{text:cutP?cutP.toExponential(1):'none passes'})));
    m.textContent=`Of ${M.toLocaleString('en-GB')} genes, ${nTrue} really changed. Keeping the false discovery rate at ${alpha} and demanding a log fold change of at least ${lfc.toFixed(1)} reports ${hit} genes, ${wrong} of which did not change, and misses ${missed} that did.`}
  body('d-vol').append(el('div',{style:'max-width:460px'},pic),
    slider('Smallest log fold change',0,3,.1,lfc,v=>v.toFixed(1),v=>{lfc=v;draw()}),
    slider('False discovery rate allowed',0.01,0.3,.01,alpha,v=>v.toFixed(2),v=>{alpha=v;draw()}),
    slider('Genes that really changed',0,600,10,nTrue,v=>String(v),v=>{nTrue=v;draw()}),T,m,
    row(btn('The usual settings',()=>set(1,.05,120)),btn('Nothing really changed',()=>set(1,.05,0),'btn quiet')));
  function set(a,b,c){lfc=a;alpha=b;nTrue=c;const L=$$('#d-vol .sl');L[0].set(a);L[1].set(b);L[2].set(c);draw()}draw();
})();

/* The average and the mixture */
(()=>{
  let sh=0.05,eA=200,eB=4,sh2=0.15;
  const pic=svg(440,200,'Two tissues made of the same two cell types in different proportions'),m=say(),T=el('div',{});
  function draw(){
    const bulk1=sh*eA+(1-sh)*eB,bulk2=sh2*eA+(1-sh2)*eB;
    pic.replaceChildren();
    const bar=(y,lab,s,bulk)=>{
      pic.append(S('text',{x:86,y:y-16,'text-anchor':'end','font-size':12.5,fill:'var(--ink)'},lab));
      pic.append(S('rect',{x:94,y:y-28,width:300*s,height:24,fill:'var(--o)'}));
      pic.append(S('rect',{x:94+300*s,y:y-28,width:300*(1-s),height:24,fill:'var(--rule)'}));
      pic.append(S('text',{x:94,y:y+14,'font-size':11.5,fill:'var(--mut)'},
        `${(100*s).toFixed(0)}% of the cells are the loud type · bulk reads ${bulk.toFixed(1)}`))};
    pic.append(S('text',{x:94,y:28,'font-size':11,fill:'var(--mut)'},'orange: the cell type that expresses the gene'));
    bar(80,'Tissue 1',sh,bulk1);bar(160,'Tissue 2',sh2,bulk2);
    T.replaceChildren(el('dl',{class:'nums'},
      el('dt',{text:'In the loud cell type'}),el('dd',{text:eA.toFixed(0)}),
      el('dt',{text:'In every other cell'}),el('dd',{text:eB.toFixed(0)}),
      el('dt',{text:'Bulk reading, tissue 1'}),el('dd',{text:bulk1.toFixed(1)}),
      el('dt',{text:'Bulk reading, tissue 2'}),el('dd',{text:bulk2.toFixed(1)}),
      el('dt',{text:'Apparent fold change'}),el('dd',{text:(bulk2/bulk1).toFixed(2)})));
    m.textContent=`Not one cell behaves differently between the two tissues. The gene sits at ${eA} in the loud cell type and ${eB} everywhere else in both. Only the proportion changed, from ${(100*sh).toFixed(0)} to ${(100*sh2).toFixed(0)} per cent, and a bulk measurement reports a ${(bulk2/bulk1).toFixed(2)}-fold change that no cell has undergone.`}
  body('d-mix').append(pic,
    slider('Loud cells in tissue 1',0.01,0.6,.01,sh,v=>(100*v).toFixed(0)+'%',v=>{sh=v;draw()}),
    slider('Loud cells in tissue 2',0.01,0.6,.01,sh2,v=>(100*v).toFixed(0)+'%',v=>{sh2=v;draw()}),
    slider('Expression in the loud cells',10,500,10,eA,v=>String(v),v=>{eA=v;draw()}),
    slider('Expression elsewhere',0,50,1,eB,v=>String(v),v=>{eB=v;draw()}),T,m);
  draw();
})();
