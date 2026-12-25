/* Shared toy community */
const MB_A=[['A1',['sugar'],['x'],'A'],['A2',['x'],['acetate'],'A'],['A3',['lactate'],['y'],'A'],['A4',['y','x'],['biomass A'],'A'],['A5',['sugar'],['H2'],'A']];
const MB_B=[['B1',['acetate'],['z'],'B'],['B2',['z'],['lactate'],'B'],['B3',['H2'],['w'],'B'],['B4',['w','z'],['v'],'B'],['B5',['v','methionine'],['biomass B'],'B'],['B6',['glucose'],['u'],'B'],['B7',['u'],['ethanol'],'B']];
const MB_SEED=['sugar','glucose'];

/* Two organisms, one medium */
(()=>{
  let mode=2,step=0;
  const pic=svg(480,330,'Reactions of two organisms around a shared medium'),m=say(),out=el('div',{});
  const rows=[...MB_A,...MB_B];
  function R(){return mode===0?MB_A:mode===1?MB_B:MB_A.concat(MB_B)}
  function draw(){
    tabs.forEach((b,i)=>b.setAttribute('aria-pressed',i===mode?'true':'false'));
    const sc=mqScope(R(),MB_SEED),order=sc.order,fired=new Set(order.slice(0,step).map(i=>R()[i][0]));
    const pool=new Set(MB_SEED);R().forEach(r=>{if(fired.has(r[0]))r[2].forEach(y=>pool.add(y))});
    pic.replaceChildren();
    [['Organism A',20,MB_A],['Organism B',250,MB_B]].forEach(([t,x0,L],k)=>{
      const live=(mode===2||mode===k);
      pic.append(S('text',{x:x0,y:18,'font-size':12,'font-weight':600,fill:live?'var(--ink)':'var(--mut)'},t));
      L.forEach((r,i)=>{const y=40+i*40,on=fired.has(r[0]),done=step>=order.length,stuck=live&&done&&!on;
        pic.append(S('rect',{x:x0,y:y-14,width:210,height:30,rx:5,fill:on?'var(--o)':'none',stroke:stuck?'var(--r)':live?'var(--rule)':'var(--rule)','stroke-width':stuck?2:1,'stroke-dasharray':live?'':'3 3',opacity:live?1:.45}));
        pic.append(S('text',{x:x0+8,y:y+5,'font-size':11,fill:on?'#fff':'var(--ink)',opacity:live?1:.5},r[0]+': '+r[1].join(' + ')+' → '+r[2].join(' + ')))})});
    const st=k=>{const L=k?MB_B:MB_A;return L.filter(r=>!sc.on[R().indexOf(r)]).length};
    out.replaceChildren(el('dl',{class:'nums'},el('dt',{text:'Pool now'}),el('dd',{text:[...pool].join(', '),style:'white-space:normal;overflow-wrap:anywhere;text-align:right'}),
      el('dt',{text:'Reactions fired'}),el('dd',{text:step+' of '+order.length+' that can fire'})));
    if(step<order.length)m.textContent=step===0?'Seeds only: sugar and glucose. Press Step to fire every reaction whose reactants are all in the pool, one at a time.':'Fired '+R()[order[step-1]][0]+'. Its products join the pool.';
    else{const a=mqStuck(MB_A,MB_SEED,'A'),b=mqStuck(MB_B,MB_SEED,'B'),ab=MB_A.concat(MB_B),ta=mqStuck(ab,MB_SEED,'A'),tb=mqStuck(ab,MB_SEED,'B');
      m.textContent=mode===0?`Alone, A is stuck on ${a} reactions: it has no lactate.`:mode===1?`Alone, B is stuck on ${b} reactions: no acetate and no hydrogen reach it.`
        :`Together: A has ${ta} stuck reactions instead of ${a}, so its support index is 1 − ${ta}/${a} = ${mqMSI(a,ta).toFixed(2)}. B has ${tb} instead of ${b}: 1 − ${tb}/${b} = ${mqMSI(b,tb).toFixed(2)}. B5 stays stuck because neither makes methionine.`}}
  const tabs=['A alone','B alone','Together'].map((t,i)=>btn(t,()=>{mode=i;step=0;draw()},''));
  const bar=el('div',{class:'seg',role:'group','aria-label':'Community'});tabs.forEach(b=>bar.append(b));
  body('d-scope').append(bar,el('div',{style:'overflow-x:auto'},el('div',{style:'min-width:480px'},pic)),out,m,
    row(btn('Step',()=>{const n=mqScope(R(),MB_SEED).order.length;if(step<n)step++;draw()}),btn('Run to the end',()=>{step=mqScope(R(),MB_SEED).order.length;draw()},'btn quiet'),btn('Reset',()=>{step=0;draw()},'btn quiet')));draw();
})();

