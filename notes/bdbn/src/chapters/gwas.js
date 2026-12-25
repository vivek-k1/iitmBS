/* Build the 2x2 table yourself */
(()=>{
  let nC=1000,pc=0.60,pk=0.50;
  const pic=svg(420,150,'Allele counts in cases and controls'),m=say(),T=el('div',{});
  function draw(){
    const a=Math.round(2*nC*pc),b=2*nC-a,c=Math.round(2*nC*pk),d=2*nC-c;
    const x=stChiTab(a,b,c,d),p=stChi1(x),or=stOdds(a,b,c,d);
    pic.replaceChildren();
    const W=170,x0=36,rows=[['Cases',a,b,62],['Controls',c,d,108]];
    rows.forEach(([n,r1,r2,y])=>{
      const t=r1+r2;
      pic.append(S('text',{x:x0-6,y:y+4,'text-anchor':'end','font-size':12,fill:'var(--ink)'},n));
      pic.append(S('rect',{x:x0,y:y-13,width:W*r1/t,height:26,fill:'var(--o)'}));
      pic.append(S('rect',{x:x0+W*r1/t,y:y-13,width:W*r2/t,height:26,fill:'var(--rule)'}));
      pic.append(S('text',{x:x0+W+10,y:y+4,'font-size':12,fill:'var(--mut)'},r1+' / '+r2))});
    pic.append(S('text',{x:x0,y:34,'font-size':11,fill:'var(--mut)'},'risk allele'),
      S('text',{x:x0+W,y:34,'text-anchor':'end','font-size':11,fill:'var(--mut)'},'other allele'));
    pic.append(S('text',{x:x0,y:140,'font-size':11,fill:p<5e-8?'var(--o)':'var(--mut)'},
      p<5e-8?'clears the genome-wide line':'does not clear the line'));
    T.replaceChildren(el('dl',{class:'nums'},
      el('dt',{text:'Odds ratio'}),el('dd',{text:or.toFixed(3)}),
      el('dt',{text:'Test statistic'}),el('dd',{text:x.toFixed(2)}),
      el('dt',{text:'p value'}),el('dd',{text:p<1e-4?p.toExponential(2):p.toFixed(5)}),
      el('dt',{text:'Against the line'}),el('dd',{text:(p/5e-8).toExponential(1)+' times'})));
    m.textContent=`Allele frequency ${(100*pc).toFixed(0)} per cent in cases against ${(100*pk).toFixed(0)} in controls, with ${nC.toLocaleString('en-GB')} people in each group. The odds ratio is ${or.toFixed(2)} and the p value ${p<1e-4?p.toExponential(1):p.toFixed(4)}, so the variant ${p<5e-8?'would be reported':'would not be reported'}.`}
  body('d-table').append(pic,slider('People in each group',100,20000,100,nC,v=>v>=1000?(v/1000).toFixed(1)+'k':String(v),v=>{nC=v;draw()}),
    slider('Allele frequency in cases',0.05,0.95,.01,pc,v=>(100*v).toFixed(0)+'%',v=>{pc=v;draw()}),
    slider('Allele frequency in controls',0.05,0.95,.01,pk,v=>(100*v).toFixed(0)+'%',v=>{pk=v;draw()}),T,m,
    row(btn('The worked example',()=>set(1000,.60,.50)),btn('A small effect',()=>set(1000,.52,.50),'btn quiet'),btn('A small effect, big study',()=>set(20000,.52,.50),'btn quiet')));
  function set(n,a,b){nC=n;pc=a;pk=b;const L=$$('#d-table .sl');L[0].set(n);L[1].set(a);L[2].set(b);draw()}draw();
})();

