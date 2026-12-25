const G7L=['A','B','C','D','E','F','G','H','I','J','K'];
const G7E=[[0,1],[0,2],[0,3],[1,2],[2,3],[3,4],[4,5],[5,6],[5,7],[6,7],[6,8],[7,8],[0,9],[0,10]];
const G7P=[[110,110],[60,46],[150,40],[196,104],[270,110],[344,104],[392,46],[404,160],[456,108],[40,150],[96,186]];
const G7=ngBuild(G7E.map(e=>[G7L[e[0]],G7L[e[1]]]),{nodes:G7L});

/* Five measures, one network */
(()=>{
  const M=[['Degree',ngDegs(G7).map(k=>k/(G7.n-1))],['Closeness',ngCloseAll(G7)],['Betweenness',ngBetw(G7)],['Eigenvector',ngEig(G7)],['PageRank',ngPage(G7,0.85)]];
  let k=0;
  const pic=svg(480,210,'The example graph, with node size showing the chosen measure'),m=say(),T=el('div',{style:'overflow-x:auto'});
  const tabs=M.map((x,i)=>btn(x[0],()=>{k=i;draw()},''));
  function draw(){
    const v=M[k][1],mx=Math.max(...v),top=v.indexOf(mx);
    tabs.forEach((b,i)=>b.setAttribute('aria-pressed',i===k?'true':'false'));
    ndDraw(pic,G7P,G7E,{r:i=>6+14*(mx?v[i]/mx:0),label:i=>G7L[i],fill:i=>i===top?'var(--o)':'var(--b)'});
    const ord=v.map((x,i)=>[x,i]).sort((a,b)=>b[0]-a[0]).slice(0,5);
    T.replaceChildren(el('table',{class:'nums',style:'min-width:0;width:100%'},
      el('thead',{},el('tr',{},el('th',{text:'Rank'}),el('th',{text:'Node'}),el('th',{text:M[k][0]}))),
      el('tbody',{},...ord.map(([x,i],q)=>el('tr',{},el('td',{text:String(q+1)}),el('th',{text:G7L[i]}),el('td',{text:k===2?x.toFixed(1):x.toFixed(3)}))))));
    const wins=M.map(([n,vv])=>G7L[vv.indexOf(Math.max(...vv))]);
    m.textContent=`${M[k][0]} puts ${G7L[top]} first. Across the five measures the winners are ${M.map((x,i)=>x[0].toLowerCase()+' '+wins[i]).join(', ')}.`}
  const bar=el('div',{class:'seg',role:'group','aria-label':'Measure'});tabs.forEach(b=>bar.append(b));
  body('d-cent').append(bar,el('div',{style:'max-width:500px'},pic),m,T);draw();
})();

/* Whose routes pass through here? */
(()=>{
  let cur=3;
  const pic=svg(480,210,'The example graph. Click a node to see the pairs whose shortest paths pass through it'),m=say(),T=el('div',{style:'max-height:260px;overflow:auto'});
  const B=G7L.map((_,s)=>ngBFS(G7,s));
  function through(k){
    const rows=[];let tot=0;
    for(let i=0;i<G7.n;i++)for(let j=i+1;j<G7.n;j++){if(i===k||j===k)continue;
      const dij=B[i].dist[j];if(dij<0)continue;
      const via=B[i].dist[k]+B[k].dist[j]===dij?B[i].sig[k]*B[k].sig[j]:0;
      if(via){const f=via/B[i].sig[j];tot+=f;rows.push([G7L[i]+'–'+G7L[j],via,B[i].sig[j],f])}}
    return{rows,tot}}
  function draw(){
    const {rows,tot}=through(cur);
    const on=new Set();rows.forEach(([p])=>{const [a,b]=p.split('–').map(x=>G7L.indexOf(x));on.add(a);on.add(b)});
    ndDraw(pic,G7P,G7E,{r:()=>12,lin:true,label:i=>G7L[i],fill:i=>i===cur?'var(--o)':on.has(i)?'var(--b)':'var(--rule)',click:i=>{cur=i;draw()},name:i=>'Show routes through '+G7L[i]});
    T.replaceChildren(rows.length?el('table',{class:'nums',style:'min-width:0;width:100%'},
      el('thead',{},el('tr',{},...['Pair','Paths through '+G7L[cur],'All shortest paths','Share'].map(t=>el('th',{text:t})))),
      el('tbody',{},...rows.map(([p,a,b,f])=>el('tr',{},el('td',{text:p}),el('td',{text:String(a)}),el('td',{text:String(b)}),el('td',{text:f===1?'1':f.toFixed(3)}))))):el('p',{text:'No pair needs this node.'}));
    m.textContent=rows.length?`${G7L[cur]} carries traffic for ${rows.length} of the ${(G7.n-1)*(G7.n-2)/2} pairs of other nodes. The shares add up to a betweenness of ${tot%1?tot.toFixed(2):tot}.`
      :`${G7L[cur]} lies on no shortest path between two other nodes, so its betweenness is 0. ${ngDeg(G7,cur)===1?'A dead end never does.':'Its neighbours are joined directly, so no route needs it.'}`}
  body('d-btw').append(el('div',{style:'max-width:500px'},pic),m,T);draw();
})();

