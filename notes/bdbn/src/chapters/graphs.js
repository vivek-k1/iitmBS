const G6L=['A','B','C','D','E','F','G','H'];
const G6E=[[0,1],[0,2],[1,2],[1,3],[2,3],[3,4],[4,5],[4,6],[5,6],[6,7]];
const G6P=[[44,70],[120,26],[120,124],[200,76],[280,76],[352,26],[352,124],[424,124]];

/* One graph, three ways */
(()=>{
  let E=G6E.map(e=>e.slice()),dir=false,sel=-1;
  const pic=svg(460,160,'A graph of eight nodes. Click two nodes to join or separate them'),m=say();
  const T=el('div',{style:'display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:14px;align-items:start'});
  const has=(a,b)=>E.findIndex(e=>(e[0]===a&&e[1]===b)||(!dir&&e[0]===b&&e[1]===a));
  function click(i){
    if(sel<0){sel=i;draw(`${G6L[i]} chosen. Now click the second node.`);return}
    if(sel===i){sel=-1;draw('Choice cleared.');return}
    const k=has(sel,i),a=sel;sel=-1;
    if(k>=0){E.splice(k,1);draw(`Edge ${G6L[a]}${dir?'→':'–'}${G6L[i]} removed.`)}else{E.push([a,i]);draw(`Edge ${G6L[a]}${dir?'→':'–'}${G6L[i]} added.`)}}
  function draw(t){
    ndDraw(pic,G6P,E,{dir:dir,mid:'ahrep',r:()=>13,lin:true,label:i=>G6L[i],fill:i=>i===sel?'var(--o)':'var(--b)',click:click,name:i=>'Node '+G6L[i]});
    const lst=E.map(e=>G6L[e[0]]+(dir?' → ':' – ')+G6L[e[1]]).join('\n');
    const adj=G6L.map((n,i)=>n+': '+(E.filter(e=>e[0]===i||(!dir&&e[1]===i)).map(e=>G6L[e[0]===i?e[1]:e[0]]).sort().join(', ')||'none')).join('\n');
    const M=G6L.map((_,i)=>G6L.map((_,j)=>has(i,j)>=0?1:0));
    const pre=(h,t)=>el('div',{},el('p',{class:'lab',text:h}),el('pre',{style:'margin:4px 0 0;font:400 13px/1.45 "Plex Mono",monospace;white-space:pre;overflow-x:auto',text:t}));
    const mat=el('table',{class:'nums',style:'min-width:0;font-size:12.5px'},el('thead',{},el('tr',{},el('th',{text:''}),...G6L.map(n=>el('th',{text:n})),dir?el('th',{text:'out'}):'')),
      el('tbody',{},...M.map((r,i)=>el('tr',{},el('th',{text:G6L[i]}),...r.map(v=>el('td',{text:String(v),style:v?'font-weight:600;color:var(--o)':'color:var(--mut)'})),dir?el('td',{text:String(r.reduce((a,b)=>a+b,0))}):'')),
        dir?el('tr',{},el('th',{text:'in'}),...G6L.map((_,j)=>el('td',{text:String(M.reduce((a,r)=>a+r[j],0))})),el('td',{text:''})):''));
    T.replaceChildren(pre('Edge list',lst),pre('Adjacency list',adj),el('div',{},el('p',{class:'lab',text:'Adjacency matrix'}),el('div',{style:'overflow-x:auto'},mat)));
    m.textContent=t||(dir?'Directed: each row of the matrix sums to an out-degree, each column to an in-degree.':'Undirected: the matrix is symmetric, so its upper triangle already holds everything.')}
  const dbtn=btn('Make it directed',function(){dir=!dir;this.textContent=dir?'Make it undirected':'Make it directed';sel=-1;draw()});
  body('d-rep').append(el('div',{style:'max-width:480px'},pic),m,row(dbtn,btn('Back to the example',()=>{E=G6E.map(e=>e.slice());sel=-1;draw()},'btn quiet')),T);draw();
})();

