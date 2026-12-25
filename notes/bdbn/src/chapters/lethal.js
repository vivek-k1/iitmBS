/* Fail at random, or be attacked */
(()=>{
  const n=600;let net=0,seed=3;
  const pic=svg(440,230,'Share of nodes in the largest piece against the share of nodes removed'),m=say(),T=el('div',{});
  function build(){const b=nmBA(n,2,mkRnd(seed));const g=ngBuild(b.edges,{nodes:b.nodes});
    if(net===0)return g;const r=nmERm(n,g.m,mkRnd(seed+50));return ngBuild(r.edges,{nodes:r.nodes})}
  function curve(g,order){const alive=new Array(n).fill(true),adj=g.adj.map(a=>a.map(p=>p[0])),pts=[];
    const giant=()=>{const seen=new Array(n).fill(false);let best=0;for(let i=0;i<n;i++){if(!alive[i]||seen[i])continue;let q=[i],c=0;seen[i]=true;while(q.length){const v=q.pop();c++;adj[v].forEach(u=>{if(alive[u]&&!seen[u]){seen[u]=true;q.push(u)}})}if(c>best)best=c}return best/n};
    const step=Math.round(n/50);pts.push([0,giant()]);
    for(let k=0;k<order.length;k++){alive[order[k]]=false;if((k+1)%step===0)pts.push([(k+1)/n,giant()]);if(k+1>=n*0.5)break}
    return pts}
  function draw(){
    const g=build(),deg=ngDegs(g);
    const tgt=[...Array(n).keys()].sort((a,b)=>deg[b]-deg[a]);
    const rnd=mkRnd(seed+9),ran=[...Array(n).keys()];for(let i=n-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[ran[i],ran[j]]=[ran[j],ran[i]]}
    const A=curve(g,tgt),R=curve(g,ran);
    pic.replaceChildren();
    const X=f=>40+f*2*380,Y=s=>200-s*180;
    pic.append(S('line',{x1:36,x2:424,y1:200,y2:200,stroke:'var(--rule)'}),S('line',{x1:40,x2:40,y1:14,y2:200,stroke:'var(--rule)'}));
    const path=(P,col)=>pic.append(S('path',{d:P.map((p,i)=>(i?'L':'M')+X(p[0]).toFixed(1)+' '+Y(p[1]).toFixed(1)).join(''),fill:'none',stroke:col,'stroke-width':2.2}));
    path(R,'var(--b)');path(A,'var(--r)');
    [0,0.1,0.2,0.3,0.4,0.5].forEach(f=>pic.append(S('text',{x:X(f),y:216,'text-anchor':'middle','font-size':10,fill:'var(--mut)'},(100*f)+'%')));
    pic.append(S('text',{x:420,y:Y(R[R.length-1][1])-8,'text-anchor':'end','font-size':10.5,fill:'var(--b)'},'random failure'));
    pic.append(S('text',{x:X(A[Math.min(6,A.length-1)][0])+8,y:Y(A[Math.min(6,A.length-1)][1])+16,'font-size':10.5,fill:'var(--r)'},'hubs removed first'));
    pic.append(S('text',{x:230,y:230,'text-anchor':'middle','font-size':10,fill:'var(--mut)'},'share of nodes removed'));
    const at=(P,f)=>P.reduce((b,p)=>Math.abs(p[0]-f)<Math.abs(b[0]-f)?p:b,P[0])[1];
    T.replaceChildren(el('dl',{class:'nums'},
      el('dt',{text:'Largest piece after 10% removed: random'}),el('dd',{text:(100*at(R,.1)).toFixed(0)+'%'}),
      el('dt',{text:'Largest piece after 10% removed: hubs first'}),el('dd',{text:(100*at(A,.1)).toFixed(0)+'%'}),
      el('dt',{text:'After 20%: random, hubs first'}),el('dd',{text:(100*at(R,.2)).toFixed(0)+'%, '+(100*at(A,.2)).toFixed(0)+'%'})));
    m.textContent=net===0?'Scale-free: random failure barely dents it, while taking out the hubs first breaks it apart within the first fifth of the nodes.'
      :'Random, with the same number of edges: there are no hubs to aim at, so the two curves stay close together.'}
  const tabs=[btn('Scale-free network',()=>{net=0;set()},''),btn('Random network',()=>{net=1;set()},'')];
  function set(){tabs.forEach((b,i)=>b.setAttribute('aria-pressed',i===net?'true':'false'));draw()}
  const bar=el('div',{class:'seg',role:'group','aria-label':'Network'});tabs.forEach(b=>bar.append(b));
  body('d-attack').append(bar,pic,T,m,row(btn('Another network',()=>{seed++;draw()},'btn quiet')));set();
})();

