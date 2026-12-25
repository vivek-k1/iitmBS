/* Which layer answers this? */
(()=>{
  const L=['Genomics','Epigenomics','Transcriptomics','Proteomics','Metabolomics','Fluxomics'];
  const Q=[
   ['Does this person carry the sickle cell variant?',0,'An inherited change in the letters. One genome is enough, from any tissue.'],
   ['Is this gene switched on in liver but not in muscle?',2,'Which genes are being read is exactly what the transcriptome is.'],
   ['Is the promoter methylated in the tumour but not in healthy tissue?',1,'A mark on top of the DNA, with the letters unchanged.'],
   ['Which proteins touch each other in this complex?',3,'Interactions are measured at the protein level.'],
   ['How fast does carbon move through this pathway?',5,'A rate, not an amount. That is a flux.'],
   ['Which small molecules build up when the enzyme is blocked?',4,'Substrates and products under one kilodalton.'],
   ['Was this exon left out of the message?',2,'Splicing happens to the RNA.'],
   ['Is a phosphate group added to the protein after it is built?',3,'A modification after translation.'],
   ['How closely related are these two bacterial strains?',0,'Compare the genomes.'],
   ['Does this cell line make more lactate than the parent line?',4,'A metabolite, measured as an amount.']];
  let i=0,score=0,done=false;
  const qp=el('p',{class:'todo',style:'font-size:18px;min-height:2.6em;border:none;padding:0;margin:0 0 10px'}),m=say(),bar=el('div',{class:'seg',role:'group','aria-label':'Layers'});
  const bs=L.map((n,k)=>btn(n,()=>pick(k),''));
  bs.forEach(b=>bar.append(b));
  const next=btn('Next question',()=>{i++;done=false;draw()});
  function pick(k){
    if(done)return;
    done=true;
    const[,a,why]=Q[i];
    if(k===a)score++;
    bs.forEach((b,j)=>b.setAttribute('aria-pressed',j===a?'true':'false'));
    m.textContent=(k===a?'Right. ':`Not quite: it is ${L[a].toLowerCase()}. `)+why;
    next.hidden=i>=Q.length-1;
    if(i>=Q.length-1)m.textContent+=` That was the last one: ${score} of ${Q.length}.`}
  function draw(){
    if(i>=Q.length){i=0;score=0}
    bs.forEach(b=>b.setAttribute('aria-pressed','false'));
    qp.textContent=Q[i][0];m.textContent=`Question ${i+1} of ${Q.length}. Pick the layer.`;next.hidden=true}
  body('d-pick').append(qp,bar,m,row(next,btn('Start again',()=>{i=0;score=0;done=false;draw()},'btn quiet')));draw();
})();

/* How much of the RNA-protein gap is noise? */
(()=>{
  let rho=0.92,rel=0.70,seed=11;
  const rnd=()=>{seed^=seed<<13;seed>>>=0;seed^=seed>>17;seed^=seed<<5;seed>>>=0;return seed/4294967296};
  const nrm=()=>{let u=0,v=0;while(!u)u=rnd();while(!v)v=rnd();return Math.sqrt(-2*Math.log(u))*Math.cos(2*Math.PI*v)};
  const pic=svg(360,300,'Measured RNA against measured protein for 400 genes'),m=say(),T=el('div',{});
  const cor=(a,b)=>{const n=a.length,ma=a.reduce((x,y)=>x+y)/n,mb=b.reduce((x,y)=>x+y)/n;
    let sab=0,sa=0,sb=0;for(let i=0;i<n;i++){sab+=(a[i]-ma)*(b[i]-mb);sa+=(a[i]-ma)**2;sb+=(b[i]-mb)**2}
    return sab/Math.sqrt(sa*sb)};
  function draw(){
    seed=11;const n=400,X=[],Y=[],xo=[],yo=[],sd=Math.sqrt((1-rel)/rel);
    for(let i=0;i<n;i++){const x=nrm(),y=rho*x+Math.sqrt(1-rho*rho)*nrm();
      X.push(x);Y.push(y);xo.push(x+sd*nrm());yo.push(y+sd*nrm())}
    const rT=cor(X,Y),rO=cor(xo,yo),pred=rho*rel;
    pic.replaceChildren();
    const sc=v=>Math.max(-3.4,Math.min(3.4,v)),px=v=>40+(sc(v)+3.4)*(300/6.8),py=v=>256-(sc(v)+3.4)*(236/6.8);
    pic.append(S('line',{x1:40,x2:340,y1:256,y2:256,stroke:'var(--rule)','stroke-width':1.2}),
      S('line',{x1:40,x2:40,y1:20,y2:256,stroke:'var(--rule)','stroke-width':1.2}));
    for(let i=0;i<n;i++)pic.append(S('circle',{cx:px(xo[i]),cy:py(yo[i]),r:2.4,fill:'var(--b)','fill-opacity':.55}));
    pic.append(S('text',{x:190,y:282,'text-anchor':'middle','font-size':11,fill:'var(--mut)'},'measured RNA'));
    pic.append(S('text',{x:14,y:140,'text-anchor':'middle','font-size':11,fill:'var(--mut)',transform:'rotate(-90 14 140)'},'measured protein'));
    T.replaceChildren(el('dl',{class:'nums'},
      el('dt',{text:'True share of variation explained'}),el('dd',{text:(100*rho*rho).toFixed(0)+'%'}),
      el('dt',{text:'Share you would report'}),el('dd',{text:(100*rO*rO).toFixed(0)+'%'}),
      el('dt',{text:'Correlation, true'}),el('dd',{text:rT.toFixed(3)}),
      el('dt',{text:'Correlation, measured'}),el('dd',{text:rO.toFixed(3)}),
      el('dt',{text:'What the shrinking rule predicts'}),el('dd',{text:pred.toFixed(3)})));
    m.textContent=`With each measurement ${(100*rel).toFixed(0)} per cent reliable, a true correlation of ${rho.toFixed(2)} is reported as ${rO.toFixed(2)}. The share of variation explained falls from ${(100*rho*rho).toFixed(0)} to ${(100*rO*rO).toFixed(0)} per cent without any biology changing at all.`}
  body('d-rp').append(el('div',{style:'max-width:380px'},pic),
    slider('True correlation',0.3,1,.01,rho,v=>v.toFixed(2),v=>{rho=v;draw()}),
    slider('Reliability of each measurement',0.3,1,.01,rel,v=>v.toFixed(2),v=>{rel=v;draw()}),T,m,
    row(btn('About what is reported',()=>set(.92,.64)),btn('Perfect measurement',()=>set(.92,1),'btn quiet')));
  function set(a,b){rho=a;rel=b;const L=$$('#d-rp .sl');L[0].set(a);L[1].set(b);draw()}draw();
})();

