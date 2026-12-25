/* A network seen through study effort */
(()=>{
  let sig=1,seed=1;const pic=svg(440,220,'Observed degree against study effort'),T=el('div',{}),m=say();
  function draw(){const x=rdStudy(300,0.03,sig,0.6,0.004,seed),dT=rdDeg(300,x.T),dO=rdDeg(300,x.O),fal=x.O.filter(e=>!e[2]).length,seen=x.O.length-fal;
    pic.replaceChildren();const ls=x.s.map(v=>Math.log10(v)),mn=Math.min(...ls),mx=Math.max(...ls),md=Math.max(...dO,...dT,1),X=v=>40+390*(Math.log10(v)-mn)/((mx-mn)||1),Y=d=>200-180*d/md;
    pic.append(S('line',{x1:40,y1:200,x2:430,y2:200,stroke:'var(--rule)'}),S('text',{x:430,y:215,'text-anchor':'end','font-size':10.5,fill:'var(--mut)'},'study effort, log scale'),S('text',{x:42,y:14,'font-size':10.5,fill:'var(--mut)'},'degree (largest '+md+')'));
    x.s.forEach((v,i)=>{pic.append(S('circle',{cx:X(v),cy:Y(dT[i]),r:2.2,fill:'var(--b)',opacity:.55}),S('circle',{cx:X(v),cy:Y(dO[i]),r:2.4,fill:'var(--o)',opacity:.85}))});
    T.replaceChildren(el('dl',{class:'nums'},el('dt',{text:'Rank correlation with effort, true degree'}),el('dd',{text:rdSpear(x.s,dT).toFixed(2)}),el('dt',{text:'Rank correlation with effort, observed degree'}),el('dd',{text:rdSpear(x.s,dO).toFixed(2)}),el('dt',{text:'Largest degree, true / observed'}),el('dd',{text:Math.max(...dT)+' / '+Math.max(...dO)}),el('dt',{text:'True links seen'}),el('dd',{text:(100*seen/x.T.length).toFixed(0)+'%'}),el('dt',{text:'Observed links that are false'}),el('dd',{text:(100*fal/x.O.length).toFixed(0)+'%'})));
    m.textContent=`Blue: each protein's true number of partners; orange: what the database reports. In the true network every protein is alike. ${sig<0.3?'With even study effort, the observed degrees are just a noisy sample of the truth.':'With uneven effort, the most studied proteins become apparent hubs, and observed degree tracks attention, not biology.'}`}
  body('d-bias').append(el('div',{style:'max-width:460px'},pic),slider('Spread of study effort',0,2,0.1,sig,v=>v.toFixed(1),v=>{sig=v;draw()}),row(btn('New network',()=>{seed++;draw()},'btn quiet')),T,m);draw();
})();

/* Where to cut */
(()=>{
  const Sc=rdScores(300,1700,1);let t=0.4;const pic=svg(440,170,'Scores of true and false candidate links'),T=el('div',{}),m=say();
  function draw(){pic.replaceChildren();const bins=20,h=[[],[]];for(let k=0;k<bins;k++){h[0].push(0);h[1].push(0)}Sc.forEach(([s,y])=>h[y][Math.min(bins-1,Math.floor(s*bins))]++);const mx=Math.max(...h[0],...h[1]);
    for(let k=0;k<bins;k++){const x=20+k*20;pic.append(S('rect',{x:x,y:140-120*h[0][k]/mx,width:9,height:120*h[0][k]/mx,fill:'var(--b)'}),S('rect',{x:x+9,y:140-120*h[1][k]/mx,width:9,height:120*h[1][k]/mx,fill:'var(--o)'}))}
    pic.append(S('line',{x1:20+t*400,y1:10,x2:20+t*400,y2:145,stroke:'var(--r)','stroke-width':2}),S('text',{x:20,y:162,'font-size':10.5,fill:'var(--mut)'},'score 0'),S('text',{x:420,y:162,'text-anchor':'end','font-size':10.5,fill:'var(--mut)'},'score 1'));
    const k=Sc.filter(x=>x[0]>=t),tp=k.filter(x=>x[1]).length;
    T.replaceChildren(el('dl',{class:'nums'},el('dt',{text:'Links kept'}),el('dd',{text:String(k.length)}),el('dt',{text:'Share of kept links that are real (precision)'}),el('dd',{text:k.length?(tp/k.length).toFixed(3):'–'}),el('dt',{text:'Share of real links kept (recall)'}),el('dd',{text:(tp/300).toFixed(3)})));
    m.textContent=`Blue: 1,700 false candidates; orange: 300 real links. At ${t.toFixed(2)} ${t<0.3?'almost every real link is kept, buried among false ones.':t<0.6?'most real links are kept, but more than half of what is kept is still false.':t<0.85?'most of what is kept is real, but almost half the real links are gone.':'what is kept is nearly all real, and almost all real links are lost.'}`}
  body('d-thresh').append(el('div',{style:'max-width:460px'},pic),slider('Cut-off',0,0.95,0.05,t,v=>v.toFixed(2),v=>{t=v;draw()}),row(...[0.15,0.4,0.7,0.9].map(v=>btn(String(v),()=>{t=v;$$('#d-thresh .sl').forEach(s=>s.set(v));draw()},'btn quiet'))),T,m);draw();
})();
