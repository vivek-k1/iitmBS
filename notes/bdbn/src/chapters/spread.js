/* One outbreak, well mixed */
(()=>{
  let R0=2,gam=0.2;
  const pic=svg(440,220,'Shares susceptible, infected and recovered over time'),m=say(),T=el('div',{});
  const fin=R=>{if(R<=1)return 0;let z=.5;for(let i=0;i<500;i++)z=1-Math.exp(-R*z);return z};
  function draw(){
    const b=R0*gam,dt=0.1;let s=1-1e-4,i=1e-4,r=0;const out=[];
    for(let t=0;t<=200;t+=dt){out.push([t,s,i,r]);const ds=-b*s*i,di=b*s*i-gam*i;s+=dt*ds;i+=dt*di;r+=dt*gam*i}
    const peak=out.reduce((a,p)=>p[2]>a[2]?p:a,out[0]);
    pic.replaceChildren();
    const X=t=>36+t*2,Y=v=>196-v*176;
    pic.append(S('line',{x1:34,x2:436,y1:196,y2:196,stroke:'var(--rule)'}),S('line',{x1:36,x2:36,y1:16,y2:196,stroke:'var(--rule)'}));
    [[1,'var(--b)','susceptible'],[2,'var(--r)','infected'],[3,'var(--o)','recovered']].forEach(([j,c,nm],q)=>{
      pic.append(S('path',{d:out.filter((_,k)=>k%5===0).map((p,k)=>(k?'L':'M')+X(p[0]).toFixed(1)+' '+Y(p[j]).toFixed(1)).join(''),fill:'none',stroke:c,'stroke-width':2.2}));
      pic.append(S('text',{x:430,y:28+q*16,'text-anchor':'end','font-size':11,fill:c},nm))});
    pic.append(S('line',{x1:36,x2:436,y1:Y(fin(R0)),y2:Y(fin(R0)),stroke:'var(--o)','stroke-dasharray':'4 3'}));
    pic.append(S('text',{x:236,y:214,'text-anchor':'middle','font-size':10,fill:'var(--mut)'},'days'));
    T.replaceChildren(el('dl',{class:'nums'},
      el('dt',{text:'Infected by the end, simulated'}),el('dd',{text:(100*out[out.length-1][3]).toFixed(1)+'%'}),
      el('dt',{text:'From the final-size equation'}),el('dd',{text:(100*fin(R0)).toFixed(1)+'%'}),
      el('dt',{text:'Peak share infected at once'}),el('dd',{text:(100*peak[2]).toFixed(1)+'%, day '+peak[0].toFixed(0)}),
      el('dt',{text:'Immune share needed in advance'}),el('dd',{text:R0>1?(100*(1-1/R0)).toFixed(0)+'%':'none'})));
    m.textContent=R0<=1?`At R0 = ${R0.toFixed(2)} each case makes fewer than one new case, and the outbreak fizzles.`
      :`At R0 = ${R0.toFixed(2)}, ${(100*fin(R0)).toFixed(0)} per cent are infected by the end, the dashed line. Vaccinating ${(100*(1-1/R0)).toFixed(0)} per cent beforehand would have stopped it.`}
  body('d-sir').append(pic,slider('R0',0.5,5,.05,R0,v=>v.toFixed(2),v=>{R0=v;draw()}),slider('Recovery rate per day',0.05,0.5,.01,gam,v=>v.toFixed(2),v=>{gam=v;draw()}),T,m);draw();
})();

