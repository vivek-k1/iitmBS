const sgC=['--s1','--s2','--s3','--s4','--s5'],sgL=['a','b','c','d','e'];
// draws the network. col: colours, on: path in bold, small: only these nodes
function sgDraw(pic,col,on,E=ccE,N=ccN){pic.replaceChildren();const best=new Set();if(on)for(let i=1;i<on.length;i++){best.add(on[i-1]+on[i]);best.add(on[i]+on[i-1])}
  for(const[u,v,p]of E){const[a,b]=[ccP[u],ccP[v]],t=best.has(u+v);pic.append(S('path',{d:`M${a[0]} ${a[1]}L${b[0]} ${b[1]}`,class:'ln',style:t?'stroke:var(--ink);stroke-width:4.5':''}))}
  for(const[u,v,p]of E){const[a,b]=[ccP[u],ccP[v]],q=(u==='E'&&v==='T1')||(u==='D'&&v==='T2')?.27:.42,x=a[0]+(b[0]-a[0])*q,y=a[1]+(b[1]-a[1])*q;pic.append(S('rect',{x:x-14,y:y-10,width:28,height:18,style:'fill:var(--pane)'}),S('text',{x,y:y+5,class:'tick','text-anchor':'middle'},String(p).replace('0.','.')))}
  for(const n of N){const[x,y]=ccP[n],c=col?sgC[col[n]]:null;pic.append(S('circle',{cx:x,cy:y,r:22,style:c?`fill:var(${c})`:'fill:var(--bg);stroke:var(--mut);stroke-width:1.6'}),S('text',{x,y:y+6,class:'lab','text-anchor':'middle',style:`font-weight:600;fill:var(${c?'--bg':'--ink'})`},n));if(c)pic.append(S('text',{x:x+27,y:y-13,class:'tick','text-anchor':'middle',style:'font-weight:600'},sgL[col[n]]))}}
