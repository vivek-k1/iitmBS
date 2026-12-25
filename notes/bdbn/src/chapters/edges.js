/* Four operators */
(()=>{
  let u=[0.8,-0.4,1.2],v=[0.5,0.6,1.0];const T=el('div',{style:'overflow-x:auto'}),m=say();
  function draw(){const f=x=>(x<0?'−':'')+Math.abs(x).toFixed(2),rows=[['z_u',u],['z_v',v],...Object.entries({Average:'average',Hadamard:'hadamard','Weighted L1':'l1','Weighted L2':'l2'}).map(([n,k])=>[n,EM_OPS[k](u,v)])];
    T.replaceChildren(el('table',{class:'nums',style:'min-width:0'},el('thead',{},el('tr',{},el('th',{text:''}),...[1,2,3].map(i=>el('th',{text:'element '+i})),el('th',{text:'sum'}))),el('tbody',{},...rows.map(([n,x],k)=>el('tr',{},el('th',{text:n}),...x.map(a=>el('td',{text:f(a)})),el('td',{text:f(x.reduce((a,b)=>a+b,0)),style:k===3?'font-weight:600;color:var(--o)':''}))))));
    m.textContent=`All four are symmetric: swapping u and v changes nothing, as an undirected edge should. The Hadamard row sums to ${f(emDot(u,v))}, the dot product; L1 and L2 sum to distances between the two vectors.`}
  const sl=(a,i,lab)=>slider(lab,-1.5,1.5,0.1,a[i],x=>x.toFixed(1),x=>{a[i]=x;draw()});
  body('d-ops').append(sl(u,0,'z_u, element 1'),sl(u,1,'z_u, element 2'),sl(v,0,'z_v, element 1'),sl(v,1,'z_v, element 2'),T,m);draw();
})();

/* What the AUC measures */
(()=>{
  let gap=1;const pic=svg(440,160,'Scores of true edges and of non-edges'),m=say();
  function draw(){const r=emRnd(7),g=()=>{const a=r()||1e-9,b=r();return Math.sqrt(-2*Math.log(a))*Math.cos(2*Math.PI*b)};const P=[],N=[];for(let i=0;i<60;i++){P.push(gap+g());N.push(g())}
    const a=emAUC(P,N);pic.replaceChildren();const X=x=>220+x*45;pic.append(S('line',{x1:10,y1:80,x2:430,y2:80,stroke:'var(--rule)'}));
    P.forEach((x,i)=>pic.append(S('circle',{cx:X(Math.max(-4.6,Math.min(4.6,x))),cy:70-(i%6)*9,r:3.5,fill:'var(--o)'})));N.forEach((x,i)=>pic.append(S('circle',{cx:X(Math.max(-4.6,Math.min(4.6,x))),cy:90+(i%6)*9,r:3.5,fill:'var(--b)'})));
    pic.append(S('text',{x:12,y:20,'font-size':11,fill:'var(--o)'},'true edges'),S('text',{x:12,y:150,'font-size':11,fill:'var(--b)'},'non-edges'));
    m.textContent=`AUC ${a.toFixed(3)}: a true edge outscores a non-edge in ${(100*a).toFixed(1)}% of the ${P.length*N.length} pairs. ${a<0.6?'Close to a half: the scores hardly tell them apart.':a>0.98?'The two groups barely overlap.':''}`}
  body('d-auc').append(el('div',{style:'max-width:460px'},pic),slider('Separation',0,4,0.1,gap,v=>v.toFixed(1),v=>{gap=v;draw()}),m);draw();
})();

/* Link prediction on a planted network */
(()=>{
  let seed=1;const T=el('div',{}),m=say();let hist=[];
  function run(){const r=emRnd(seed*101),G=emPlant(4,20,0.3,0.03,r),A=emAdj(G.n,G.E),E=G.E.slice();for(let i=E.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[E[i],E[j]]=[E[j],E[i]]}
    const nt=Math.round(E.length*0.2),test=E.slice(0,nt),train=E.slice(nt),nb=emNb(emAdj(G.n,train));
    const samp=(k,ex)=>{const o=[];while(o.length<k){const a=Math.floor(r()*G.n),b=Math.floor(r()*G.n);if(a!==b&&!A[a][b]&&!ex.some(x=>x[0]===a&&x[1]===b))o.push([a,b])}return o},negTr=samp(train.length,[]),negTe=samp(nt,negTr);
    const Z=emSkip(G.n,emPairs(emWalks(nb,10,10,1,1,r),3),16,5,4,0.05,r),res={};
    for(const op of ['average','hadamard','l1','l2']){const f=e=>EM_OPS[op](Z[e[0]],Z[e[1]]);const w=emLogit(train.map(f).concat(negTr.map(f)),train.map(()=>1).concat(negTr.map(()=>0)),300,0.5);res[op]=emAUC(test.map(e=>emPred(w,f(e))),negTe.map(e=>emPred(w,f(e))))}
    res.dot=emAUC(test.map(e=>emDot(Z[e[0]],Z[e[1]])),negTe.map(e=>emDot(Z[e[0]],Z[e[1]])));res.cn=emAUC(test.map(e=>emCN(nb,e[0],e[1])),negTe.map(e=>emCN(nb,e[0],e[1])));res.n=G.E.length;res.nt=nt;return res}
  function draw(){const L={average:'Average',hadamard:'Hadamard',l1:'Weighted L1',l2:'Weighted L2',dot:'Dot product, no classifier',cn:'Common neighbours'},last=hist[hist.length-1],mean=k=>hist.reduce((s,h)=>s+h[k],0)/hist.length;
    T.replaceChildren(el('table',{class:'nums',style:'min-width:0'},el('thead',{},el('tr',{},el('th',{text:'Score'}),el('th',{text:'This network'}),el('th',{text:'Mean so far'}))),el('tbody',{},...Object.keys(L).map(k=>el('tr',{},el('th',{text:L[k]}),el('td',{text:last[k].toFixed(3)}),el('td',{text:mean(k).toFixed(3)}))))));
    m.textContent=`${hist.length} network${hist.length>1?'s':''} so far. This one: 80 nodes in four planted groups, ${last.n} edges, ${last.nt} hidden. AUC on the hidden edges against as many fresh non-edges. The average operator stays near one half: a linear model of the average can only add a score for each node, never compare them.`}
  body('d-link').append(row(btn('Run another network',()=>{seed++;hist.push(run());draw()})),el('div',{style:'overflow-x:auto'},T),m);hist.push(run());draw();
})();