/* An outbreak on a contact network */
(()=>{
  const n=800;let kind=0,strat=0,f=0.2,T=0.35,res=null;
  const nets=[0,1].map(k=>{const b=nmBA(n,2,mkRnd(100));let E=b.edges;if(k===1)E=nmERm(n,E.length,mkRnd(200)).edges;const g=ngBuild(E,{nodes:b.nodes});return{adj:g.adj.map(a=>a.map(p=>p[0])),deg:ngDegs(g)}});
  const pic=svg(440,170,'Share of the population infected in each simulated outbreak'),m=say(),Tb=el('div',{});
  function run(){
    const {adj,deg}=nets[kind],rnd=mkRnd(3),vax=new Uint8Array(n),k=Math.round(f*n);
    if(strat===1){let c=0;while(c<k){const v=Math.floor(rnd()*n);if(!vax[v]){vax[v]=1;c++}}}
    if(strat===2)[...Array(n).keys()].sort((a,b)=>deg[b]-deg[a]).slice(0,k).forEach(v=>vax[v]=1);
    if(strat===3){let c=0,t=0;while(c<k&&t<1e6){t++;const v=Math.floor(rnd()*n),nb=adj[v];if(!nb.length)continue;const u=nb[Math.floor(rnd()*nb.length)];if(!vax[u]){vax[u]=1;c++}}}
    const sizes=[];
    for(let r=0;r<300;r++){let s;do{s=Math.floor(rnd()*n)}while(vax[s]);const inf=new Uint8Array(n);inf[s]=1;const q=[s];let c=1;
      while(q.length){const v=q.pop();for(const u of adj[v])if(!inf[u]&&!vax[u]&&rnd()<T){inf[u]=1;q.push(u);c++}}sizes.push(c/n)}
    const k1=deg.reduce((a,x)=>a+x,0)/n,k2=deg.reduce((a,x)=>a+x*x,0)/n;
    res={sizes,mean:sizes.reduce((a,b)=>a+b,0)/sizes.length,big:sizes.filter(x=>x>0.02).length/sizes.length,tc:k1/(k2-k1)};draw()}
  function draw(){
    pic.replaceChildren();
    if(!res)return;
    const B=25,h=new Array(B).fill(0);res.sizes.forEach(x=>h[Math.min(B-1,Math.floor(x*B/0.8))]++);
    const top=Math.max(...h),bw=400/B;
    h.forEach((c,i)=>{const hh=c?Math.max(2,120*Math.sqrt(c/top)):0;pic.append(S('rect',{x:24+i*bw,y:140-hh,width:bw-2,height:hh,fill:i===0?'var(--b)':'var(--r)'}))});
    [0,0.4,0.8].forEach(v=>pic.append(S('text',{x:24+v/0.8*400,y:156,'text-anchor':'middle','font-size':10,fill:'var(--mut)'},(100*v)+'%')));
    pic.append(S('text',{x:224,y:168,'text-anchor':'middle','font-size':10,fill:'var(--mut)'},'share of the population infected, 300 outbreaks'));
    Tb.replaceChildren(el('dl',{class:'nums'},
      el('dt',{text:'Mean share infected'}),el('dd',{text:(100*res.mean).toFixed(1)+'%'}),
      el('dt',{text:'Outbreaks that took off'}),el('dd',{text:(100*res.big).toFixed(0)+'%'}),
      el('dt',{text:'Threshold of this network'}),el('dd',{text:res.tc.toFixed(3)})));
    m.textContent=`${['Scale-free','Random'][kind]} contacts, transmission chance ${T.toFixed(2)}, ${strat===0?'nobody vaccinated':(100*f).toFixed(0)+' per cent vaccinated '+['','at random','starting with the most connected','by picking a random friend of a random person'][strat]}. On average ${(100*res.mean).toFixed(1)} per cent caught it.`}
  const nb=[btn('Scale-free contacts',()=>{kind=0;sel();run()},''),btn('Random contacts',()=>{kind=1;sel();run()},'')];
  const sb=['Nobody','At random','The most connected','A friend of a random person'].map((t,i)=>btn(t,()=>{strat=i;sel();run()},''));
  function sel(){nb.forEach((b,i)=>b.setAttribute('aria-pressed',i===kind?'true':'false'));sb.forEach((b,i)=>b.setAttribute('aria-pressed',i===strat?'true':'false'))}
  const bar1=el('div',{class:'seg',role:'group','aria-label':'Network'}),bar2=el('div',{class:'seg',role:'group','aria-label':'Who is vaccinated'});nb.forEach(b=>bar1.append(b));sb.forEach(b=>bar2.append(b));
  body('d-net').append(bar1,el('p',{class:'lab',text:'Who is vaccinated'}),bar2,
    slider('Share vaccinated',0,0.5,.01,f,v=>(100*v).toFixed(0)+'%',v=>{f=v;run()}),slider('Transmission chance per contact',0.05,0.6,.01,T,v=>v.toFixed(2),v=>{T=v;run()}),pic,Tb,m);
  sel();run();
})();

