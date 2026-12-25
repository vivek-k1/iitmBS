/* Glycolysis, four ways */
(()=>{
  let view=0,drop=false;
  const pic=svg(480,360,'Glycolysis drawn as a graph'),m=say();
  function draw(){
    tabs.forEach((b,i)=>b.setAttribute('aria-pressed',i===view?'true':'false'));
    const D=drop?CURRENCY:[];
    if(view===0){const g=mgSubstrate(GLY,D),N=g.nodes,idx={};N.forEach((x,i)=>idx[x]=i);
      const E=g.edges.map(([a,b])=>[idx[a],idx[b]]),P=ndLayout(N.length,E,{W:480,H:360,iter:500,len:drop?60:70});
      const path=mgPath(N,g.edges,'glucose','pyruvate'),on=new Set(path||[]);
      const onE=(a,b)=>path&&path.some((x,k)=>k&&path[k-1]===N[a]&&x===N[b]);
      ndDraw(pic,P,E,{dir:true,mid:'ahgl',r:i=>CURRENCY.indexOf(N[i])>=0?9:7,label:i=>N[i],lsize:10,
        fill:i=>on.has(N[i])?'var(--o)':CURRENCY.indexOf(N[i])>=0?'var(--r)':'var(--b)',estroke:(k,e)=>onE(e[0],e[1])?'var(--o)':'var(--rule)',ewidth:(k,e)=>onE(e[0],e[1])?2.4:1});
      m.textContent=`Substrate graph: ${N.length} metabolites, ${E.length} edges from reactant to product. Shortest route from glucose to pyruvate: ${path.join(' → ')}, ${path.length-1} step${path.length>2?'s':''}.${drop?'':' Red nodes are currency metabolites.'}`}
    else if(view===1){const g=mgReaction(GLY,D),N=g.nodes,idx={};N.forEach((x,i)=>idx[x]=i);const E=g.edges.map(([a,b])=>[idx[a],idx[b]]);
      ndDraw(pic,ndCircle(N.length,{W:480,H:360,pad:34}),E,{r:()=>15,lin:true,lsize:10,label:i=>N[i],fill:()=>'var(--b)'});
      m.textContent=`Reaction graph: ${N.length} reactions, joined when they share a metabolite: ${E.length} edges${drop?'. Without currency metabolites the chain of glycolysis is plain to see.':'. ATP and ADP join reactions at both ends of the pathway.'}`}
    else{const mets=[...new Set(GLY.flatMap(r=>r[1].concat(r[2])))].filter(x=>D.indexOf(x)<0);
      const nodes=mets.concat(GLY.map(r=>r[0])),idx={};nodes.forEach((x,i)=>idx[x]=i);const E=[];
      GLY.forEach(([r,a,b])=>{a.forEach(x=>{if(x in idx)E.push([idx[x],idx[r]])});b.forEach(y=>{if(y in idx)E.push([idx[r],idx[y]])})});
      const P=ndLayout(nodes.length,E,{W:480,H:360,iter:500,len:46});
      ndDraw(pic,P,E,{dir:true,mid:'ahbp',r:i=>i>=mets.length?6:7,label:i=>nodes[i],lsize:9.5,fill:i=>i>=mets.length?'var(--ink)':CURRENCY.indexOf(nodes[i])>=0?'var(--r)':'var(--b)'});
      m.textContent=`Bipartite graph: ${mets.length} metabolites and 10 reactions, the reactions in black. Every arrow runs from a metabolite into a reaction or out of one, so nothing is lost and no false shortcut appears.`}}
  const tabs=['Substrate graph','Reaction graph','Bipartite graph'].map((t,i)=>btn(t,()=>{view=i;draw()},''));
  const bar=el('div',{class:'seg',role:'group','aria-label':'Representation'});tabs.forEach(b=>bar.append(b));
  const dbtn=btn('Remove currency metabolites',function(){drop=!drop;this.textContent=drop?'Put them back':'Remove currency metabolites';draw()},'btn quiet');
  body('d-reps').append(bar,row(dbtn),el('div',{style:'max-width:500px'},pic),m);draw();
})();