/* Essential by chance: He and Zhang */
(()=>{
  let q=0.03,seed=5;const n=3000;
  const pic=svg(440,210,'Share of essential proteins in each degree class'),m=say(),T=el('div',{});
  function draw(){
    const b=nmBA(n,2,mkRnd(seed)),g=ngBuild(b.edges,{nodes:b.nodes}),rnd=mkRnd(seed+3),ess=new Array(n).fill(false);
    ngEdges(g).forEach(e=>{if(rnd()<q){ess[e[0]]=true;ess[e[1]]=true}});
    const deg=ngDegs(g),bins=[[2,2],[3,3],[4,5],[6,9],[10,15],[16,1e9]];
    const rows=bins.map(([a,c])=>{const ids=deg.map((d,i)=>[d,i]).filter(([d])=>d>=a&&d<=c);const e=ids.filter(([,i])=>ess[i]).length;
      const md=ids.length?ids.reduce((s,[d])=>s+d,0)/ids.length:a;return[a,c,ids.length,ids.length?e/ids.length:0,1-Math.pow(1-q,md)]});
    pic.replaceChildren();
    const bw=60,X=i=>50+i*(bw+10),Y=v=>176-v*156;
    pic.append(S('line',{x1:44,x2:440,y1:176,y2:176,stroke:'var(--rule)'}));
    rows.forEach(([a,c,cnt,f,th],i)=>{pic.append(S('rect',{x:X(i),y:Y(f),width:bw,height:176-Y(f),fill:'var(--o)'}));
      pic.append(S('line',{x1:X(i)-3,x2:X(i)+bw+3,y1:Y(th),y2:Y(th),stroke:'var(--ink)','stroke-width':2}));
      pic.append(S('text',{x:X(i)+bw/2,y:Y(f)-5,'text-anchor':'middle','font-size':10.5,fill:'var(--ink)'},(100*f).toFixed(0)+'%'));
      pic.append(S('text',{x:X(i)+bw/2,y:192,'text-anchor':'middle','font-size':10,fill:'var(--mut)'},c>1e8?a+'+':a===c?String(a):a+'–'+c))});
    pic.append(S('text',{x:240,y:207,'text-anchor':'middle','font-size':10,fill:'var(--mut)'},'number of partners'));
    const tot=ess.filter(Boolean).length;
    T.replaceChildren(el('dl',{class:'nums'},
      el('dt',{text:'Interactions that are essential'}),el('dd',{text:(100*q).toFixed(1)+'%'}),
      el('dt',{text:'Proteins that end up essential'}),el('dd',{text:(100*tot/n).toFixed(1)+'%'}),
      el('dt',{text:'Essential, fewest partners'}),el('dd',{text:(100*rows[0][3]).toFixed(0)+'%'}),
      el('dt',{text:'Essential, most partners'}),el('dd',{text:(100*rows[5][3]).toFixed(0)+'%'})));
    m.textContent=`Essential interactions were placed at random, with no regard for where they sit. Proteins with two partners come out ${(100*rows[0][3]).toFixed(0)} per cent essential and those with sixteen or more ${(100*rows[5][3]).toFixed(0)} per cent, close to the black lines from the formula. Centrality–lethality, from chance alone.`}
  body('d-hz').append(pic,slider('Share of interactions that are essential',0.005,0.15,.005,q,v=>(100*v).toFixed(1)+'%',v=>{q=v;draw()}),T,m,row(btn('Another network',()=>{seed++;draw()},'btn quiet')));draw();
})();

/* Ninety-eight per cent accurate, and useless */
(()=>{
  let pos=0.02,th=0.5,sep=1.5;const n=4000;
  const pic=svg(440,170,'Scores of essential and non-essential genes, and the threshold'),m=say(),T=el('div',{});
  function draw(){
    const rnd=stRnd(17),G=[];
    for(let i=0;i<n;i++){const e=rnd()<pos,z=stNorm(rnd)+(e?sep:0);G.push([1/(1+Math.exp(-(z-sep/2)*1.4)),e])}
    let tp=0,fp=0,fn=0,tn=0;G.forEach(([s,e])=>{const c=s>=th;if(c&&e)tp++;else if(c)fp++;else if(e)fn++;else tn++});
    const acc=(tp+tn)/n,prec=tp+fp?tp/(tp+fp):0,rec=tp+fn?tp/(tp+fn):0,none=1-G.filter(g=>g[1]).length/n;
    pic.replaceChildren();
    const B=40,hn=new Array(B).fill(0),he=new Array(B).fill(0);G.forEach(([s,e])=>{const b=Math.min(B-1,Math.floor(s*B));(e?he:hn)[b]++});
    const mn=Math.max(...hn),me=Math.max(1,...he),X=b=>20+b*(400/B);
    hn.forEach((c,b)=>pic.append(S('rect',{x:X(b),y:80-60*c/mn,width:400/B-1,height:60*c/mn,fill:'var(--b)','fill-opacity':.7})));
    he.forEach((c,b)=>pic.append(S('rect',{x:X(b),y:90,width:400/B-1,height:60*c/me,fill:'var(--o)'})));
    pic.append(S('line',{x1:20+th*400,x2:20+th*400,y1:10,y2:156,stroke:'var(--ink)','stroke-width':2}));
    pic.append(S('text',{x:24,y:18,'font-size':10.5,fill:'var(--b)'},'non-essential genes ('+(n-tp-fn)+')'));
    pic.append(S('text',{x:24,y:166,'font-size':10.5,fill:'var(--o)'},'essential genes ('+(tp+fn)+'), drawn larger'));
    T.replaceChildren(el('dl',{class:'nums'},
      el('dt',{text:'Accuracy'}),el('dd',{text:(100*acc).toFixed(1)+'%'}),
      el('dt',{text:'Accuracy of calling everything non-essential'}),el('dd',{text:(100*none).toFixed(1)+'%'}),
      el('dt',{text:'Precision: called essential and really are'}),el('dd',{text:(100*prec).toFixed(1)+'%'}),
      el('dt',{text:'Recall: essential genes found'}),el('dd',{text:(100*rec).toFixed(1)+'% ('+tp+' of '+(tp+fn)+')'})));
    m.textContent=`With ${(100*pos).toFixed(0)} per cent of genes essential, saying "non-essential" for everything is ${(100*none).toFixed(1)} per cent accurate. This classifier is ${(100*acc).toFixed(1)} per cent accurate, finds ${(100*rec).toFixed(0)} per cent of the essential genes, and ${(100*prec).toFixed(0)} per cent of its calls are right.`}
  body('d-imb').append(pic,slider('Share of genes that are essential',0.01,0.3,.01,pos,v=>(100*v).toFixed(0)+'%',v=>{pos=v;draw()}),
    slider('Threshold',0.05,0.95,.01,th,v=>v.toFixed(2),v=>{th=v;draw()}),
    slider('How well the scores separate the classes',0,4,.1,sep,v=>v.toFixed(1),v=>{sep=v;draw()}),T,m);draw();
})();

