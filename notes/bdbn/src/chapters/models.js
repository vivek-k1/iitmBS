/* Watch the giant appear */
(()=>{
  let c=0.8,seed=4;const n=120,big=1500;
  const pic=svg(320,260,'A random network of 120 nodes, with its largest piece in orange'),cur=svg(300,200,'Share of nodes in the largest piece against average degree'),m=say(),T=el('div',{});
  const theory=c=>{if(c<=1)return 0;let S=.5;for(let i=0;i<300;i++)S=1-Math.exp(-c*S);return S};
  function giantShare(N,cc,s){const w=nmERm(N,Math.round(cc*N/2),mkRnd(s));return ngGiant(ngBuild(w.edges,{nodes:w.nodes}))/N}
  const P=ndCircle(n,{W:320,H:260,pad:16});
  function draw(){
    const w=nmERm(n,Math.round(c*n/2),mkRnd(seed)),g=ngBuild(w.edges,{nodes:w.nodes}),comp=ngComps(g)[0],inG=new Set(comp.map(v=>+g.lab[v]));
    const E=ngEdges(g).map(e=>[+g.lab[e[0]],+g.lab[e[1]]]);
    ndDraw(pic,P,E,{r:()=>3.4,fill:i=>inG.has(i)?'var(--o)':'var(--b)',estroke:(k,e)=>inG.has(e[0])?'var(--o)':'var(--rule)',ewidth:()=>1});
    const sim=giantShare(big,c,seed+7);
    cur.replaceChildren();
    const X=v=>34+v*(256/4),Y=s=>170-s*150;
    cur.append(S('line',{x1:30,x2:294,y1:170,y2:170,stroke:'var(--rule)'}),S('line',{x1:34,x2:34,y1:14,y2:170,stroke:'var(--rule)'}));
    let d='';for(let v=0;v<=4;v+=0.02)d+=(d?'L':'M')+X(v).toFixed(1)+' '+Y(theory(v)).toFixed(1);
    cur.append(S('path',{d:d,fill:'none',stroke:'var(--mut)','stroke-width':1.6}));
    cur.append(S('line',{x1:X(1),x2:X(1),y1:14,y2:170,stroke:'var(--rule)','stroke-dasharray':'4 3'}));
    cur.append(S('circle',{cx:X(c),cy:Y(sim),r:5,fill:'var(--o)'}));
    [0,1,2,3,4].forEach(v=>cur.append(S('text',{x:X(v),y:186,'text-anchor':'middle','font-size':10,fill:'var(--mut)'},String(v))));
    cur.append(S('text',{x:164,y:198,'text-anchor':'middle','font-size':10,fill:'var(--mut)'},'average degree'));
    cur.append(S('text',{x:30,y:Y(1)+4,'text-anchor':'end','font-size':10,fill:'var(--mut)'},'all'));
    T.replaceChildren(el('dl',{class:'nums'},
      el('dt',{text:'Average degree'}),el('dd',{text:c.toFixed(2)}),
      el('dt',{text:'Largest piece, the drawing'}),el('dd',{text:comp.length+' of '+n}),
      el('dt',{text:'Largest piece, 1,500 nodes'}),el('dd',{text:(100*sim).toFixed(1)+'%'}),
      el('dt',{text:'Theory for a large network'}),el('dd',{text:(100*theory(c)).toFixed(1)+'%'})));
    m.textContent=c<1?`Below an average degree of 1 the network is dust: the largest piece holds ${(100*sim).toFixed(1)} per cent of the nodes.`
      :`Above 1 a single giant forms. At ${c.toFixed(2)} it holds about ${(100*theory(c)).toFixed(0)} per cent in theory and ${(100*sim).toFixed(0)} per cent in this simulation.`}
  body('d-er').append(el('div',{style:'display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:10px;align-items:center'},pic,cur),
    slider('Average degree',0.1,4,.05,c,v=>v.toFixed(2),v=>{c=v;draw()}),T,m,row(btn('Another random network',()=>{seed++;draw()},'btn quiet')));
  draw();
})();