/* Measure one node */
(()=>{
  const g=ngBuild(G6E.map(e=>[G6L[e[0]],G6L[e[1]]]),{nodes:G6L});
  let cur=3;
  const pic=svg(460,160,'The example graph. Click a node to measure it'),m=say(),T=el('div',{});
  function draw(){
    const nb=ngNb(g,cur).map(v=>g.idx[g.lab[v]]),k=nb.length,inner=G6E.filter(e=>nb.includes(e[0])&&nb.includes(e[1]));
    ndDraw(pic,G6P,G6E,{r:()=>13,lin:true,label:i=>G6L[i],
      fill:i=>i===cur?'var(--o)':nb.includes(i)?'var(--b)':'var(--rule)',
      estroke:(q,e)=>inner.some(x=>x===e)?'var(--o)':(e[0]===cur||e[1]===cur)?'var(--b)':'var(--rule)',
      ewidth:(q,e)=>inner.some(x=>x===e)?3.2:1.6,click:i=>{cur=i;draw()},name:i=>'Measure node '+G6L[i]});
    const pairs=k*(k-1)/2,c=pairs?inner.length/pairs:0;
    T.replaceChildren(el('dl',{class:'nums'},
      el('dt',{text:'Degree of '+G6L[cur]}),el('dd',{text:String(k)}),
      el('dt',{text:'Pairs of neighbours'}),el('dd',{text:String(pairs)}),
      el('dt',{text:'Of those, joined'}),el('dd',{text:String(inner.length)}),
      el('dt',{text:'Clustering coefficient'}),el('dd',{text:c.toFixed(3)}),
      el('dt',{text:'Average clustering, whole graph'}),el('dd',{text:ngClusAvg(g).toFixed(3)}),
      el('dt',{text:'Density, whole graph'}),el('dd',{text:ngDensity(g).toFixed(3)})));
    m.textContent=k<2?`${G6L[cur]} has ${k} neighbour${k===1?'':'s'}, so there is no pair to count and its clustering is 0 by convention.`
      :`${G6L[cur]} has ${k} neighbours, which make ${pairs} pair${pairs>1?'s':''}. ${inner.length} of them ${inner.length===1?'is':'are'} joined, in orange, so its clustering coefficient is ${inner.length}/${pairs} = ${c.toFixed(3)}.`}
  body('d-node').append(el('div',{style:'max-width:480px'},pic),T,m);draw();
})();

/* Same average, different shape */
(()=>{
  const n=40,rnd=mkRnd(21);
  const ring=[];for(let i=0;i<n;i++)ring.push([''+i,''+((i+1)%n)]);
  const star=[];for(let i=1;i<n;i++)star.push(['0',''+i]);star.push(['1','2']);
  const er=nmERm(n,40,rnd).edges;
  const ba=nmBA(n,1,mkRnd(5)).edges;ba.push(['3','7']);
  const NETS=[['A ring',ring],['A star',star],['Random',er],['Grown by attachment',ba]];
  let k=0;
  const pic=svg(300,240,'The chosen network'),hist=svg(300,170,'How many nodes have each degree'),m=say(),T=el('div',{});
  const tabs=NETS.map((x,i)=>btn(x[0],()=>{k=i;draw()},''));
  const nodes=Array.from({length:n},(_,i)=>''+i);
  const cache=NETS.map(([,E],q)=>{const g=ngBuild(E,{nodes:nodes}),EI=ngEdges(g).map(e=>[e[0],e[1]]);return{g:g,EI:EI,P:q===0?ndCircle(n,{W:300,H:240}):ndLayout(n,EI,{W:300,H:240,iter:300})}});
  function draw(){
    const {g,EI,P}=cache[k],deg=ngDegs(g),mx=Math.max(...deg);
    tabs.forEach((b,i)=>b.setAttribute('aria-pressed',i===k?'true':'false'));
    ndDraw(pic,P,EI,{r:i=>3+Math.min(7,deg[i]*0.7),fill:i=>deg[i]===mx&&mx>4?'var(--o)':'var(--b)'});
    hist.replaceChildren();
    const cnt=new Array(mx+1).fill(0);deg.forEach(d=>cnt[d]++);const top=Math.max(...cnt),bw=Math.min(26,260/(mx+1));
    cnt.forEach((c,d)=>{const h=c?Math.max(2,120*c/top):0;
      hist.append(S('rect',{x:24+d*bw,y:142-h,width:Math.max(2,bw-2),height:h,fill:'var(--b)'}));
      if(c)hist.append(S('text',{x:24+d*bw+bw/2-1,y:136-h,'text-anchor':'middle','font-size':9.5,fill:'var(--mut)'},String(c)))});
    [0,mx].forEach(d=>hist.append(S('text',{x:24+d*bw+bw/2-1,y:158,'text-anchor':'middle','font-size':10,fill:'var(--mut)'},String(d))));
    hist.append(S('text',{x:150,y:170,'text-anchor':'middle','font-size':10,fill:'var(--mut)'},'degree'));
    T.replaceChildren(el('dl',{class:'nums'},
      el('dt',{text:'Edges'}),el('dd',{text:String(g.m)}),
      el('dt',{text:'Average degree'}),el('dd',{text:ngAvgDeg(g).toFixed(2)}),
      el('dt',{text:'Largest degree'}),el('dd',{text:String(mx)}),
      el('dt',{text:'Average clustering'}),el('dd',{text:ngClusAvg(g).toFixed(3)}),
      el('dt',{text:'Nodes in the largest piece'}),el('dd',{text:String(ngGiant(g))})));
    m.textContent=['Every node has exactly two neighbours: one bar.','One node holds almost everything; the rest have one or two. The same average as the ring.','Most nodes near the average, a few above and below, and some left out altogether.','Most nodes have one or two links and a few have many: a long tail to the right.'][k]}
  const bar=el('div',{class:'seg',role:'group','aria-label':'Network'});tabs.forEach(b=>bar.append(b));
  body('d-dist').append(bar,el('div',{style:'display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:10px;align-items:end'},pic,hist),T,m);draw();
})();