/* A morning in a small town */
(()=>{
  const PE=['Asha','Ben','Chen','Dev','Ema','Farid'],LO=['School','Market','Clinic','Office'];
  const V=[[0,0,8,12],[1,0,8,10],[1,1,10,12],[2,1,9,11],[3,3,8,12],[4,3,8,9],[4,2,9,12],[5,2,10,11],[5,1,11,12]];
  let hour=8,stat=false,seed=0;
  const pic=svg(460,250,'People and the places they visit'),gp=svg(220,190,'People who meet'),gl=svg(220,190,'Places that share visitors'),m=say();
  const PP=PE.map((_,i)=>[60,26+i*40]),PL=LO.map((_,i)=>[330,50+i*52]);
  const at=(v,h)=>v[2]<=h&&h<v[3];
  function meets(h){const E={};LO.forEach((_,l)=>{const here=V.filter(v=>v[1]===l&&(h===null?true:at(v,h)));
    for(let a=0;a<here.length;a++)for(let b=a+1;b<here.length;b++){const x=here[a][0],y=here[b][0];if(x===y)continue;
      if(h===null&&!(Math.max(here[a][2],here[b][2])<Math.min(here[a][3],here[b][3])))continue;E[Math.min(x,y)+'-'+Math.max(x,y)]=1}});return Object.keys(E).map(k=>k.split('-').map(Number))}
  function places(){const E={};PE.forEach((_,p)=>{const ls=[...new Set(V.filter(v=>v[0]===p).map(v=>v[1]))];for(let a=0;a<ls.length;a++)for(let b=a+1;b<ls.length;b++)E[Math.min(ls[a],ls[b])+'-'+Math.max(ls[a],ls[b])]=1});return Object.keys(E).map(k=>k.split('-').map(Number))}
  function reach(src){const inf=new Set([src]);for(let h=8;h<12;h++){const add=[];meets(h).forEach(([a,b])=>{if(inf.has(a))add.push(b);if(inf.has(b))add.push(a)});add.forEach(x=>inf.add(x))}return inf}
  function draw(){
    pic.replaceChildren();
    V.forEach(v=>{const on=stat||at(v,hour);pic.append(S('line',{x1:PP[v[0]][0]+40,y1:PP[v[0]][1],x2:PL[v[1]][0]-44,y2:PL[v[1]][1],stroke:on?'var(--o)':'var(--rule)','stroke-width':on?2.2:1,'stroke-dasharray':on?'':'3 3'}));
      const mx=(PP[v[0]][0]+40+PL[v[1]][0]-44)/2,my=(PP[v[0]][1]+PL[v[1]][1])/2;if(on||stat)pic.append(S('text',{x:mx,y:my-3,'text-anchor':'middle','font-size':9.5,fill:'var(--mut)'},v[2]+':00–'+v[3]+':00'))});
    PE.forEach((n,i)=>{pic.append(S('circle',{cx:PP[i][0],cy:PP[i][1],r:13,fill:i===seed?'var(--r)':'var(--b)'}),S('text',{x:PP[i][0]+20,y:PP[i][1]+4,'font-size':12,fill:'var(--ink)'},n))});
    LO.forEach((n,i)=>{pic.append(S('rect',{x:PL[i][0]-44,y:PL[i][1]-13,width:88,height:26,fill:'var(--pane)',stroke:'var(--ink)','stroke-width':1.3}),S('text',{x:PL[i][0],y:PL[i][1]+4,'text-anchor':'middle','font-size':12,fill:'var(--ink)'},n))});
    const EP=meets(stat?null:hour),EL=places(),PPc=ndCircle(6,{W:220,H:190,pad:30}),PLc=ndCircle(4,{W:220,H:190,pad:40});
    ndDraw(gp,PPc,EP,{r:()=>12,lin:true,lsize:9.5,label:i=>PE[i].slice(0,2),fill:i=>i===seed?'var(--r)':'var(--b)'});
    gp.insertBefore(S('text',{x:110,y:12,'text-anchor':'middle','font-size':11,fill:'var(--mut)'},stat?'G_P, the whole morning':'G_P, '+hour+':00 to '+(hour+1)+':00'),gp.firstChild);
    const deg=LO.map((_,i)=>EL.filter(e=>e[0]===i||e[1]===i).length),mx=Math.max(...deg);
    ndDraw(gl,PLc,EL,{r:()=>18,lin:true,lsize:9,label:i=>LO[i].slice(0,4),fill:i=>deg[i]===mx?'var(--o)':'var(--b)'});
    gl.insertBefore(S('text',{x:110,y:12,'text-anchor':'middle','font-size':11,fill:'var(--mut)'},'G_L, shared visitors'),gl.firstChild);
    const rr=reach(seed),stc=new Set([seed]);let grow=true;const SE=meets(null);while(grow){grow=false;SE.forEach(([a,b])=>{if(stc.has(a)&&!stc.has(b)){stc.add(b);grow=true}if(stc.has(b)&&!stc.has(a)){stc.add(a);grow=true}})}
    m.textContent=`If ${PE[seed]} is infected at 8:00, the people reached by noon, following the clock, are: ${[...rr].map(i=>PE[i]).join(', ')}. The static projection would say ${stc.size} people, because it forgets that some meetings happened before the infection arrived. The ${LO[deg.indexOf(mx)]} links the most other places.`}
  const st=btn('Show the static projection',function(){stat=!stat;this.textContent=stat?'Back to the clock':'Show the static projection';draw()},'btn quiet');
  const who=el('div',{class:'seg',role:'group','aria-label':'First infected person'});PE.forEach((n,i)=>{const b=btn(n,()=>{seed=i;who.querySelectorAll('button').forEach((x,k)=>x.setAttribute('aria-pressed',k===i?'true':'false'));draw()},'');b.setAttribute('aria-pressed',i===seed?'true':'false');who.append(b)});
  body('d-gpl').append(el('div',{style:'max-width:480px'},pic),slider('Hour',8,11,1,hour,v=>v+'–'+(v+1),v=>{hour=v;draw()}),
    el('p',{class:'lab',text:'First infected person'}),who,row(st),
    el('div',{style:'display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:8px'},gp,gl),m);draw();
})();
