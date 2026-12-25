const COL=['var(--b)','var(--o)','var(--s2)','var(--s5)'];

/* Split it yourself */
(()=>{
  const L='ABCDEFGHIJ'.split(''),E=[[0,1],[0,2],[0,3],[1,2],[1,3],[2,3],[4,5],[4,6],[5,6],[7,8],[7,9],[8,9],[3,4],[6,7],[0,9]];
  const g=ngBuild(E.map(e=>[L[e[0]],L[e[1]]]),{nodes:L}),P=ndLayout(10,E,{W:380,H:260});
  const BEST=[0,0,0,0,1,1,1,2,2,2];let part=new Array(10).fill(0);
  const pic=svg(380,260,'Ten nodes. Click a node to move it to the next group'),m=say(),T=el('div',{style:'overflow-x:auto'});
  function draw(note){
    const q=cmQ(g,part);
    ndDraw(pic,P,E,{r:()=>15,lin:true,label:i=>L[i],fill:i=>COL[part[i]],
      estroke:(k,e)=>part[e[0]]===part[e[1]]?'var(--ink)':'var(--rule)',ewidth:(k,e)=>part[e[0]]===part[e[1]]?2.2:1.4,dash:(k,e)=>part[e[0]]!==part[e[1]],
      click:i=>{part[i]=(part[i]+1)%4;draw()},name:i=>'Move '+L[i]+' to the next group'});
    const groups=[...new Set(part)].sort(),m2=g.m;
    T.replaceChildren(el('table',{class:'nums',style:'min-width:0;width:100%'},
      el('thead',{},el('tr',{},...['Group','Members','Edges inside','Degree sum','Share inside','Expected'].map(t=>el('th',{text:t})))),
      el('tbody',{},...groups.map(c=>{const mem=part.map((p,i)=>p===c?i:-1).filter(i=>i>=0),Lc=E.filter(e=>part[e[0]]===c&&part[e[1]]===c).length,dc=mem.reduce((s,i)=>s+ngDeg(g,i),0);
        return el('tr',{},el('td',{},el('span',{style:`display:inline-block;width:12px;height:12px;border-radius:50%;background:${COL[c]}`})),el('td',{text:mem.map(i=>L[i]).join(' ')}),el('td',{text:String(Lc)}),el('td',{text:String(dc)}),el('td',{text:(Lc/m2).toFixed(3)}),el('td',{text:Math.pow(dc/(2*m2),2).toFixed(3)}))}))));
    m.textContent=note||`Modularity Q = ${q.toFixed(4)}. ${Math.abs(q-0.44)<1e-9?'That is the best any split of this network can do.':q<=0?'Not better than chance.':'Each group adds its share of edges inside, minus the share chance would put there.'}`}
  body('d-q').append(el('div',{style:'max-width:400px'},pic),m,T,
    row(btn('All in one group',()=>{part.fill(0);draw('Everything in one group: all edges are inside and chance expects exactly that, so Q = 0.')},'btn quiet'),
        btn('Show the best split',()=>{part=BEST.slice();draw()},'btn quiet')));draw();
})();

