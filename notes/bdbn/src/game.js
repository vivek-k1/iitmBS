/* continue where you stopped, progress of each chapter and of all */
(()=>{let any=0;$$('.pg').forEach(p=>{let k=0;try{k=JSON.parse(localStorage.getItem('rl-solved-'+p.dataset.slug)||'[]').length}catch(e){}const n=+p.dataset.n;if(!k)return;k=Math.min(k,n);any+=k;p.hidden=false;if(k===n){p.classList.add('full');p.textContent=`All ${n} questions solved`}else p.append(el('i',{'aria-hidden':'true',style:`--p:${k/n}`}),`${k} of ${n} questions solved`)});
  const a=$('#all'),n=+a.dataset.n;if(any){a.hidden=false;a.append(el('i',{'aria-hidden':'true',style:`--p:${any/n}`}),`${any} of ${n} questions solved in all`)}
  try{const l=JSON.parse(localStorage.getItem('rl-last'));if(l){const g=$('#go');g.href=l[0]+'.html#'+l[2];g.textContent='Continue reading';const s=$('#stop');s.hidden=false;s.textContent=`You stopped in ${l[1]}${l[3]&&l[3]!==l[1]?', at “'+l[3]+'”':''}.`}}catch(e){}})();
/* search over all chapters */
(()=>{const q=$('#q'),r=$('#res'),list=$('#list'),MAX=24;
  const mark=(t,s)=>{const i=t.toLowerCase().indexOf(s);return i<0?[t]:[t.slice(0,i),el('mark',{text:t.slice(i,i+s.length)}),t.slice(i+s.length)]};
  function find(){const s=q.value.trim().toLowerCase(),on=s.length>1;list.hidden=on;r.hidden=!on;if(!on){r.replaceChildren();return}
    const H=TOPICS.flatMap(([f,c,l])=>[...(c.toLowerCase().includes(s)?[[f+'.html',c,'']]:[]),...l.filter(z=>z[1].toLowerCase().includes(s)).map(z=>[f+'.html#'+z[0],z[1],c])]);H.sort((a,b)=>!!a[2]-!!b[2]);
    /* then places where the word only stands in the text, whole words first */
    const have=new Set(H.map(h=>h[0])),W=[];TOPICS.forEach(([f,c,l])=>l.forEach(z=>{const u=f+'.html#'+z[0],i=z[2]?z[2].toLowerCase().indexOf(s):-1;if(i<0||have.has(u))return;have.add(u);const a=Math.max(0,z[2].lastIndexOf(' ',Math.max(0,i-34))+1);W.push([u,z[1],c,(a?'…':'')+z[2].slice(a,i+s.length+50)+'…',i&&/\w/.test(z[2][i-1])?1:0])}));W.sort((a,b)=>a[4]-b[4]);H.push(...W);
    r.replaceChildren(el('p',{class:'cnt',role:'status',text:H.length?`${H.length} result${H.length>1?'s':''}${H.length>MAX?`, the first ${MAX} are shown`:''}`:`Nothing found for “${q.value.trim()}”. Try a shorter word.`}),el('ul',{},...H.slice(0,MAX).map(([h,t,c,w])=>el('li',{},el('a',{href:h},el('b',{},...mark(t,s)),el('span',{text:c||'Chapter'}),...(w?[el('span',{class:'sn'},...mark(w,s))]:[]))))))}
  q.addEventListener('input',find);q.addEventListener('keydown',e=>{if(e.key==='Escape'&&q.value){e.preventDefault();q.value='';find()}else if(e.key==='Enter'){const a=$('a',r);if(a)a.click()}});find()})();

