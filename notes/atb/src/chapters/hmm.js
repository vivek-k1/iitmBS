const hmCas={S:['fair','loaded'],E:['1','2','3','4','5','6'],p:[.5,.5],A:[[.95,.05],[.1,.9]],
 B:[[1/6,1/6,1/6,1/6,1/6,1/6],[.1,.1,.1,.1,.1,.5]]};
const hmCG=(stay)=>({S:['ordinary','CG rich'],E:['A','C','G','T'],p:[.9,.1],A:[[.98,.02],[1-stay,stay]],
 B:[[.32,.18,.18,.32],[.1,.4,.4,.1]]});
const hmStrip=(x,lab,guess,W)=>{const n=x.length,cw=Math.min(16,(W-30)/n),W2=Math.max(320,n*cw+24),pic=svg(W2,86,'The sequence with its labels');
 [...x].forEach((c,i)=>{const X=12+i*cw;
  if(lab)pic.append(S('rect',{x:X,y:8,width:cw-.8,height:13,style:`fill:var(${lab[i]?'--o':'--b'});opacity:${lab[i]?.9:.3}`}));
  pic.append(S('text',{x:X+cw/2-.5,y:40,'text-anchor':'middle',style:'font:400 12px "Plex Mono",monospace;fill:var(--ink)'},c));
  if(guess)pic.append(S('rect',{x:X,y:48,width:cw-.8,height:13,style:`fill:var(${guess[i]?'--o':'--b'});opacity:${guess[i]?.9:.3}`}))});
 pic.append(S('text',{x:12,y:76,class:'tick',style:'font-size:12px'},lab?'top: the truth, bottom: what the model says':'the model\u2019s guess'));
 pic.style.maxWidth=W2+'px';return el('div',{class:'scroll'},pic)};
(()=>{
  let R=dnRnd(7),g=null;const m=say(),box=el('div',{});
  const run=()=>{const s=hmSample(hmCas,60,R),v=hmViterbi(hmCas,s.x),ok=v.path.filter((p,i)=>p===s.states[i]).length,
   sixes=[...s.x].filter(c=>c==='6').length;
   box.replaceChildren(hmStrip(s.x,s.states,v.path,560));
   m.textContent=`60 rolls, ${sixes} of them sixes. The model was right about the die in ${ok} of 60 rolls (${Math.round(ok/60*100)} per cent). Log probability of this run: ${neg(hmForward(hmCas,s.x).logp,2)}, of the best history alone ${neg(v.logp,2)}.`};
  body('d-casino').append(box,m,row(btn('Roll again',()=>{R=dnRnd(1+Math.floor(Math.random()*9999));run()})));run();
})();
(()=>{
  const x='3151162464'.split('');let t=1;const m=say(),tab=el('div',{}),box=el('div',{});
  const draw=()=>{const sub=x.slice(0,t),v=hmViterbi(hmCas,sub),V=v.V,c='padding:4px 9px;text-align:center';
    tab.replaceChildren(el('div',{class:'scroll'},el('table',{class:'nums',style:'min-width:0;width:auto;margin:0'},
      el('thead',{},el('tr',{},el('th',{style:c,text:'roll'}),...sub.map((d,i)=>el('th',{style:c+(i===t-1?';color:var(--o)':''),text:d})))),
      el('tbody',{},...hmCas.S.map((s,i)=>el('tr',{},el('th',{style:c,text:s},),
        ...V.map((row,j)=>el('td',{style:c+(j===t-1?';background:var(--ot);font-weight:700':'')+(v.path[j]===i?';color:var(--o)':''),text:row[i]===-Infinity?'\u2212\u221e':row[i].toFixed(2)}))))))));
    box.replaceChildren(hmStrip(sub.join(''),null,v.path,520));
    m.textContent=`After ${t} roll${t===1?'':'s'} the best history ends in "${hmCas.S[v.path[t-1]]}" with log probability ${neg(v.logp,3)}. Each cell takes the better of the two predecessors and adds the emission.`};
  body('d-table').append(tab,box,m,row(btn('Next roll',()=>{t=Math.min(t+1,x.length);draw()}),btn('All of them',()=>{t=x.length;draw()},'btn quiet'),btn('Back to the start',()=>{t=1;draw()},'btn quiet')));draw();
})();
(()=>{
  let R=dnRnd(11),s=null;const m=say(),box=el('div',{}),pic=svg(560,130,'How sure the model is at each roll');
  const run=()=>{s=hmSample(hmCas,60,R);const v=hmViterbi(hmCas,s.x),P=hmPost(hmCas,s.x),n=s.x.length,
   X=i=>24+i*((560-44)/(n-1)),Y=p=>104-p*80;
   box.replaceChildren(hmStrip(s.x,s.states,v.path,560));
   pic.replaceChildren(S('path',{class:'axis',d:'M20 104H548'}),S('path',{d:'M20 24H548',style:'stroke:var(--mut);stroke-width:1;stroke-dasharray:4 4;opacity:.5'}),
    S('text',{x:20,y:18,class:'tick',style:'font-size:12px'},'probability that the die is loaded'),
    S('path',{class:'c-o',style:'fill:none;stroke:var(--o);stroke-width:2.4',d:P.map((r,i)=>(i?'L':'M')+X(i).toFixed(1)+' '+Y(r[1]).toFixed(1)).join('')}));
   const dis=P.filter((r,i)=>(r[1]>.5?1:0)!==v.path[i]).length;
   m.textContent=`The orange curve is the probability of the loaded die at each roll, over all histories. It disagrees with the best history at ${dis} of ${n} rolls${dis?', which is where the model is least sure':''}.`};
  body('d-post').append(box,pic,m,row(btn('Another run',()=>{R=dnRnd(1+Math.floor(Math.random()*9999));run()})));pic.style.maxWidth='560px';run();
})();
(()=>{
  let len=30,R=dnRnd(5);const m=say(),box=el('div',{});
  const run=()=>{const M=hmCG(.97),r=dnRnd(3+Math.floor(R()*999)),n=120,at=25+Math.floor(r()*40),truth=[];
   let s='';for(let i=0;i<n;i++){const inside=i>=at&&i<at+len;truth.push(inside?1:0);
    const w=inside?M.B[1]:M.B[0];let u=r(),a=0,k=0;for(;k<4;k++){a+=w[k];if(u<a)break}s+='ACGT'[Math.min(k,3)]}
   const v=hmViterbi(M,s),found=v.path.slice(at,at+len).filter(x=>x).length,extra=v.path.filter((p,i)=>p&&!truth[i]).length,
    cg=[...s.slice(at,at+len)].filter(c=>c==='C'||c==='G').length;
   box.replaceChildren(hmStrip(s,truth,v.path,560));
   m.textContent=`An island of ${len} letters was planted at place ${at+1}; it came out ${Math.round(cg/len*100)} per cent C or G. The model marked ${found} of its ${len} letters, and ${extra} letter${extra===1?'':'s'} outside it.`};
  body('d-cg').append(slider('Length of the island',8,40,2,len,String,x=>{len=x;run()}),box,m,row(btn('Another genome',()=>{R=dnRnd(1+Math.floor(Math.random()*9999));run()})));run();
})();