/* Merge the closest pair */
(()=>{
  const L=['A','B','C','D','E'],D=[[0,2,6,10,9],[2,0,5,9,8],[6,5,0,4,5],[10,9,4,0,3],[9,8,5,3,0]];
  let link='complete',step=0;
  const pic=svg(360,220,'Dendrogram of five points'),m=say(),T=el('div',{style:'overflow-x:auto'});
  function run(){
    let cl=L.map((_,i)=>({m:[i],h:0,x:null,id:i})),merges=[];
    const dist=(a,b)=>{const v=[];a.m.forEach(i=>b.m.forEach(j=>v.push(D[i][j])));return link==='single'?Math.min(...v):link==='complete'?Math.max(...v):v.reduce((s,x)=>s+x,0)/v.length};
    const snaps=[cl.slice()];
    while(cl.length>1){let best=[0,1,1e9];for(let i=0;i<cl.length;i++)for(let j=i+1;j<cl.length;j++){const d=dist(cl[i],cl[j]);if(d<best[2]-1e-12)best=[i,j,d]}
      const [i,j,d]=best,nw={m:cl[i].m.concat(cl[j].m),h:d,kids:[cl[i],cl[j]]};merges.push([cl[i],cl[j],d,nw]);
      cl=cl.filter((_,k)=>k!==i&&k!==j).concat([nw]);snaps.push(cl.slice())}
    return{merges,snaps,dist}}
  function draw(){
    const {merges,snaps,dist}=run(),cur=snaps[step];
    pic.replaceChildren();
    const order=[0,1,2,3,4],X=i=>50+order.indexOf(i)*65,top=Math.max(...merges.map(x=>x[2])),Y=h=>190-h/top*160;
    const xs=c=>c.m.length===1?X(c.m[0]):(xs(c.kids[0])+xs(c.kids[1]))/2;
    L.forEach((t,i)=>pic.append(S('text',{x:X(i),y:208,'text-anchor':'middle','font-size':13,fill:'var(--ink)','font-weight':'600'},t)));
    for(let h=0;h<=top;h+=2)pic.append(S('text',{x:22,y:Y(h)+4,'text-anchor':'end','font-size':10,fill:'var(--mut)'},String(h)));
    merges.slice(0,step).forEach(([a,b,d])=>{const xa=xs(a),xb=xs(b),ya=Y(a.h||0),yb=Y(b.h||0),yd=Y(d);
      pic.append(S('path',{d:`M${xa} ${ya}V${yd}H${xb}V${yb}`,fill:'none',stroke:'var(--o)','stroke-width':2.2}))});
    const names=c=>c.m.map(i=>L[i]).join('');
    if(cur.length<2){T.replaceChildren()}else T.replaceChildren(el('table',{class:'nums',style:'min-width:0'},
      el('thead',{},el('tr',{},el('th',{text:''}),...cur.map(c=>el('th',{text:names(c)})))),
      el('tbody',{},...cur.map(a=>el('tr',{},el('th',{text:names(a)}),...cur.map(b=>el('td',{text:a===b?'0':(+dist(a,b).toFixed(2)).toString()})))))));
    m.textContent=step===0?`Five points, each its own cluster. With ${link} linkage the closest pair is merged first.`
      :step<merges.length?`Step ${step}: ${names(merges[step-1][0])} and ${names(merges[step-1][1])} merged at height ${(+merges[step-1][2].toFixed(2))}. The table now shows ${link} linkage distances between the clusters that are left.`
      :`All merged. With ${link} linkage the last merge happens at ${(+merges[merges.length-1][2].toFixed(2))}. ${link==='single'?'Single linkage uses the closest pair, so the heights stay low.':link==='complete'?'Complete linkage uses the farthest pair, so the heights are high.':'Average linkage falls between the two.'}`}
  const tabs=['single','average','complete'].map(t=>btn(t[0].toUpperCase()+t.slice(1)+' linkage',()=>{link=t;tabs.forEach(b=>b.setAttribute('aria-pressed',b.textContent.startsWith(t[0].toUpperCase())?'true':'false'));draw()},''));
  const bar=el('div',{class:'seg',role:'group','aria-label':'Linkage'});tabs.forEach(b=>bar.append(b));tabs[2].setAttribute('aria-pressed','true');tabs[0].setAttribute('aria-pressed','false');tabs[1].setAttribute('aria-pressed','false');
  body('d-agg').append(bar,el('div',{style:'max-width:380px'},pic),T,m,
    row(btn('Merge the next pair',()=>{if(step<4)step++;draw()}),btn('Start again',()=>{step=0;draw()},'btn quiet')));draw();
})();

