/* four rooms with four doors; one option per room and door */
const FR=(()=>{const G=['#############','#     #     #','#     #     #','#           #','#     #     #','#     #     #','## ####     #','#     ### ###','#     #     #','#     #     #','#           #','#     #     #','#############'],W=13,D=[-W,1,W,-1],ok=s=>G[Math.floor(s/W)][s%W]!=='#',cells=[];for(let s=0;s<W*W;s++)if(ok(s))cells.push(s);
  const doors=[45,80,100,136],room=s=>{if(doors.includes(s))return-1;const y=Math.floor(s/W),x=s%W;return x<6?(y<6?0:3):(y<7?1:2)};
  const opts=[];[[0,1],[0,2],[2,3],[1,3]].forEach((hs,r)=>hs.forEach(h=>{const g=doors[h],d={[g]:0},q=[g];while(q.length){const s=q.shift();for(const k of D){const t=s+k;if(ok(t)&&d[t]===undefined&&room(t)===r){d[t]=d[s]+1;q.push(t)}}}
    const o=doors[hs.find(z=>z!==h)];d[o]=1+Math.min(...D.map(k=>d[o+k]??99));const pi={};for(const s in d)if(+s!==g){let b=0,m=1e9;D.forEach((k,a)=>{const v=d[+s+k];if(v!==undefined&&v<m&&+s+k!==o){m=v;b=a}});pi[s]=b}opts.push({pi,g})}));
  const move=(s,a,slip)=>{const m=Math.random()<slip?(a+1+Math.floor(Math.random()*3))%4:a,t=s+D[m];return ok(t)?t:s};
  const Z=30,at=s=>[4+s%W*Z,4+Math.floor(s/W)*Z],pic=l=>{const p=svg(W*Z+8,W*Z+8,l);p.style.maxWidth='420px';return p};
  const base=p=>{p.replaceChildren();for(let s=0;s<W*W;s++){const[x,y]=at(s);p.append(S('rect',{x,y,width:Z,height:Z,class:ok(s)?'g0':'f-m'}))}};
  const dot=(p,s,c,r=9)=>{const[x,y]=at(s);p.append(S('circle',{cx:x+Z/2,cy:y+Z/2,r,class:c}))};
  const line=(p,P,c)=>p.append(S('path',{d:'M'+P.map(s=>at(s).map(v=>v+Z/2).join(' ')).join('L'),class:c}));
  return{W,D,ok,cells,doors,room,opts,move,Z,at,pic,base,dot,line}})();

/* fixed list of moves against an option */
(()=>{
  const O=FR.opts[0],start=FR.cells.filter(s=>FR.room(s)===0),pic=FR.pic('First room and the way taken'),m=say();let kind=0,p=.1;
  function run(){const s=start[Math.floor(Math.random()*start.length)],L=[];for(let x=s;x!==O.g;x+=FR.D[O.pi[x]])L.push(O.pi[x]);const P=[s];let x=s;if(kind)while(x!==O.g&&P.length<500){x=FR.move(x,O.pi[x]??0,p);P.push(x)}else for(const a of L){x=FR.move(x,a,p);P.push(x)}return[P,x===O.g,L.length]}
  const M=(P)=>{FR.base(pic);if(kind)for(const s in O.pi){if(FR.room(+s)!==0)continue;const[x,y]=FR.at(+s),[dx,dy]=[[0,-1],[1,0],[0,1],[-1,0]][O.pi[s]],c=FR.Z/2;pic.append(S('path',{d:`M${x+c-dx*7} ${y+c-dy*7}L${x+c+dx*9} ${y+c+dy*9}`,class:'ln','marker-end':'url(#ah)'}))}const[gx,gy]=FR.at(O.g);pic.append(S('rect',{x:gx,y:gy,width:FR.Z,height:FR.Z,class:'gg'}));if(P){FR.line(pic,P,kind?'c-b':'c-o');FR.dot(pic,P[0],'f-m',5);FR.dot(pic,P[P.length-1],kind?'f-b':'f-o')}};
  // the option may leave through the lower door only by slipping; it keeps its own arrows there
  const one=()=>{const[P,ok,n]=run();M(P);m.textContent=`The shortest way has ${n} move${n>1?"s":""}. ${kind?'The option':'The list'} made ${P.length-1} and ${ok?'arrived at the door.':'did not arrive.'}`},many=()=>{let k=0;for(let i=0;i<2000;i++)k+=run()[1];m.textContent=`${kind?'The option':'The list'} arrived in ${(k/20).toFixed(0)}% of 2000 runs.`};
  const reset=()=>{M();m.textContent=kind?'The arrows are the policy of the option. It stops at the green door.':'The moves are fixed before the start.'};reset();
  body('d-list').append(row(choice('Kind',[['List of moves',0],['Option',1]],0,v=>{kind=v;reset()})),pic,row(btn('Run once',one),btn('Run 2000 times',many)),m,slider('Moves that go wrong',0,.5,.05,p,x=>Math.round(x*100)+'%',x=>{p=x}));
})();