/* Disturb one layer, see which others move */
(()=>{
  const LAY=['Genome','Epigenome','Transcriptome','Proteome','Metabolome'];
  const C=[
   {n:'One letter changed in a coding region',
    r:[2,0,1,2,1],
    w:['The letter itself is different.','No mark is added or removed.','The same amount of message, but its sequence carries the change.','One amino acid differs, so the protein may fold or work differently.','Only if the protein was an enzyme and lost function.']},
   {n:'A methyl mark added to the promoter',
    r:[0,2,2,2,1],
    w:['The letters are untouched.','This is the mark itself.','Less message is made.','Less protein follows, after a delay.','Changes if the protein was carrying traffic.']},
   {n:'A microRNA degrades the message',
    r:[0,0,2,2,1],
    w:['Untouched.','Untouched.','Less message, measured directly.','Less protein, because there is less to translate from.','Changes if the protein was an enzyme.']},
   {n:'A drug blocks the enzyme',
    r:[0,0,0,0,2],
    w:['Untouched.','Untouched.','Untouched: the cell still makes the message.','The protein is all still there. Only its activity is blocked.','The substrate builds up and the product falls. This is where you see it.']}];
  let k=0;
  const pic=el('div',{style:'display:grid;grid-template-columns:repeat(auto-fit,minmax(92px,1fr));gap:8px;margin:12px 0 4px'}),m=say(),W=el('div',{});
  const tabs=C.map((c,i)=>btn(c.n,()=>{k=i;draw()},''));
  function draw(){
    const c=C[k];
    tabs.forEach((b,i)=>b.setAttribute('aria-pressed',i===k?'true':'false'));
    pic.replaceChildren(...LAY.map((n,i)=>{
      const s=c.r[i],col=s===2?'var(--o)':s===1?'var(--b)':'var(--rule)';
      return el('div',{style:`border:1.5px solid ${col};background:${s===2?'var(--at)':'var(--bg)'};padding:9px 8px;text-align:center`},
        el('b',{style:'display:block;font:600 13.5px/1.25 "Plex Sans",sans-serif',text:n}),
        el('span',{style:`display:block;margin-top:4px;font:400 12.5px/1.3 "Plex Sans",sans-serif;color:${s===0?'var(--mut)':'var(--ink)'}`,
          text:s===2?'changes':s===1?'may change':'unchanged'}))}));
    W.replaceChildren(el('ul',{},...LAY.map((n,i)=>el('li',{},el('b',{text:n+': '}),c.w[i]))));
    m.textContent=c.r[4]===2&&c.r[0]===0&&c.r[2]===0?'None of the sequencing layers can see this one. Only the metabolites move.':'Sequencing finds this, but only if you measure the layer where it happens.'}
  const bar=el('div',{class:'seg',role:'group','aria-label':'What is disturbed'});tabs.forEach(b=>bar.append(b));
  body('d-cell').append(bar,pic,m,W);draw();
})();