/* the hero: one set of dots, four things they can stand for */
(()=>{const root=$('#hub');if(!root)return;
 const N=20;
 const KIND=[
  {name:'Proteins',dir:false,
   dots:'Proteins',lines:'they touch inside the cell',
   note:'A few proteins touch almost everything. Those hubs are where the cell is fragile.',
   go:['lethal','What a network predicts'],
   E:[[0,1],[0,2],[1,2],[3,0],[3,1],[4,0],[4,3],[5,0],[5,1],[6,0],[6,4],[7,1],[7,0],[8,0],[8,5],[9,3],[9,0],[10,1],[10,6],[11,0],[11,7],[12,4],[12,1],[13,0],[13,9],[14,5],[14,0],[15,1],[15,10],[16,0],[16,12],[17,3],[17,4],[18,0],[18,6],[19,1],[19,8]]},
  {name:'Genes',dir:true,
   dots:'Genes',lines:'one switches the other on',
   note:'The arrows run mostly one way, out of a handful of regulators. Direction changes every measure.',
   go:['grn','Regulation and interaction'],
   E:[[0,3],[0,4],[0,5],[0,6],[0,7],[0,8],[1,7],[1,9],[1,10],[1,11],[2,12],[2,13],[3,14],[14,15],[4,16],[9,17],[12,18],[18,19],[5,19],[6,15]]},
  {name:'Metabolites',dir:true,
   dots:'Metabolites',lines:'a reaction turns one into the other',
   note:'Long chains with few shortcuts. Here the useful question is what can be reached from what.',
   go:['metabolic','Metabolic networks'],
   E:[[0,1],[1,2],[2,3],[3,4],[4,5],[5,6],[6,7],[7,8],[8,9],[3,10],[10,11],[11,12],[6,13],[13,14],[9,15],[15,16],[16,17],[12,18],[14,19]]},
  {name:'Diseases',dir:false,
   dots:'Diseases',lines:'they share a faulty gene',
   note:'Three tight groups and three links between them. Groups like these are what community detection looks for.',
   go:['disease','Disease networks'],
   E:[[0,1],[0,2],[1,2],[1,3],[2,3],[3,4],[4,5],[3,5],[0,4],[6,7],[6,8],[7,8],[7,9],[8,9],[9,10],[10,11],[11,12],[10,12],[6,11],[13,14],[13,15],[14,15],[15,16],[16,17],[17,18],[18,19],[13,19],[14,17],[5,6],[12,13],[0,19]]}];

 /* spring layout, same start every time so the picture never jumps */
 function layout(E){
  const P=[];for(let i=0;i<N;i++){const a=i*2*Math.PI/N;P.push([170+120*Math.cos(a)+((i*37)%11-5)*2,135+105*Math.sin(a)+((i*53)%13-6)*2])}
  const deg=new Array(N).fill(0);E.forEach(([a,b])=>{deg[a]++;deg[b]++});
  for(let t=0;t<420;t++){const F=P.map(()=>[0,0]);
   for(let i=0;i<N;i++)for(let j=i+1;j<N;j++){const dx=P[i][0]-P[j][0],dy=P[i][1]-P[j][1];let d2=dx*dx+dy*dy;if(d2<1)d2=1;const f=2600/d2;F[i][0]+=f*dx/Math.sqrt(d2);F[i][1]+=f*dy/Math.sqrt(d2);F[j][0]-=f*dx/Math.sqrt(d2);F[j][1]-=f*dy/Math.sqrt(d2)}
   E.forEach(([a,b])=>{const dx=P[b][0]-P[a][0],dy=P[b][1]-P[a][1],d=Math.sqrt(dx*dx+dy*dy)||1,f=(d-62)*0.06;F[a][0]+=f*dx/d;F[a][1]+=f*dy/d;F[b][0]-=f*dx/d;F[b][1]-=f*dy/d});
   const st=t<120?2.2:0.7;
   for(let i=0;i<N;i++){P[i][0]+=Math.max(-9,Math.min(9,F[i][0]*st*0.02));P[i][1]+=Math.max(-9,Math.min(9,F[i][1]*st*0.02));
    F[i]=null}}
  let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;P.forEach(([x,y])=>{x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)});
  const W=340,H=270,pad=22,sx=(W-2*pad)/Math.max(1,x1-x0),sy=(H-2*pad)/Math.max(1,y1-y0),s=Math.min(sx,sy);
  return P.map(([x,y])=>[pad+(x-x0)*s+(W-2*pad-(x1-x0)*s)/2,pad+(y-y0)*s+(H-2*pad-(y1-y0)*s)/2]);
 }
 const POS=KIND.map(k=>layout(k.E.map(e=>[e[0],e[1]])));

 const pic=svg(340,270,'A network of twenty nodes');
 const side=$('#hubside'),sayp=$('#hubsay'),kinds=$('#kinds');
 $('#hubsvg').append(pic);
 let cur=0;
 const tabs=KIND.map((k,i)=>btn(k.name,()=>{cur=i;draw()},'kbtn'));
 tabs.forEach(b=>kinds.append(b));

 function draw(){
  const k=KIND[cur],P=POS[cur],deg=new Array(N).fill(0),nb=Array.from({length:N},()=>[]);
  k.E.forEach(([a,b])=>{deg[a]++;deg[b]++;nb[a].push(b);nb[b].push(a)});
  const mx=Math.max(...deg),hub=deg.indexOf(mx);
  pic.replaceChildren();
  if(k.dir){const d=S('defs'),mk=S('marker',{id:'ah',viewBox:'0 0 10 10',refX:9,refY:5,markerWidth:6,markerHeight:6,orient:'auto-start-reverse'});
   mk.append(S('path',{d:'M0 0 L10 5 L0 10 z',fill:'var(--mut)'}));d.append(mk);pic.append(d)}
  k.E.forEach(([a,b])=>{const x1=P[a][0],y1=P[a][1],x2=P[b][0],y2=P[b][1];
   let ex=x2,ey=y2;
   if(k.dir){const dx=x2-x1,dy=y2-y1,d=Math.sqrt(dx*dx+dy*dy)||1,r=5+Math.min(4,deg[b]*0.35);ex=x2-dx/d*r;ey=y2-dy/d*r}
   pic.append(S('line',Object.assign({x1:x1,y1:y1,x2:ex,y2:ey,stroke:'var(--rule)','stroke-width':1.4},k.dir?{'marker-end':'url(#ah)'}:{})))});
  for(let i=0;i<N;i++)pic.append(S('circle',{cx:P[i][0],cy:P[i][1],r:4.5+Math.min(5,deg[i]*0.45),fill:i===hub?'var(--o)':'var(--b)',stroke:'var(--bg)','stroke-width':1.5}));
  tabs.forEach((b,i)=>b.setAttribute('aria-pressed',i===cur?'true':'false'));
  /* the numbers beside the picture */
  const links=k.E.length,avg=(k.dir?links/N:2*links/N);
  let tri=0,trip=0;
  for(let i=0;i<N;i++){const s=[...new Set(nb[i])];for(let a=0;a<s.length;a++)for(let b=a+1;b<s.length;b++){trip++;if(nb[s[a]].includes(s[b]))tri++}}
  const rows=[['Dots',N],['Lines',links],['Lines per dot',avg.toFixed(2)],['Busiest dot',mx+' lines'],['Triangles closed',(trip?100*tri/trip:0).toFixed(0)+'%']];
  const hist=svg(190,64,'How many dots have each number of lines');
  const cnt=new Array(mx+1).fill(0);deg.forEach(d=>cnt[d]++);
  const bw=Math.min(22,180/(mx+1)),top=Math.max(...cnt);
  cnt.forEach((c,d)=>{const h=c?Math.max(2,44*c/top):0;
   hist.append(S('rect',{x:6+d*bw,y:50-h,width:Math.max(2,bw-2),height:h,fill:'var(--b)'}));
   if(d===0||d===mx||d===Math.round(mx/2))hist.append(S('text',{x:6+d*bw+bw/2-1,y:62,'text-anchor':'middle','font-size':9,fill:'var(--mut)'},String(d)))});
  side.replaceChildren(el('dl',{class:'nums'},...rows.flatMap(([a,b])=>[el('dt',{text:a}),el('dd',{text:String(b)})])),
   el('p',{class:'hcap',text:'Dots with that many lines'}),hist);
  const live=TOPICS.some(t=>t[0]===k.go[0]);
  sayp.replaceChildren(el('b',{text:k.dots+', joined when '+k.lines+'. '}),k.note+' ',
   live?el('a',{href:k.go[0]+'.html',text:k.go[1]}):el('em',{text:k.go[1]}),'.');
 }
 draw();
})();