/* Every pathway up to a size */
(()=>{
  const all=MB_A.concat(MB_B),T=['acetate','lactate','v','biomass A','ethanol'];let t=3,beta=4;
  const m=say(),list=el('div',{});
  function draw(){tb.forEach((b,i)=>b.setAttribute('aria-pressed',i===t?'true':'false'));
    const P=mqPaths(all,MB_SEED,T[t],beta);
    list.replaceChildren(...(P.length?P.map(p=>el('p',{class:'mono',text:p.map(i=>all[i][0]).join(' → ')})):[el('p',{text:'No pathway of this size.',style:'color:var(--mut)'})]));
    const need=[1,2,3,4,5,6,7].find(b=>mqPaths(all,MB_SEED,T[t],b).length);
    m.textContent=P.length?`${P.length} minimal pathway${P.length>1?'s':''} of at most ${beta} reactions make ${T[t]} from sugar and glucose. ${P.some(p=>p.some(i=>all[i][3]==='A'))&&P.some(p=>p.some(i=>all[i][3]==='B'))?'It crosses the medium: both organisms take part.':'One organism does it alone.'}`
      :`${T[t]} needs at least ${need} reactions. Raise the bound.`}
  const tb=T.map((x,i)=>btn(x,()=>{t=i;draw()},''));const bar=el('div',{class:'seg',role:'group','aria-label':'Target'});tb.forEach(b=>bar.append(b));
  body('d-paths').append(bar,slider('Largest pathway, β',1,7,1,beta,v=>String(v),v=>{beta=v;draw()}),list,m);draw();
})();

/* Five co-cultures */
(()=>{
  const D=[['K. vulgare','B. megaterium',0.224,0.016],['Y. lipolytica','C. fimi',0.120,0.018],['D. vulgaris','M. maripaludis',0.179,0.036],['C. cellulolyticum','C. acetobutylicum',0.052,0.003],['P. stipitis','S. cerevisiae',0.032,0.016]];
  let k=0;const pic=svg(440,130,'Support index both ways'),m=say();
  function draw(){tb.forEach((b,i)=>b.setAttribute('aria-pressed',i===k?'true':'false'));const [a,b,x,y]=D[k];pic.replaceChildren();
    [[a,x,'var(--o)'],[b,y,'var(--b)']].forEach(([n,v,c],i)=>{const yy=24+i*52;
      pic.append(S('text',{x:0,y:yy-6,'font-size':12,fill:'var(--ink)'},'help received by '+n),S('rect',{x:0,y:yy,width:Math.max(2,v/0.25*400),height:20,fill:c}),S('text',{x:Math.max(2,v/0.25*400)+6,y:yy+15,'font-size':12,fill:'var(--ink)'},v.toFixed(3)))});
    m.textContent=`The index for ${a} is ${(x/y).toFixed(1)} times the index for ${b}: ${b} unlocks a larger share of its partner\u2019s stuck reactions than the other way round. In the laboratory, ${a} was the partner with the higher biomass in co-culture.`}
  const tb=D.map((d,i)=>btn(d[0]+', '+d[1],()=>{k=i;draw()},''));
  const bar=el('div',{class:'seg',role:'group','aria-label':'Pair'});tb.forEach(b=>bar.append(b));
  body('d-pair').append(bar,el('div',{style:'max-width:460px'},pic),m);draw();
})();
