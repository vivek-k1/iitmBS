/* Fold the diseasome: a made-up set of disorders and genes */
(()=>{
  const D=['Breast cancer','Ovarian cancer','Colon cancer','Obesity','Type 2 diabetes','Retinal disease'];
  const G=['G1','G2','G3','G4','G5','G6','G7','G8','G9'];
  const L=[[0,0],[0,1],[1,0],[1,1],[2,2],[2,1],[3,3],[3,4],[4,4],[4,5],[4,6],[5,7],[5,8],[2,6]];   // [disorder, gene]
  let view=0,pick=null;
  const pic=svg(460,300,'The diseasome and its projections'),m=say();
  const PD=D.map((_,i)=>[90,30+i*48]),PG=G.map((_,i)=>[370,22+i*32]);
  function proj(kind){const E={};
    if(kind==='d'){for(let a=0;a<D.length;a++)for(let b=a+1;b<D.length;b++){const s=G.filter((_,g)=>L.some(l=>l[0]===a&&l[1]===g)&&L.some(l=>l[0]===b&&l[1]===g));if(s.length)E[a+'-'+b]=s}}
    else{for(let a=0;a<G.length;a++)for(let b=a+1;b<G.length;b++){const s=D.filter((_,d)=>L.some(l=>l[0]===d&&l[1]===a)&&L.some(l=>l[0]===d&&l[1]===b));if(s.length)E[a+'-'+b]=s}}
    return E}
  function draw(){
    tabs.forEach((b,i)=>b.setAttribute('aria-pressed',i===view?'true':'false'));
    pic.replaceChildren();
    if(view===0){
      L.forEach(([d,g])=>{const hot=pick&&((pick[0]==='d'&&pick[1]===d)||(pick[0]==='g'&&pick[1]===g));
        pic.append(S('line',{x1:PD[d][0]+60,y1:PD[d][1],x2:PG[g][0]-12,y2:PG[g][1],stroke:hot?'var(--o)':'var(--rule)','stroke-width':hot?2.4:1.4}))});
      D.forEach((n,i)=>{const g=S('g',{class:'knob',tabindex:'0',role:'button','aria-label':'Select '+n});
        g.append(S('rect',{x:PD[i][0]-80,y:PD[i][1]-13,width:140,height:26,rx:13,fill:pick&&pick[0]==='d'&&pick[1]===i?'var(--o)':'var(--b)'}));
        g.append(S('text',{x:PD[i][0]-10,y:PD[i][1]+4,'text-anchor':'middle','font-size':11.5,fill:'var(--bg)'},n));
        const f=()=>{pick=['d',i];draw()};g.addEventListener('click',f);g.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();f()}});pic.append(g)});
      G.forEach((n,i)=>{const g=S('g',{class:'knob',tabindex:'0',role:'button','aria-label':'Select gene '+n});
        g.append(S('rect',{x:PG[i][0]-12,y:PG[i][1]-11,width:40,height:22,fill:pick&&pick[0]==='g'&&pick[1]===i?'var(--o)':'var(--pane)',stroke:'var(--ink)','stroke-width':1.3}));
        g.append(S('text',{x:PG[i][0]+8,y:PG[i][1]+4,'text-anchor':'middle','font-size':11.5,fill:'var(--ink)'},n));
        const f=()=>{pick=['g',i];draw()};g.addEventListener('click',f);g.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();f()}});pic.append(g)});
      if(!pick)m.textContent='Disorders on the left, genes on the right. Edges run only between the two kinds. Click a disorder or a gene.';
      else if(pick[0]==='d'){const gs=L.filter(l=>l[0]===pick[1]).map(l=>G[l[1]]);m.textContent=`${D[pick[1]]} is caused by mutations in ${gs.join(' and ')}.`}
      else{const ds=L.filter(l=>l[1]===pick[1]).map(l=>D[l[0]]);m.textContent=`${G[pick[1]]} is linked to ${ds.length} disorder${ds.length>1?'s':''}: ${ds.join(', ')}.${ds.length>2?' A hub of the gene network.':''}`}
      return}
    const kind=view===1?'d':'g',E=proj(kind),names=kind==='d'?D:G,n=names.length,P=ndCircle(n,{W:460,H:300,pad:46});
    const ed=Object.keys(E).map(k=>k.split('-').map(Number));
    ndDraw(pic,P,ed,{r:()=>kind==='d'?8:13,lin:kind!=='d',label:i=>names[i],fill:i=>ed.some(e=>e[0]===i||e[1]===i)?'var(--b)':'var(--rule)',
      ewidth:(q)=>1.4+1.8*(E[Object.keys(E)[q]].length-1),estroke:()=>'var(--mut)'});
    const iso=names.filter((_,i)=>!ed.some(e=>e[0]===i||e[1]===i));
    m.textContent=kind==='d'?`Disorders joined when they share a gene: ${Object.keys(E).map(k=>{const [a,b]=k.split('-').map(Number);return D[a]+' and '+D[b]+' through '+E[k].join(', ')}).join('; ')}. ${iso.length?iso.join(', ')+' shares no gene and stands alone.':''}`
      :`Genes joined when they cause the same disorder. ${iso.length?iso.join(', ')+' stand'+(iso.length>1?'':'s')+' alone.':''} Thicker edges share more than one disorder.`}
  const tabs=['Bipartite','Disease network','Gene network'].map((t,i)=>btn(t,()=>{view=i;pick=null;draw()},''));
  const bar=el('div',{class:'seg',role:'group','aria-label':'View'});tabs.forEach(b=>bar.append(b));
  body('d-bip').append(bar,el('div',{style:'max-width:480px'},pic),m);draw();
})();