/* the panel: knock out one protein and see what the cell loses */
(()=>{const root=$('#game');if(!root)return;
 const NM=['Hsp82','Cdc28','Act1','Tub2','Rpn1','Nup1','Sec4','Vps9','Ypt7'];
 /* a small interaction network: Act1 is the hub, Vps9 hangs off Ypt7 alone */
 const E=[[0,1],[0,2],[1,2],[2,3],[2,4],[3,4],[2,5],[5,6],[6,8],[8,7],[2,6]];
 const P=[[54,44],[136,30],[100,116],[32,180],[116,196],[198,92],[252,152],[334,224],[306,140]];
 let out=-1,tried=[];
 const pic=svg(370,250,'Nine proteins and the pairs that touch'),m=say();
 const b=btn('Put it back',()=>{out=-1;draw()});
 function parts(drop){const seen=new Array(9).fill(false),cs=[];
  for(let i=0;i<9;i++){if(i===drop||seen[i])continue;const q=[i],c=[];seen[i]=true;
   while(q.length){const v=q.pop();c.push(v);E.forEach(([a,z])=>{const o=a===v?z:z===v?a:-1;if(o>=0&&o!==drop&&!seen[o]){seen[o]=true;q.push(o)}})}
   cs.push(c)}
  return cs.sort((a,z)=>z.length-a.length)}
 function draw(){
  const cs=parts(out),big=cs.length?cs[0].length:0,col=new Array(9).fill('var(--b)');
  cs.forEach((c,i)=>c.forEach(v=>col[v]=i===0?'var(--b)':'var(--r)'));
  pic.replaceChildren();
  E.forEach(([a,z])=>{if(a===out||z===out)return;
   pic.append(S('line',{x1:P[a][0],y1:P[a][1],x2:P[z][0],y2:P[z][1],stroke:'var(--rule)','stroke-width':1.6}))});
  for(let i=0;i<9;i++){const g=S('g',{class:'knob',tabindex:'0',role:'button','aria-label':(i===out?'Put back ':'Knock out ')+NM[i]});
   g.append(S('circle',{cx:P[i][0],cy:P[i][1],r:i===out?7:9,fill:i===out?'none':col[i],stroke:i===out?'var(--mut)':'var(--bg)','stroke-width':i===out?1.4:1.6,'stroke-dasharray':i===out?'3 3':''}));
   g.append(S('text',{x:P[i][0],y:P[i][1]-14,'text-anchor':'middle','font-size':10.5,fill:'var(--ink)'},NM[i]));
   const hit=()=>{out=out===i?-1:i;tried.indexOf(i)<0&&tried.push(i);draw()};
   g.addEventListener('click',hit);g.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();hit()}});
   pic.append(g)}
  b.hidden=out<0;
  m.textContent=out<0?'Click a protein to take it out of the cell.'
   :cs.length>1?`Without ${NM[out]} the network falls into ${cs.length} pieces; the largest holds ${big} of the 8 that are left. A cut like that is what makes a protein essential.`
   :`Without ${NM[out]} the other 8 still hang together. The cell routes around it.`}
 draw();root.append(pic,row(b),m);
})();