/* A Manhattan plot you control */
(()=>{
  let N=2000,eff=0.08,M=1200;
  const TRUE=[180,520,910];                       // the three variants that are real
  const pic=svg(460,230,'A Manhattan plot with three real signals among noise'),m=say(),T=el('div',{});
  function draw(){
    const rnd=stRnd(99),pts=[],line=5e-8;let false_=0;const hitReg={};
    for(let i=0;i<M;i++){
      const real=TRUE.some(t=>Math.abs(i-t)<4);
      /* a standardised effect of eff over N people gives a non-central chi squared */
      const lam=real?Math.sqrt(N)*eff*(1-Math.abs(i-TRUE.find(t=>Math.abs(i-t)<4))/6):0;
      const z=stNorm(rnd)+lam,x=z*z,p=stChi1(x);
      if(p<line){if(real)hitReg[TRUE.find(t=>Math.abs(i-t)<4)]=1;else false_++}
      pts.push([i,p,real])}
    const found=Object.keys(hitReg).length;
    pic.replaceChildren();
    const deepest=-Math.log10(Math.max(1e-300,pts.reduce((a,b)=>Math.min(a,b[1]),1)));
    const top=Math.max(9,Math.min(40,deepest*1.08)),cut=deepest>40;
    const X=i=>34+i*(416/M),Y=p=>202-(-Math.log10(Math.max(p,1e-300))/top)*186;
    pic.append(S('line',{x1:30,x2:450,y1:202,y2:202,stroke:'var(--rule)','stroke-width':1.2}),
      S('line',{x1:34,x2:34,y1:10,y2:202,stroke:'var(--rule)','stroke-width':1.2}));
    for(let k=0;k<6;k++){const chr=34+k*(416/6);pic.append(S('rect',{x:chr,y:204,width:416/6-3,height:4,fill:k%2?'var(--rule)':'var(--mut)'}))}
    pic.append(S('line',{x1:34,x2:450,y1:Y(line),y2:Y(line),stroke:'var(--o)','stroke-width':1.6,'stroke-dasharray':'5 4'}));
    pic.append(S('text',{x:450,y:Y(line)-5,'text-anchor':'end','font-size':10.5,fill:'var(--o)'},'5 × 10⁻⁸'));
    pts.forEach(([i,p,real])=>pic.append(S('circle',{cx:X(i),cy:Y(p),r:real?2.8:1.8,
      fill:p<line?(real?'var(--o)':'var(--r)'):'var(--b)','fill-opacity':p<line?1:.5})));
    if(cut)pic.append(S('text',{x:450,y:18,'text-anchor':'end','font-size':10,fill:'var(--mut)'},'axis cut at '+top.toFixed(0)));
    pic.append(S('text',{x:16,y:106,'text-anchor':'middle','font-size':10.5,fill:'var(--mut)',transform:'rotate(-90 16 106)'},'−log₁₀ p'));
    pic.append(S('text',{x:242,y:224,'text-anchor':'middle','font-size':10.5,fill:'var(--mut)'},'position along the genome'));
    T.replaceChildren(el('dl',{class:'nums'},
      el('dt',{text:'Real signals found'}),el('dd',{text:found+' of 3 regions'}),
      el('dt',{text:'False alarms above the line'}),el('dd',{text:String(false_)}),
      el('dt',{text:'Variants tested'}),el('dd',{text:M.toLocaleString('en-GB')}),
      el('dt',{text:'Expected false alarms at 0.05'}),el('dd',{text:Math.round(0.05*M).toLocaleString('en-GB')})));
    m.textContent=found===0?`With ${N.toLocaleString('en-GB')} people and an effect of ${eff.toFixed(2)}, nothing clears the line. An underpowered study does not give weak evidence; it gives none.`
      :`With ${N.toLocaleString('en-GB')} people, ${found} of the three real regions clear the line, and ${false_===0?'nothing false does':false_+' noise variants do as well'}.`}
  body('d-man').append(pic,slider('People in the study',500,200000,500,N,v=>v>=1000?(v/1000).toFixed(v>=1e5?0:1)+'k':String(v),v=>{N=v;draw()}),
    slider('Size of the real effect',0.01,0.2,.005,eff,v=>v.toFixed(3),v=>{eff=v;draw()}),T,m,
    row(btn('A small early study',()=>set(2000,.08)),btn('A modern cohort',()=>set(100000,.08),'btn quiet')));
  function set(n,e){N=n;eff=e;const L=$$('#d-man .sl');L[0].set(n);L[1].set(e);draw()}draw();
})();