/* a made-up network with four planted modules and some noise */
const PLANT=(()=>{const rnd=mkRnd(13),n=48,E=[],grp=[];for(let i=0;i<n;i++)grp.push(Math.floor(i/12));
  for(let i=0;i<n;i++)for(let j=i+1;j<n;j++){const p=grp[i]===grp[j]?0.38:0.025;if(rnd()<p)E.push([i,j])}
  return{n:n,E:E,grp:grp}})();

/* Prune a module to its core */
(()=>{
  const n=40,rnd=mkRnd(29),E=[],inMod=i=>i<20;
  for(let i=0;i<n;i++)for(let j=i+1;j<n;j++){let p;if(inMod(i)&&inMod(j))p=(i<12&&j<12)?0.5:0.18;else if(inMod(i)||inMod(j))p=(i>=12&&i<20)||(j>=12&&j<20)?0.12:0.02;else p=0.15;if(rnd()<p)E.push([i,j])}
  const g=ngBuild(E.map(e=>[''+e[0],''+e[1]]),{nodes:Array.from({length:n},(_,i)=>''+i)}),deg=ngDegs(g),vol=deg.reduce((a,b)=>a+b,0);
  const P=ndLayout(n,E,{W:420,H:300});
  let keep=20;
  const pic=svg(420,300,'A module, with the nodes kept in orange'),m=say(),T=el('div',{});
  function score(S){const set=new Set(S);return S.map(v=>{let inn=0,out=0;ngNb(g,v).forEach(u=>set.has(u)?inn++:out++);return[v,out/Math.max(inn,0.5),inn,out]})}
  function prune(k){let S=[...Array(20).keys()];while(S.length>k){const sc=score(S).sort((a,b)=>b[1]-a[1]);S=S.filter(v=>v!==sc[0][0])}return S}
  function dens(S){const set=new Set(S);let e=0;S.forEach(v=>ngNb(g,v).forEach(u=>{if(set.has(u))e++}));return S.length>1?e/(S.length*(S.length-1)):0}
  function cond(S){const set=new Set(S);let cut=0,vs=0;S.forEach(v=>{vs+=deg[v];ngNb(g,v).forEach(u=>{if(!set.has(u))cut++})});return cut/Math.min(vs,vol-vs)}
  function draw(){
    const S=prune(keep),set=new Set(S),c=cond(S),c0=cond([...Array(20).keys()]),d=dens(S),d0=dens([...Array(20).keys()]);
    ndDraw(pic,P,E,{r:i=>set.has(i)?7:5,fill:i=>set.has(i)?'var(--o)':i<20?'var(--b)':'var(--rule)',
      estroke:(k,e)=>set.has(e[0])&&set.has(e[1])?'var(--o)':'var(--rule)',ewidth:(k,e)=>set.has(e[0])&&set.has(e[1])?1.6:0.8});
    const truth=S.filter(v=>v<12).length;
    T.replaceChildren(el('dl',{class:'nums'},
      el('dt',{text:'Nodes kept'}),el('dd',{text:keep+' of 20'}),
      el('dt',{text:'Density of the kept set'}),el('dd',{text:d.toFixed(3)}),
      el('dt',{text:'Density of the whole module'}),el('dd',{text:d0.toFixed(3)}),
      el('dt',{text:'Conductance, kept set and whole module'}),el('dd',{text:c.toFixed(2)+', '+c0.toFixed(2)}),
      el('dt',{text:'Kept nodes from the dense core'}),el('dd',{text:truth+' of '+Math.min(keep,12)})));
    m.textContent=keep===20?'The whole module in blue and orange: 20 nodes, of which the first 12 form a dense core and the rest hang loosely onto it.'
      :`Removing the node with the highest CoreScore each time leaves ${keep} nodes. Their density rises from ${d0.toFixed(2)} to ${d.toFixed(2)}, and ${truth} of them belong to the dense core. Conductance ${c>c0?'rises':'falls'}, from ${c0.toFixed(2)} to ${c.toFixed(2)}: a smaller set has more boundary for its size, so pruning trades isolation for compactness.`}
  body('d-core').append(el('div',{style:'max-width:440px'},pic),slider('Nodes to keep',4,20,1,keep,String,v=>{keep=v;draw()}),T,m);draw();
})();