/* the chapter map: rows are the groups, lines are "builds on"; pointing at a chapter, here or in the list, lights up its way in */
(()=>{const box=$('#atm');if(!box)return;const G=JSON.parse(box.dataset.m),cap=$('#atcap'),W=440,RH=82,by={},all=[];
 G.forEach(([,L],r)=>L.forEach(([s,t,need],i)=>{const n=L.length,st=Math.min(112,396/Math.max(1,n-1)),x=22+i*st+(n<6?[0,0,34,26][r%4]:0);by[s]={s,t,need,next:[],x,y:r*RH+38+[2,20,-1,15][i%4],r};all.push(by[s])}));
 all.forEach(c=>c.need.forEach(n=>by[n].next.push(c.s)));
 const H=G.length*RH+4,pic=svg(W,H,'Map of the chapters. Lines run from a chapter to those that build on it.');pic.setAttribute('role','group');
 const ED=[];all.forEach(c=>c.need.forEach(n=>{const a=by[n],b=c,same=a.r===b.r,far=same&&Math.abs(b.x-a.x)>60,my=(a.y+b.y)/2;
  const d=same?`M${a.x} ${a.y}Q${(a.x+b.x)/2} ${my+(far?34:6)} ${b.x} ${b.y}`:`M${a.x} ${a.y}C${a.x} ${a.y+(b.y-a.y)*.55} ${b.x} ${b.y-(b.y-a.y)*.55} ${b.x} ${b.y}`;
  const e=S('path',{d,class:'ed'});ED.push([n,c.s,e]);pic.append(e)}));
 G.forEach(([t],r)=>pic.append(S('text',{x:2,y:r*RH+13,class:'lb'},t)));
 const rows={};$$('#list a.rw').forEach(a=>rows[a.dataset.s]=a);
 const before=s=>{const o=new Set(),go=z=>by[z].need.forEach(n=>{if(!o.has(n)){o.add(n);go(n)}});go(s);return o};
 const top=all.slice().sort((a,b)=>b.next.length-a.next.length)[0];let cur=null,home=null;
 const names=L=>L.map(s=>by[s].t).join('; ');
 function show(s){cur=s;const up=s?before(s):new Set(),nx=new Set(s?by[s].next:[]);box.classList.toggle('on',!!s);
  all.forEach(c=>{const k=c.s===s?'me':up.has(c.s)?'need':nx.has(c.s)?'next':'';c.g.setAttribute('class','cn '+k);const r=rows[c.s];if(r){r.classList.toggle('me',k==='me');r.classList.toggle('need',k==='need')}});
  ED.forEach(([a,b,e])=>e.setAttribute('class','ed '+((b===s||up.has(b))&&up.has(a)?'need':a===s?'next':'')));
  if(!s){cap.replaceChildren(el('p',{class:'tt',text:'How the chapters connect'}),el('p',{},(matchMedia('(hover:none)').matches?'Tap a dot to see':'Point at a chapter, here or in the list, to see')+' what to read first and where it leads. The biggest dot is ',el('b',{text:top.t}),', the one most others build on.'));return}
  const c=by[s],pre=all.filter(z=>up.has(z.s)).map(z=>z.s);
  cap.replaceChildren(el('p',{class:'tt'},rows[s]?el('a',{href:s+'.html',text:c.t}):c.t),
   s==='revision'?el('p',{text:'Draws on every chapter. Read it last.'}):el('p',{},...(pre.length?[el('i',{'aria-hidden':'true'}),el('b',{text:'Read first: '}),names(pre)+'.']:['Needs nothing before it. A good place to start.'])),
   ...(c.next.length?[el('p',{},el('i',{class:'n','aria-hidden':'true'}),el('b',{text:'Leads to: '}),names(c.next)+'.')]:[]))}
 all.forEach(c=>{const g=S(rows[c.s]?'a':'g',{class:'cn',...(rows[c.s]?{href:c.s+'.html'}:{}),'aria-label':c.t});
  g.append(S('circle',{cx:c.x,cy:c.y,r:20,fill:'transparent'}),S('circle',{cx:c.x,cy:c.y,r:(6+Math.min(7,c.next.length*.9)).toFixed(1),class:'pt9'}));c.g=g;pic.append(g);
  let touch=false,was=null;g.addEventListener('pointerdown',e=>{touch=e.pointerType==='touch';was=cur});
  g.addEventListener('pointerenter',e=>{if(e.pointerType!=='touch')show(c.s)});g.addEventListener('focus',()=>show(c.s));
  /* on a touch screen the first tap shows the way in, the second opens the chapter */
  g.addEventListener('click',e=>{if(touch&&was!==c.s){e.preventDefault();show(c.s)}})});
 Object.entries(rows).forEach(([s,a])=>{a.addEventListener('pointerenter',e=>{if(e.pointerType!=='touch')show(s)});a.addEventListener('focus',()=>show(s))});
 $('.atlas').addEventListener('pointerleave',()=>show(home));
 try{const l=JSON.parse(localStorage.getItem('rl-last'));if(l&&by[l[0]])home=l[0]}catch(e){}
 $('#atpic').append(pic);show(home)})();