/* Splitting the club */
(()=>{
  const n=34,nodes=Array.from({length:n},(_,i)=>''+i),base=ngBuild(KARATE.map(e=>[''+e[0],''+e[1]]),{nodes:nodes});
  const P=ndLayout(n,KARATE,{W:420,H:320,iter:500});
  let edges,removed,hist;
  function reset(){edges=KARATE.map(e=>e.slice());removed=[];hist=[[0,0,1]];draw()}
  function part(){const g=ngBuild(edges.map(e=>[''+e[0],''+e[1]]),{nodes:nodes}),cs=ngComps(g),p=new Array(n);cs.forEach((c,ci)=>c.forEach(v=>p[+g.lab[v]]=ci));return p}
  function cut(){
    const g=ngBuild(edges.map(e=>[''+e[0],''+e[1]]),{nodes:nodes}),eb=cmEdgeBetw(g);let best=null,bv=-1;
    Object.keys(eb).forEach(k=>{const v=eb[k],pr=k.split('-').map(x=>+g.lab[+x]).sort((a,b)=>a-b);
      if(v>bv+1e-9||(Math.abs(v-bv)<=1e-9&&(pr[0]<best[0]||(pr[0]===best[0]&&pr[1]<best[1])))){if(v>bv+1e-9)bv=v;best=pr}});
    if(!best)return;
    edges=edges.filter(e=>!((e[0]===best[0]&&e[1]===best[1])||(e[0]===best[1]&&e[1]===best[0])));removed.push(best);
    const p=part();hist.push([removed.length,cmQ(base,p),new Set(p).size])}
  function draw(){
    const p=part(),k=new Set(p).size,q=cmQ(base,p);
    const sizes={};p.forEach(c=>sizes[c]=(sizes[c]||0)+1);const order=Object.keys(sizes).sort((a,b)=>sizes[b]-sizes[a]).map(Number);
    const col=c=>{const r=order.indexOf(c);return r<4?COL[r]:'var(--mut)'};
    ndDraw(pic,P,edges,{r:i=>i===0||i===33?10:7,fill:i=>col(p[i]),label:i=>i===0?'instructor':i===33?'officer':null,lsize:10.5});
    P.forEach((pp,i)=>pic.append(S('circle',{cx:pp[0],cy:pp[1],r:(i===0||i===33?10:7)+3,fill:'none',stroke:KARATE_CLUB[i]?'var(--ink)':'none','stroke-width':1.3,'stroke-dasharray':'2 2'})));
    qp.replaceChildren();
    const X=s=>36+s*(260/78),Y=v=>110-v/0.45*96;
    qp.append(S('line',{x1:32,x2:300,y1:110,y2:110,stroke:'var(--rule)'}),S('line',{x1:36,x2:36,y1:10,y2:110,stroke:'var(--rule)'}));
    qp.append(S('path',{d:hist.map((h,i)=>(i?'L':'M')+X(h[0]).toFixed(1)+' '+Y(Math.max(0,h[1])).toFixed(1)).join(''),fill:'none',stroke:'var(--o)','stroke-width':2}));
    [0,0.2,0.4].forEach(v=>qp.append(S('text',{x:30,y:Y(v)+4,'text-anchor':'end','font-size':9.5,fill:'var(--mut)'},v.toFixed(1))));
    qp.append(S('text',{x:168,y:126,'text-anchor':'middle','font-size':10,fill:'var(--mut)'},'edges removed'));
    let agree=null;if(k>=2){const a=order[0];let s=0;for(let i=0;i<n;i++)s+=((p[i]===p[0])===(KARATE_CLUB[i]===KARATE_CLUB[0]))?1:0;agree=s}
    const bestQ=hist.reduce((b,h)=>h[1]>b[1]?h:b,hist[0]);
    T.replaceChildren(el('dl',{class:'nums'},
      el('dt',{text:'Edges removed'}),el('dd',{text:String(removed.length)}),
      el('dt',{text:'Pieces'}),el('dd',{text:String(k)}),
      el('dt',{text:'Modularity of these pieces'}),el('dd',{text:q.toFixed(3)}),
      el('dt',{text:'Best so far'}),el('dd',{text:bestQ[1].toFixed(3)+' at '+bestQ[2]+' pieces'})));
    const last=removed.length?removed[removed.length-1]:null;
    m.textContent=removed.length===0?'The whole club, one piece. Dashed rings mark the members who followed the officer after the split.'
      :k===2&&hist[hist.length-2][2]===1?`After ${removed.length} removals the club splits in two. The split matches the real factions for ${agree} of the 34 members.`
      :`Removed the edge between members ${last[0]+1} and ${last[1]+1}, the one with the highest betweenness. ${k} piece${k>1?'s':''}, Q = ${q.toFixed(3)}.`}
  const pic=svg(420,320,'Zachary\u2019s karate club, coloured by the pieces left after removing edges'),qp=svg(310,132,'Modularity against edges removed'),m=say(),T=el('div',{});
  const two=()=>{let g=0;while(new Set(part()).size<2&&g++<80)cut();draw()};
  body('d-gn').append(el('div',{style:'max-width:440px'},pic),m,
    row(btn('Remove one edge',()=>{if(edges.length)cut();draw()}),btn('Until the first split',two,'btn quiet'),btn('Remove ten',()=>{for(let i=0;i<10&&edges.length;i++)cut();draw()},'btn quiet'),btn('Start again',reset,'btn quiet')),
    el('div',{style:'display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:10px;align-items:center'},qp,T));
  reset();
})();