/* SMDP Q-learning in the four rooms */
(()=>{
  const N=12,st=14,E=100,K=20,W=620,H=236,ch=svg(W,H,'Steps per episode'),pic=FR.pic('Four rooms with start and goal'),m=say();let goal=126,job=0;pic.style.maxWidth='330px';
  const map=()=>{FR.base(pic);const[x,y]=FR.at(goal);pic.append(S('rect',{x,y,width:FR.Z,height:FR.Z,class:'gg'}));FR.doors.forEach(d=>{const[x,y]=FR.at(d);pic.append(S('rect',{x:x+3,y:y+3,width:FR.Z-6,height:FR.Z-6,class:'ln-b',fill:'none'}))});FR.dot(pic,st,'f-o')};
  function train(opt){const Q=new Float64Array(169*N),A={},L=[];FR.cells.forEach(s=>{A[s]=[0,1,2,3];if(opt)FR.opts.forEach((o,i)=>{if(o.pi[s]!==undefined)A[s].push(4+i)})});const best=s=>{let v=-1;for(const o of A[s])v=Math.max(v,Q[s*N+o]);return v};
    for(let e=0;e<E;e++){let s=st,n=0;while(s!==goal&&n<20000){let o;if(Math.random()<.1)o=A[s][Math.floor(Math.random()*A[s].length)];else{const v=best(s),T=A[s].filter(o=>Q[s*N+o]===v);o=T[Math.floor(Math.random()*T.length)]}
      let G=0,f=1,x=s;do{x=FR.move(x,o<4?o:FR.opts[o-4].pi[x],1/3);n++;if(x===goal)G+=f;f*=.95}while(x!==goal&&o>=4&&FR.opts[o-4].pi[x]!==undefined&&n<20000);Q[s*N+o]+=.2*(G+f*(x===goal?0:best(x))-Q[s*N+o]);s=x}L.push(n)}return L}
  const lg=v=>Math.log10(Math.max(10,v));
  function draw(R){const X=e=>56+e/E*360,Y=v=>H-40-(lg(v)-1)/3*(H-56);ch.replaceChildren(S('path',{d:`M56 12V${H-40}H420`,class:'axis'}));[10,100,1000,10000].forEach(t=>ch.append(S('text',{x:50,y:Y(t)+4,class:'tick','text-anchor':'end'},t)));[0,50,100].forEach(t=>ch.append(S('text',{x:X(t),y:H-22,class:'tick','text-anchor':'middle'},t)));ch.append(S('text',{x:236,y:H-5,class:'tick','text-anchor':'middle'},'episodes'));
    const Z=R.map((l,i)=>[l,['c-o','c-b'][i],['co','cb'][i],['single moves','with door options'][i]]).filter(z=>z[0].length).map(([l,c,t,s])=>{ch.append(S('path',{d:'M'+l.map((v,i)=>X(i+1).toFixed(1)+' '+Y(v).toFixed(1)).join('L'),class:c}));const q=l.slice(-5);return[Y(q.reduce((a,b)=>a+b)/q.length),t,s]}).sort((a,b)=>a[0]-b[0]);if(Z[1]&&Z[1][0]-Z[0][0]<17){const c=(Z[0][0]+Z[1][0])/2;Z[0][0]=c-9;Z[1][0]=c+9}Z.forEach(([y,t,s])=>ch.append(S('text',{x:428,y:y+4,class:'lab '+t},s)))}
  function run(){const id=++job,R=[[],[]].map(()=>Array(E).fill(0));let k=0;const block=()=>{if(id!==job)return;[0,1].forEach(i=>train(i).forEach((v,e)=>R[i][e]+=v));k++;draw(R.map(l=>l.map(v=>v/k)));const f=l=>Math.round(l/k),a=l=>Math.round(l.reduce((x,y)=>x+y)/k/E);if(k<K){m.textContent=`${k} of ${K} agents of each kind.`;setTimeout(block,0)}else m.textContent=`First episode: ${f(R[0][0])} steps with single moves, ${f(R[1][0])} with door options. Average of all ${E} episodes: ${a(R[0])} and ${a(R[1])}.`};block()}
  const reset=()=>{job++;map();draw([[],[]]);m.textContent='Orange: start. Green: goal. The doors have a blue frame. No run yet.'};reset();
  body('d-rooms').append(row(choice('Goal',[['Goal in the middle',126],['Goal in the corner',154]],126,v=>{goal=v;reset()})),pic,row(btn('Train 20 agents of each kind',run)),ch,el('p',{class:'hint',text:'The scale on the left grows by a factor of 10 from mark to mark.'}),m);
})();