/* A random surfer on a small directed web */
(()=>{
  const L=['A','B','C','D','E','F'],E=[[0,1],[0,2],[1,2],[2,0],[3,2],[4,2],[4,3],[5,4],[1,5]];
  const P=[[90,60],[230,40],[160,150],[300,190],[370,120],[370,40]];
  const g=ngBuild(E.map(e=>[L[e[0]],L[e[1]]]),{dir:true,nodes:L});
  let d=0.85,at=0,steps=0,cnt=new Array(6).fill(0),timer=null,seed=3;
  const rnd=()=>{seed^=seed<<13;seed>>>=0;seed^=seed>>17;seed^=seed<<5;seed>>>=0;return seed/4294967296};
  const pic=svg(440,230,'Six pages and their links, with a surfer moving between them'),m=say(),T=el('div',{style:'overflow-x:auto'});
  function step(n){for(let s=0;s<n;s++){const out=g.out[at];if(rnd()<d&&out.length)at=out[Math.floor(rnd()*out.length)][0];else at=Math.floor(rnd()*6);cnt[at]++;steps++}}
  function draw(){
    const pr=ngPage(g,d);
    ndDraw(pic,P,E,{dir:true,mid:'ahpr',r:i=>11+30*pr[i],lin:true,label:i=>L[i],fill:i=>i===at?'var(--o)':'var(--b)'});
    T.replaceChildren(el('table',{class:'nums',style:'min-width:0;width:100%'},
      el('thead',{},el('tr',{},el('th',{text:'Page'}),...L.map(x=>el('th',{text:x})))),
      el('tbody',{},el('tr',{},el('th',{text:'Share of visits'}),...cnt.map(c=>el('td',{text:steps?(c/steps).toFixed(3):'–'}))),
        el('tr',{},el('th',{text:'PageRank'}),...pr.map(x=>el('td',{text:x.toFixed(3)}))))));
    const top=pr.indexOf(Math.max(...pr));
    m.textContent=steps?`After ${steps.toLocaleString('en-GB')} steps the surfer's visits are close to PageRank. ${L[top]} is ahead: ${g.inn[top].length} of the six pages link to it.`
      :`At a damping of ${d.toFixed(2)}, ${L[top]} has the highest PageRank. Press Walk and let a surfer find that out by itself.`}
  const go=btn('Walk',()=>{if(timer){clearInterval(timer);timer=null;go.textContent='Walk';return}go.textContent='Stop';timer=setInterval(()=>{step(200);draw();if(steps>=40000){clearInterval(timer);timer=null;go.textContent='Walk'}},60)});
  body('d-pr').append(el('div',{style:'max-width:460px'},pic),
    slider('Damping',0.05,0.99,.01,d,v=>v.toFixed(2),v=>{d=v;cnt.fill(0);steps=0;draw()}),T,m,
    row(go,btn('Jump 10,000 steps',()=>{step(10000);draw()},'btn quiet'),btn('Reset the counts',()=>{cnt.fill(0);steps=0;draw()},'btn quiet')));
  draw();
})();