(()=>{
  let t=1,c=.2,o=.3;const m=say(),W=560,pic=svg(W,60,'Probability of the edge');
  function draw(){const z=-3+1.1*t+2*c+.8*o,p=1/(1+Math.exp(-z));pic.replaceChildren(S('rect',{x:4,y:14,width:W-8,height:26,style:'fill:var(--bg);stroke:var(--rule)'}),S('rect',{x:4,y:14,width:(W-8)*p,height:26,class:'f-b'}));m.textContent=`Sum ${neg(z)}, probability ${p.toFixed(2)}. As a weight in the graph: −ln p = ${(-Math.log(p)).toFixed(2)}. ${p<.5?'More likely an error than a true contact.':p>.9?'Almost certain.':'More likely true than not.'}`}
  body('d-edge').append(slider('Times observed',0,6,1,t,String,v=>{t=v;draw()}),slider('Correlation of the genes',-1,1,.1,c,x=>neg(x,1),v=>{c=v;draw()}),slider('Overlap of neighbours',0,2,.1,o,x=>x.toFixed(1),v=>{o=v;draw()}),pic,m);draw();
})();
(()=>{
  const best=ccBrute(4)[0],pic=svg(525,262,'Network of nine proteins with random colours');let n=0,h=0,rec=null,col;const m=say(),cnt=el('p',{class:'say2',text:''});
  function round(){col=ccPaint(4);const r=ccDP(4,col).best;n++;const ok=r&&Math.abs(r[1]-best[1])<1e-9;if(ok)h++;if(r&&(!rec||r[1]<rec[1]))rec=r;return r}
  function show(r){sgDraw(pic,col,r&&r[0]);m.textContent=r?`Best colourful path in this round: ${r[0].join(', ')} with probability ${Math.exp(-r[1]).toFixed(3)}. ${Math.abs(r[1]-best[1])<1e-9?'This is the best path of all.':'There is a better one, but two of its nodes have the same colour this time.'}`:'No colourful path in this round. Paint again.';count()}
  function count(){cnt.textContent=n?`${n} round${n===1?'':'s'}, best path found in ${h} (${(100*h/n).toFixed(1)} per cent; expected 9.4). Best result so far: ${rec?rec[0].join(', ')+' with '+Math.exp(-rec[1]).toFixed(3):'none'}.`:''}
  sgDraw(pic,null,null);m.textContent='Numbers on the edges are probabilities. Not painted yet.';
  body('d-colour').append(pic,m,cnt,row(btn('Paint and search',()=>show(round())),btn('100 rounds',()=>{let r;for(let i=0;i<100;i++)r=round();show(r)},'btn quiet'),btn('Start again',()=>{n=h=0;rec=null;sgDraw(pic,null,null);m.textContent='Not painted yet.';count()},'btn quiet')));
})();
(()=>{
  const E=[['R1','A',.7],['R1','B',.9],['A','B',.5],['A','D',.6],['B','D',.7],['B','E',.8],['D','E',.9]],N=['R1','A','B','D','E'],St=['R1'],Tt=['D','E'],col={R1:0,A:1,B:1,D:2,E:2},L=ccDP(3,col,E,St,Tt).levels;let step=0;const m=say(),pic=svg(380,240,'Small network with three colours'),T=el('div',{});
  const text=['Only the receptor R1 has an entry. All others are infinite.','A and B are neighbours of R1 and have another colour. Each gets an entry with two colours.','D and E are the goals. For each, the best neighbour is chosen.'];
  function draw(){const on=step===2?L[2].get('E|7')[1]:null;sgDraw(pic,col,on,E,N);const rows=[];for(let i=0;i<=step;i++)for(const[k,[s,p]]of L[i]){const[v,X]=k.split('|');rows.push(el('tr',{},el('td',{text:v}),el('td',{text:[0,1,2].filter(b=>+X>>b&1).map(b=>sgL[b]).join(' ')}),el('td',{text:s.toFixed(3)}),el('td',{text:p.join(', ')})))}
    T.replaceChildren(el('table',{style:'min-width:0;width:100%'},el('thead',{},el('tr',{},...['Node v','Colours X','W(v, X)','Path'].map(t=>el('th',{text:t})))),el('tbody',{},...rows)));m.textContent=text[step]+(step===2?` The path through A is not better at D: ${(-Math.log(.7*.6)).toFixed(3)} against ${(-Math.log(.9*.7)).toFixed(3)}. The best goal is E with probability ${(.9*.8).toFixed(2)}.`:'');nx.disabled=step===2}
  const nx=btn('One node more',()=>{step++;draw()});body('d-table').append(el('div',{style:'max-width:420px'},pic),T,m,row(nx,btn('Start again',()=>{step=0;draw()},'btn quiet')));draw();
})();
(()=>{
  let k=6,e=2;const m=say(),T=el('div',{}),f=x=>x>=1e6?x.toExponential(1).replace(/e\+?(\d+)/,(_,x)=>' · 10'+String(+x).replace(/\d/g,d=>'⁰¹²³⁴⁵⁶⁷⁸⁹'[d])):Math.round(x).toLocaleString('en-GB');
  function draw(){const line=(a,b)=>{const p=ccProb(a);return el('tr',{},...[String(a),`${(100*(1-10**-b)).toFixed(b>2?b-2:0)} %`,p.toFixed(p<.001?5:4),f(ccRounds(p,10**-b)),f(4389*2**a)].map(x=>el('td',{text:x})))};
    T.replaceChildren(el('div',{class:'scroll'},el('table',{class:'nums'},el('thead',{},el('tr',{},...['Nodes','Certainty','Chance in one round','Rounds','Table entries'].map(t=>el('th',{text:t})))),el('tbody',{},line(k,e),line(k+1,e),line(k,e+1)))));
    const a=ccRounds(ccProb(k),10**-e);m.textContent=`One node more: ${(ccRounds(ccProb(k+1),10**-e)/a).toFixed(1)} times the rounds and twice the table. Ten times the certainty: ${(ccRounds(ccProb(k),10**-(e+1))/a).toFixed(1)} times the rounds.`}
  body('d-trials').append(slider('Nodes in the path',3,11,1,k,String,v=>{k=v;draw()}),row(choice('Certainty',[['90 %',1],['99 %',2],['99.9 %',3]],e,v=>{e=v;draw()})),T,m,el('p',{class:'say2',text:'The table is counted for a network of 4389 proteins. The three lines: your choice, one node more, ten times the certainty.'}));draw();
})();