/* one run, how many lessons */
(()=>{
  const R=5,C=5,Z=56,door=[2,5],pic=svg(6*Z+8,R*Z+8,'Values of the option in each cell'),m=say(),g=.9,al=.5,key=(r,c)=>r*6+c,D=door[0]*6+door[1];pic.style.maxWidth='420px';let kind=0,V,n,upd,last;
  const next=s=>{const r=Math.floor(s/6),c=s%6;return c===4&&r!==2?(r<2?s+6:s-6):s+1},cells=[];for(let r=0;r<R;r++)for(let c=0;c<C;c++)cells.push(key(r,c));const dist=s=>{let k=0;while(s!==D){s=next(s);k++}return k};
  function run(){const s=cells[Math.floor(Math.random()*25)],P=[s];let x=s;while(x!==D){const y=next(x),u=y===D?10:V[1][y]||0;V[1][x]=(V[1][x]||0)+al*(g*u-(V[1][x]||0));upd[1]++;x=y;P.push(x)}P.forEach((c,i)=>{if(c===D)return;V[2][c]=(V[2][c]||0)+al*(g**(P.length-1-i)*10-(V[2][c]||0));upd[2]++});V[0][s]=(V[0][s]||0)+al*(g**(P.length-1)*10-(V[0][s]||0));upd[0]++;n++;last=P}
  function draw(){pic.replaceChildren();cells.concat(D).forEach(s=>{const x=4+s%6*Z,y=4+Math.floor(s/6)*Z;pic.append(S('rect',{x,y,width:Z,height:Z,class:s===D?'gg':'g0'}));if(s!==D&&V[kind][s])pic.append(S('rect',{x:x+1,y:y+1,width:Z-2,height:Z-2,class:'f-b',opacity:(V[kind][s]/10*.45).toFixed(3)}));pic.append(S('text',{x:x+Z/2,y:y+Z-9,class:s===D?'lab strong':'tick','text-anchor':'middle'},s===D?'door':(V[kind][s]||0).toFixed(1)))});
    if(last){const q=s=>(4+s%6*Z+Z/2)+' '+(4+Math.floor(s/6)*Z+20);pic.append(S('path',{d:'M'+last.map(q).join('L'),class:'ln-o','marker-end':'url(#aho)'}))}
    const e=k=>cells.reduce((t,s)=>t+Math.abs((V[k][s]||0)-10*g**dist(s)),0)/25;m.textContent=n?`${n} run${n>1?'s':''}. ${['SMDP','Step by step','After the run'][kind]}: ${upd[kind]} update${upd[kind]>1?'s':''}, ${cells.filter(s=>V[kind][s]).length} of 25 cells have a value. Average error: SMDP ${e(0).toFixed(1)}, after the run ${e(2).toFixed(1)}, step by step ${e(1).toFixed(1)}.`:'All values start at 0. The orange line will show the last run.'}
  const go=k=>()=>{for(let i=0;i<k;i++)run();draw()},reset=()=>{V=[{},{},{}];n=0;upd=[0,0,0];last=null;draw()};reset();
  body('d-lessons').append(row(choice('Method',[['SMDP',0],['After the run',2],['Step by step',1]],0,v=>{kind=v;draw()})),pic,row(btn('1 run',go(1)),btn('10 runs',go(10)),btn('100 runs',go(100)),btn('Start over',reset,'btn quiet')),m);
})();