/* A few shortcuts: Watts and Strogatz */
(()=>{
  const n=400,k=8;let p=0.01,seed=2;
  const PS=[0,0.0005,0.001,0.002,0.005,0.01,0.02,0.05,0.1,0.2,0.5,1];
  const meas=(pp,s)=>{const w=nmWS(n,k,pp,mkRnd(s)),g=ngBuild(w.edges,{nodes:w.nodes});return[ngClusAvg(g),ngCPL(g)]};
  const base=meas(0,1);
  const curve=PS.map(pp=>{let c=0,l=0;for(let s=1;s<=2;s++){const v=meas(pp,s);c+=v[0];l+=v[1]}return[pp,c/2/base[0],l/2/base[1]]});
  const pic=svg(300,300,'A ring of 60 nodes, each joined to its 8 nearest neighbours, with some edges rewired'),cv=svg(320,220,'Clustering and path length against rewiring, relative to the ring'),m=say(),T=el('div',{});
  const P=ndCircle(60,{W:300,H:300,pad:16});
  function draw(){
    const w=nmWS(60,k,p,mkRnd(seed)),E=w.edges.map(e=>[+e[0],+e[1]]);
    const near=(a,b)=>{const d=Math.abs(a-b);return Math.min(d,60-d)<=k/2};
    ndDraw(pic,P,E,{r:()=>3.2,estroke:(q,e)=>near(e[0],e[1])?'var(--rule)':'var(--o)',ewidth:(q,e)=>near(e[0],e[1])?1:1.8});
    const now=meas(p,seed+11);
    cv.replaceChildren();
    const lx=v=>v<=0?0:Math.log10(v)+4,X=v=>36+lx(v)*(270/4),Y=s=>186-s*168;
    cv.append(S('line',{x1:32,x2:310,y1:186,y2:186,stroke:'var(--rule)'}),S('line',{x1:36,x2:36,y1:12,y2:186,stroke:'var(--rule)'}));
    const path=(j,col)=>{let d='';curve.forEach(r=>{if(r[0]===0)return;d+=(d?'L':'M')+X(r[0]).toFixed(1)+' '+Y(r[j]).toFixed(1)});cv.append(S('path',{d:d,fill:'none',stroke:col,'stroke-width':2}))};
    path(1,'var(--b)');path(2,'var(--o)');
    if(p>0)cv.append(S('line',{x1:X(p),x2:X(p),y1:12,y2:186,stroke:'var(--mut)','stroke-dasharray':'4 3'}));
    [['0.0001',1e-4],['0.001',1e-3],['0.01',.01],['0.1',.1],['1',1]].forEach(([t,v])=>cv.append(S('text',{x:X(v),y:202,'text-anchor':'middle','font-size':10,fill:'var(--mut)'},t)));
    cv.append(S('text',{x:300,y:Y(curve[3][1])-8,'text-anchor':'end','font-size':10.5,fill:'var(--b)'},'clustering'));
    cv.append(S('text',{x:60,y:Y(curve[5][2])+18,'font-size':10.5,fill:'var(--o)'},'path length'));
    cv.append(S('text',{x:172,y:216,'text-anchor':'middle','font-size':10,fill:'var(--mut)'},'rewiring probability'));
    T.replaceChildren(el('dl',{class:'nums'},
      el('dt',{text:'Clustering, against the ring'}),el('dd',{text:(now[0]/base[0]).toFixed(3)}),
      el('dt',{text:'Path length, against the ring'}),el('dd',{text:(now[1]/base[1]).toFixed(3)}),
      el('dt',{text:'Ring of 400: clustering, path length'}),el('dd',{text:base[0].toFixed(3)+', '+base[1].toFixed(1)})));
    m.textContent=p===0?'The ring: high clustering and long paths. Every node is the same as every other.'
      :`Rewiring ${(100*p).toFixed(p<0.01?2:1)} per cent of the edges keeps ${(100*now[0]/base[0]).toFixed(0)} per cent of the clustering and leaves paths at ${(100*now[1]/base[1]).toFixed(0)} per cent of their length. The orange edges in the drawing are the shortcuts.`}
  body('d-ws').append(el('div',{style:'display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:10px;align-items:center'},pic,cv),
    slider('Rewiring probability',0,4,.05,2,v=>{const q=v<=0?0:Math.pow(10,v-4);return q===0?'0':q<0.01?q.toFixed(4):q.toFixed(3)},v=>{p=v<=0?0:Math.pow(10,v-4);draw()}),T,m,
    row(btn('One per cent',()=>{p=.01;$$('#d-ws .sl')[0].set(2);draw()}),btn('Fully random',()=>{p=1;$$('#d-ws .sl')[0].set(4);draw()},'btn quiet'),btn('Another draw',()=>{seed++;draw()},'btn quiet')));
  draw();
})();