/* Set the fluxes for the toy system */
(()=>{
  const M=['A','B','C','D','E'],Sm=[[-1,0,0],[-1,-1,-1],[2,-2,0],[0,1,-3],[0,0,1]];
  let v=[3,1,0.5];
  const T=el('div',{style:'overflow-x:auto'}),m=say();
  function draw(){
    const dx=Sm.map(r=>r.reduce((a,s,j)=>a+s*v[j],0));
    T.replaceChildren(el('table',{class:'nums',style:'min-width:0;width:100%'},
      el('thead',{},el('tr',{},el('th',{text:''}),...['R1','R2','R3'].map(t=>el('th',{text:t})),el('th',{text:'dx/dt'}))),
      el('tbody',{},...M.map((n,i)=>el('tr',{},el('th',{text:n}),...Sm[i].map(s=>el('td',{text:s>0?'+'+s:s<0?'−'+(-s):'0',style:s?'':'color:var(--mut)'})),
        el('td',{text:(dx[i]>0?'+':dx[i]<0?'−':'')+Math.abs(dx[i]).toFixed(2),style:'font-weight:600;color:'+(Math.abs(dx[i])<1e-9?'var(--mut)':dx[i]>0?'var(--o)':'var(--r)')}))))));
    const in_=['C','D'].filter((_,k)=>Math.abs(dx[2+k])<1e-9);
    m.textContent=`C changes at ${dx[2].toFixed(2)} and D at ${dx[3].toFixed(2)}. ${in_.length===2?'Both intermediates are balanced: R1 makes C exactly as fast as R2 uses it, and R2 makes D as fast as R3 uses it. A, B and E still change, because they are fed or drained from outside.':'For the intermediates C and D to stay level, v1 = v2 and v2 = 3 v3.'}`}
  body('d-S').append(T,...[0,1,2].map(j=>slider('Flux of R'+(j+1),0,6,.1,v[j],x=>x.toFixed(1),x=>{v[j]=x;draw()})),m,
    row(btn('Balance C and D',()=>{v=[3,3,1];$$('#d-S .sl').forEach((s,j)=>s.set(v[j]));draw()},'btn quiet')));draw();
})();

/* A small flux balance */
(()=>{
  /* uptake -> A; R2: A -> B; R3: A -> C; R4: B + C -> biomass; R5: B -> secreted */
  let up=10,cap=6;
  const pic=svg(440,200,'A small network with its optimal fluxes'),m=say(),T=el('div',{});
  function solve(){const v4=Math.min(up/2,cap);return{v1:2*v4,v2:v4,v3:v4,v4:v4,v5:0,bind:up/2<=cap?'uptake':'R2'}}
  function draw(){
    const s=solve(),P={U:[30,100],A:[130,100],B:[250,50],C:[250,150],X:[380,100],O:[380,30]};
    pic.replaceChildren();
    const arrow=(a,b,f,lab,hot)=>{const [x1,y1]=P[a],[x2,y2]=P[b],w=1+f*0.8;
      pic.append(S('line',{x1:x1+16,y1:y1,x2:x2-18,y2:y2,stroke:hot?'var(--r)':f>0?'var(--o)':'var(--rule)','stroke-width':Math.max(1,w)}));
      pic.append(S('text',{x:(x1+x2)/2,y:(y1+y2)/2-8,'text-anchor':'middle','font-size':10.5,fill:'var(--ink)'},lab+' '+f.toFixed(1)))};
    arrow('U','A',s.v1,'uptake',s.bind==='uptake');arrow('A','B',s.v2,'R2',s.bind==='R2');arrow('A','C',s.v3,'R3');arrow('B','X',s.v4,'R4');arrow('C','X',s.v4,'R4');arrow('B','O',s.v5,'R5');
    [['A','A'],['B','B'],['C','C'],['X','biomass'],['O','out']].forEach(([k,t])=>{pic.append(S('circle',{cx:P[k][0],cy:P[k][1],r:16,fill:k==='X'?'var(--o)':'var(--b)'}),S('text',{x:P[k][0],y:P[k][1]+30,'text-anchor':'middle','font-size':11,fill:'var(--mut)'},t))});
    T.replaceChildren(el('dl',{class:'nums'},el('dt',{text:'Biomass flux, the optimum'}),el('dd',{text:s.v4.toFixed(2)}),el('dt',{text:'Uptake used'}),el('dd',{text:s.v1.toFixed(1)+' of '+up.toFixed(1)}),el('dt',{text:'Limiting constraint'}),el('dd',{text:s.bind==='uptake'?'uptake of A':'capacity of R2'})));
    m.textContent=s.bind==='uptake'?`Each unit of biomass needs one B and one C, so two units of A. With ${up.toFixed(1)} units of A the best is ${s.v4.toFixed(1)}. Uptake is the limit, in red.`
      :`Now R2 is the bottleneck: it can carry only ${cap.toFixed(1)}, so biomass stops at ${s.v4.toFixed(1)} however much A is offered. Extra uptake would be wasted; the model says which enzyme to improve.`}
  body('d-fba').append(pic,slider('Uptake bound for A',0,20,.5,up,v=>v.toFixed(1),v=>{up=v;draw()}),slider('Capacity of R2',0,10,.5,cap,v=>v.toFixed(1),v=>{cap=v;draw()}),T,m);draw();
})();