/* two rooms, two doors, three kinds of best */
(()=>{
  const R=7,C=13,Z=44,goal=12,doors=[1*C+6,5*C+6],pic=svg(C*Z+8,R*Z+8,'Two rooms and three routes'),m=say(),N=R*C,wall=s=>s%C===6&&!doors.includes(s),D=[-C,1,C,-1];let start=4*C+2,laser=0;
  const nb=s=>D.map((d,i)=>{const t=s+d;return t<0||t>=N||(i===1&&t%C===0)||(i===3&&s%C===0)||wall(t)?-1:t}).filter(t=>t>=0),cost=t=>1+(laser&&t%C>6&&Math.floor(t/C)===3?20:0);
  // cheapest way to a target, using only the allowed cells
  function dist(to,ok){const d=Array(N).fill(1e9);d[to]=0;for(let k=0;k<200;k++){let ch=0;for(let s=0;s<N;s++)if(!wall(s)&&ok(s)&&s!==to)for(const t of nb(s))if(ok(t)&&d[t]+cost(t)<d[s]){d[s]=d[t]+cost(t);ch=1}if(!ch)break}return d}
  const walk=(s,to,d,ok)=>{const P=[s];while(s!==to){s=nb(s).filter(ok).reduce((a,t)=>a<0||d[t]+cost(t)<d[a]+cost(a)?t:a,-1);P.push(s)}return P};
  const left=s=>s%C<=6,right=s=>s%C>=6,all=()=>true;
  function calc(){const db=dist(goal,right),df=dist(goal,all),F=walk(start,goal,df,all);if(right(start)&&!doors.includes(start)){const P=walk(start,goal,db,right);return[[P,db[start]],[P,db[start]],[F,df[start]]]}
    const L=doors.map(d=>{const a=dist(d,s=>left(s)&&(s%C<6||s===d));return[a[start],a[start]+db[d],d,a]}),mk=x=>[start===x[2]?walk(start,goal,db,right):walk(start,x[2],x[3],s=>left(s)&&(s%C<6||s===x[2])).concat(walk(x[2],goal,db,right).slice(1)),x[1]];
    const r=L[0][0]<=L[1][0]?L[0]:L[1],h=L[0][1]<=L[1][1]?L[0]:L[1];return[mk(r),mk(h),[F,df[start]]]}
  function draw(){pic.replaceChildren();for(let s=0;s<N;s++){const x=4+s%C*Z,y=4+Math.floor(s/C)*Z,q=S('rect',{x,y,width:Z,height:Z,class:s===goal?'gg':wall(s)?'f-m':'g0'});if(!wall(s)&&s!==goal){q.style.cursor='pointer';q.addEventListener('click',()=>{start=s;draw()})}pic.append(q)}
    if(laser)pic.append(S('path',{d:`M${4+7*Z} ${4+3.5*Z}H${4+13*Z}`,class:'c-truth np'}),S('text',{x:4+12.9*Z,y:4+3.5*Z-6,class:'tick np','text-anchor':'end'},'laser'));
    const K=calc(),off=[5,-1,-7],cls=['c-o','c-b','ln-g'];K.forEach(([P],i)=>pic.append(S('path',{d:'M'+P.map(s=>(4+s%C*Z+Z/2+off[i])+' '+(4+Math.floor(s/C)*Z+Z/2+off[i])).join('L'),class:cls[i]+' np','stroke-width':2.5})));
    pic.append(S('circle',{cx:4+start%C*Z+Z/2,cy:4+Math.floor(start/C)*Z+Z/2,r:9,class:'f-b np'}));const[a,b,c]=K.map(k=>k[1]);
    m.textContent=`Cost: recursive ${a}, hierarchical ${b}, flat ${c}. `+(a===b&&b===c?'All the same from here.':a>b&&b===c?'The nearest door is not the best one for the whole trip.':a===b&&b>c?'The best way goes back through room 1. The given parts do not allow that.':'All three are different.')}
  const set=(r,c)=>()=>{start=r*C+c;draw()};draw();
  body('d-doors').append(row(choice('Laser',[['No laser',0],['Laser',1]],0,v=>{laser=v;draw()})),el('p',{class:'say'},el('span',{class:'xr',text:'Orange'}),': recursive. ',el('span',{class:'xt',text:'Blue'}),': hierarchical. Green: flat.'),pic,row(btn('Start top left',set(0,1)),btn('Start bottom left',set(4,2)),btn('Start in room 2',set(6,8))),m);
})();