/* Grow a network */
(()=>{
  let E,deg,rnd,pending;
  const pic=svg(320,260,'A growing network'),ll=svg(300,220,'Degree distribution on logarithmic axes'),m=say(),T=el('div',{style:'overflow-x:auto'});
  function reset(){E=[[0,1],[0,2],[1,2]];deg=[2,2,2];rnd=mkRnd(8);pending=null;draw()}
  function addOne(){const tot=deg.reduce((a,b)=>a+b,0),v=deg.length,ch=new Set();
    while(ch.size<Math.min(2,v)){let x=rnd()*tot,i=0;while(x>=deg[i]){x-=deg[i];i++}ch.add(i)}
    deg.push(0);ch.forEach(i=>{E.push([v,i]);deg[i]++;deg[v]++})}
  function draw(){
    const n=deg.length,tot=deg.reduce((a,b)=>a+b,0);
    pic.replaceChildren();
    if(n<=60){const P=ndLayout(n,E,{W:320,H:260,iter:250});const mx=Math.max(...deg);
      ndDraw(pic,P,E,{r:i=>3+Math.min(10,deg[i]*0.9),fill:i=>deg[i]===mx?'var(--o)':'var(--b)',label:n<=12?(i=>String(i+1)):null})}
    else pic.append(S('text',{x:160,y:130,'text-anchor':'middle','font-size':13,fill:'var(--mut)'},n.toLocaleString('en-GB')+' nodes: too many to draw'));
    ll.replaceChildren();
    const cnt={};deg.forEach(d=>cnt[d]=(cnt[d]||0)+1);
    const ks=Object.keys(cnt).map(Number),kmax=Math.max(...ks);
    const X=k=>34+Math.log10(k)/Math.log10(Math.max(10,kmax*1.2))*256,Y=p=>186-(Math.log10(p)+Math.log10(n))/Math.log10(n)*170;
    ll.append(S('line',{x1:30,x2:294,y1:186,y2:186,stroke:'var(--rule)'}),S('line',{x1:34,x2:34,y1:12,y2:186,stroke:'var(--rule)'}));
    ks.forEach(k=>ll.append(S('circle',{cx:X(k),cy:Y(cnt[k]/n),r:3,fill:'var(--b)'})));
    if(n>100){const k0=2,p0=cnt[2]/n||.5,k1=Math.max(10,kmax);ll.append(S('line',{x1:X(k0),y1:Y(p0),x2:X(k1),y2:Y(p0*Math.pow(k1/k0,-3)),stroke:'var(--o)','stroke-width':1.5,'stroke-dasharray':'5 4'}));
      ll.append(S('text',{x:290,y:24,'text-anchor':'end','font-size':10.5,fill:'var(--o)'},'slope −3'))}
    ll.append(S('text',{x:164,y:206,'text-anchor':'middle','font-size':10,fill:'var(--mut)'},'degree, logarithmic'));
    ll.append(S('text',{x:14,y:100,'text-anchor':'middle','font-size':10,fill:'var(--mut)',transform:'rotate(-90 14 100)'},'share of nodes'));
    if(n<=12)T.replaceChildren(el('table',{class:'nums',style:'min-width:0;width:100%'},
      el('thead',{},el('tr',{},el('th',{text:'Node'}),...deg.map((_,i)=>el('th',{text:String(i+1)})))),
      el('tbody',{},el('tr',{},el('th',{text:'Degree'}),...deg.map(d=>el('td',{text:String(d)}))),
        el('tr',{},el('th',{text:'Chance of the next link'}),...deg.map(d=>el('td',{text:(d/tot).toFixed(3)}))))));
    else T.replaceChildren(el('dl',{class:'nums'},
      el('dt',{text:'Nodes'}),el('dd',{text:n.toLocaleString('en-GB')}),
      el('dt',{text:'Largest degree'}),el('dd',{text:String(kmax)}),
      el('dt',{text:'Share of nodes with degree 2'}),el('dd',{text:(100*(cnt[2]||0)/n).toFixed(1)+'%'})));
    m.textContent=n<=12?`Each new node makes two links, chosen in proportion to degree. Node ${deg.indexOf(Math.max(...deg))+1} is ahead and most likely to gain the next one.`
      :`${n.toLocaleString('en-GB')} nodes. Most have two or three links, a few have ${kmax} or close to it, and the points fall roughly along a line of slope −3.`}
  body('d-ba').append(el('div',{style:'display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:10px;align-items:center'},pic,ll),T,m,
    row(btn('Add a node',()=>{addOne();draw()}),btn('Add 1,000',()=>{for(let i=0;i<1000;i++)addOne();draw()},'btn quiet'),btn('Add 10,000',()=>{for(let i=0;i<10000;i++)addOne();draw()},'btn quiet'),btn('Start again',reset,'btn quiet')));
  reset();
})();