/* Subtract one network from another */
(()=>{
  const L=['G1','G2','G3','G4','G5','G6','G7','G8'],P=ndCircle(8,{W:380,H:300,pad:30});
  /* signed genetic interaction scores in two conditions: positive buffering, negative aggravating */
  const C1={'0-1':-0.8,'1-2':-0.6,'0-2':-0.7,'3-4':0.5,'4-5':-0.4,'2-6':-0.5,'6-7':0.3},
        C2={'0-1':-0.8,'1-2':-0.6,'0-2':-0.7,'3-4':-0.6,'4-5':-0.4,'2-6':0.4,'5-7':-0.9,'3-7':-0.7};
  let view=2;
  const keys=[...new Set([...Object.keys(C1),...Object.keys(C2)])];
  const D=k=>+(((C2[k]||0)-(C1[k]||0))).toFixed(2);
  const read=k=>!(k in C1)?'appears':!(k in C2)?'disappears':Math.abs(D(k))<0.05?'housekeeping':D(k)>0?'more buffering':'more aggravating';
  const pic=svg(380,300,'Genetic interactions among eight genes'),m=say(),T=el('div',{style:'overflow-x:auto'});
  const tabs=['Condition 1','Condition 2','Condition 2 minus condition 1'].map((t,i)=>btn(t,()=>{view=i;draw()},''));
  function draw(){
    tabs.forEach((b,i)=>b.setAttribute('aria-pressed',i===view?'true':'false'));
    const f=[k=>C1[k]||0,k=>C2[k]||0,D][view];
    const E=keys.filter(k=>Math.abs(f(k))>0.01).map(k=>{const [a,b]=k.split('-').map(Number);return[a,b,f(k)]});
    ndDraw(pic,P,E.map(e=>[e[0],e[1]]),{r:()=>17,lin:true,label:i=>L[i],fill:()=>'var(--b)',
      estroke:q=>E[q][2]>0?'var(--o)':view===2?'var(--r)':'var(--b)',ewidth:q=>1.2+4*Math.abs(E[q][2])});
    T.replaceChildren(el('table',{class:'nums',style:'min-width:0;width:100%'},
      el('thead',{},el('tr',{},...['Pair','Condition 1','Condition 2','Difference','Reading'].map(t=>el('th',{text:t})))),
      el('tbody',{},...keys.map(k=>{const [a,b]=k.split('-').map(Number);
        return el('tr',{},el('td',{text:L[a]+'–'+L[b]}),el('td',{text:(C1[k]||0).toFixed(1)}),el('td',{text:(C2[k]||0).toFixed(1)}),el('td',{text:D(k).toFixed(1)}),
          el('td',{text:read(k),style:read(k)==='housekeeping'?'color:var(--mut)':'font-weight:600'}))}))));
    m.textContent=view===2?`Four interactions are equal in both conditions and vanish here: the housekeeping core. What remains is the response. G4–G5 turns from buffering to aggravating, G3–G7 the other way, G7–G8 disappears, and G6–G8 and G4–G8 appear. Orange: the score rose; red: it fell.`
      :`Orange edges buffer, where two deletions together hurt less than expected. Blue edges aggravate, where they hurt more. Thicker means stronger.`}
  const bar=el('div',{class:'seg',role:'group','aria-label':'Which map'});tabs.forEach(b=>bar.append(b));
  body('d-diff').append(bar,el('div',{style:'max-width:400px'},pic),m,T);draw();
})();