/* Which communities survive a shake? */
(()=>{
  const {n,E,grp}=PLANT,P=ndLayout(n,E,{W:420,H:300});
  let drop=0.01,runs=30,res=null;
  const pic=svg(420,300,'Nodes coloured by how often they stay in the same community'),m=say(),T=el('div',{});
  function run(){
    const rnd=mkRnd(5),nodes=Array.from({length:n},(_,i)=>''+i);
    const base=cmLouvain(ngBuild(E.map(e=>[''+e[0],''+e[1]]),{nodes:nodes}),mkRnd(1));
    const same=new Array(n).fill(0);
    for(let r=0;r<runs;r++){
      const Ek=E.filter(()=>rnd()>=drop),g=ngBuild(Ek.map(e=>[''+e[0],''+e[1]]),{nodes:nodes}),p=cmLouvain(g,mkRnd(100+r));
      for(let v=0;v<n;v++){const A=new Set(),B=new Set();for(let u=0;u<n;u++){if(base[u]===base[v])A.add(u);if(p[u]===p[v])B.add(u)}
        let inter=0;A.forEach(u=>{if(B.has(u))inter++});if(inter/(A.size+B.size-inter)>0.5)same[v]++}}
    res={stab:same.map(s=>s/runs),base:base};draw()}
  function draw(){
    const st=res?res.stab:null;
    ndDraw(pic,P,E,{r:()=>6,fill:i=>!st?'var(--b)':st[i]>=0.9?'var(--o)':st[i]>=0.5?'var(--b)':'var(--r)',estroke:()=>'var(--rule)',ewidth:()=>0.8});
    if(!st){m.textContent=`48 nodes in four planted groups, plus some edges between groups. Press Shake ${runs} times.`;T.replaceChildren();return}
    const core=st.filter(s=>s>=0.9).length,weak=st.filter(s=>s<0.5).length;
    T.replaceChildren(el('dl',{class:'nums'},
      el('dt',{text:'Stable in at least 90% of runs'}),el('dd',{text:String(core)}),
      el('dt',{text:'Stable in under half'}),el('dd',{text:String(weak)}),
      el('dt',{text:'Communities found in the unshaken network'}),el('dd',{text:String(new Set(res.base).size)})));
    m.textContent=`Dropping ${(100*drop).toFixed(0)} per cent of the edges and repeating ${runs} times: ${core} nodes stay with the same community almost every time, in orange, and ${weak===0?'none wanders':weak===1?'one wanders':weak+' wander'}, in red. The persistent ones are the core; raise the share dropped to see the boundary nodes go first.`}
  body('d-persist').append(el('div',{style:'max-width:440px'},pic),
    slider('Share of edges dropped',0.01,0.3,.01,drop,v=>(100*v).toFixed(0)+'%',v=>{drop=v}),
    slider('Runs',10,100,10,runs,String,v=>{runs=v}),row(btn('Shake',run)),T,m);draw();
})();