/* A hit that is not there: population stratification */
(()=>{
  let fA=0.70,fB=0.30,riskA=0.30,riskB=0.10,nn=2000,fix=false;
  const m=say(),T=el('div',{}),pic=svg(440,170,'Cases and controls drawn from two populations');
  function draw(){
    /* population A has the allele more often and also falls ill more often,
       although the allele itself does nothing */
    const nA=nn/2,nB=nn/2;
    const caseA=Math.round(nA*riskA),caseB=Math.round(nB*riskB);
    const ctrlA=nA-caseA,ctrlB=nB-caseB;
    const aAll=Math.round(2*(caseA*fA+caseB*fB)),bAll=2*(caseA+caseB)-aAll;
    const cAll=Math.round(2*(ctrlA*fA+ctrlB*fB)),dAll=2*(ctrlA+ctrlB)-cAll;
    const xAll=stChiTab(aAll,bAll,cAll,dAll),pAll=stChi1(xAll),orAll=stOdds(aAll,bAll,cAll,dAll);
    /* within population A alone, where ancestry cannot differ */
    const a1=Math.round(2*caseA*fA),b1=2*caseA-a1,c1=Math.round(2*ctrlA*fA),d1=2*ctrlA-c1;
    const x1=stChiTab(a1,b1,c1,d1),p1=stChi1(x1),or1=stOdds(a1,b1,c1,d1);
    const use=fix?[or1,p1]:[orAll,pAll];
    pic.replaceChildren();
    const bar=(y,lab,fr,ill)=>{
      pic.append(S('text',{x:92,y:y+4,'text-anchor':'end','font-size':12,fill:'var(--ink)'},lab));
      pic.append(S('rect',{x:100,y:y-11,width:200*fr,height:22,fill:'var(--b)'}));
      pic.append(S('rect',{x:100+200*fr,y:y-11,width:200*(1-fr),height:22,fill:'var(--rule)'}));
      pic.append(S('text',{x:312,y:y+4,'font-size':11.5,fill:'var(--mut)'},(100*fr).toFixed(0)+'% carry it, '+(100*ill).toFixed(0)+'% ill'))};
    pic.append(S('text',{x:100,y:28,'font-size':11,fill:'var(--mut)'},'how often the harmless variant is carried'));
    bar(58,'Population A',fA,riskA);bar(104,'Population B',fB,riskB);
    pic.append(S('text',{x:100,y:150,'font-size':11.5,fill:use[1]<5e-8?'var(--r)':'var(--mut)'},
      fix?'analysed inside one population':'both populations pooled together'));
    T.replaceChildren(el('dl',{class:'nums'},
      el('dt',{text:'Odds ratio'}),el('dd',{text:use[0].toFixed(3)}),
      el('dt',{text:'p value'}),el('dd',{text:use[1]<1e-4?use[1].toExponential(2):use[1].toFixed(4)}),
      el('dt',{text:'Clears the line'}),el('dd',{text:use[1]<5e-8?'yes':'no'}),
      el('dt',{text:'True effect of the variant'}),el('dd',{text:'none'})));
    m.textContent=fix
      ?`Inside population A, where everyone shares the same ancestry, the odds ratio is ${or1.toFixed(2)} and the p value ${p1<1e-4?p1.toExponential(1):p1.toFixed(3)}. The signal is gone, because it was never about the variant.`
      :`Pooling both populations gives an odds ratio of ${orAll.toFixed(2)} and a p value of ${pAll<1e-4?pAll.toExponential(1):pAll.toFixed(4)}${pAll<5e-8?', which would be published':''}. The variant does nothing at all: population A simply carries it more often and also falls ill more often.`}
  body('d-strat').append(pic,
    slider('Carriers in population A',0.05,0.95,.01,fA,v=>(100*v).toFixed(0)+'%',v=>{fA=v;draw()}),
    slider('Carriers in population B',0.05,0.95,.01,fB,v=>(100*v).toFixed(0)+'%',v=>{fB=v;draw()}),
    slider('Illness in population A',0.02,0.6,.01,riskA,v=>(100*v).toFixed(0)+'%',v=>{riskA=v;draw()}),
    slider('Illness in population B',0.02,0.6,.01,riskB,v=>(100*v).toFixed(0)+'%',v=>{riskB=v;draw()}),
    slider('People in the study',500,20000,500,nn,v=>v>=1000?(v/1000).toFixed(1)+'k':String(v),v=>{nn=v;draw()}),T,m,
    row(btn('Analyse inside one population',function(){fix=!fix;this.textContent=fix?'Pool them again':'Analyse inside one population';draw()})));
  draw();
})();
