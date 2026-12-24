/* two learners on the cliff grid */
(()=>{
  const name={s:'SARSA',q:'Q-learning',e:'Expected SARSA'};let other='q',eps=.2,al=.1,A,B,n;
  const pa=GRID.pic('What SARSA has learned'),pb=GRID.pic('What the other method has learned'),hb=el('h5',{text:'Q-learning'}),W=620,H=200,ch=svg(W,H,'Average reward per episode of both methods'),tb=el('table',{class:'nums'}),wrap=el('div',{class:'scroll'},tb),m=say();
  const fresh=k=>({k,L:TDL.make(k),R:[],F:[]});
  function draw(){[[A,pa],[B,pb]].forEach(([X,p])=>{const v=X.L.view();GRID.draw(p,{arrows:v.arrows,text:v.text,path:n?X.L.path()[0]:[GRID.start]})});rewardChart(ch,W,H,[[A.R,['c-b','cb'],name[A.k]],[B.R,['c-o','co'],name[B.k]]],n,-14,4);
    const k=Math.min(500,n),av=L=>L.slice(-k).reduce((x,y)=>x+y,0)/k;tb.replaceChildren(el('thead',{},el('tr',{},...['Method','Greedy path','Falls',`Reward per episode`].map(t=>el('th',{text:t})))),el('tbody',{},...[A,B].map(X=>{const p=X.L.path(),r=Math.min(...p[0].slice(0,-1).map(s=>Math.floor(s/GRID.C)));return el('tr',{},...[name[X.k],!n?'none yet':!p[1]?'does not arrive':(r===2?'along the edge':r===1?'one row away':'along the top')+`, ${p[0].length-1} moves`,n?Math.round(100*av(X.F))+'%':'',n?neg(av(X.R),1):''].map(t=>el('td',{text:t})))})));
    m.textContent=n?`${n.toLocaleString('en')} episodes each. Falls and rewards are averages over the last ${k}.`:'Nothing learned yet.'}
  const run=k=>{for(let i=0;i<k;i++)[A,B].forEach(X=>{const r=X.L.episode(eps,al);X.R.push(r.R);X.F.push(+r.fall)});n+=k;draw()},reset=()=>{A=fresh('s');B=fresh(other);n=0;hb.textContent=name[other];draw()};reset();
  body('d-cliffs').append(row(choice('Compare SARSA with',[['Q-learning','q'],['Expected SARSA','e']],other,v=>{other=v;reset()})),el('div',{class:'two'},el('div',{},el('h5',{text:'SARSA'}),pa),el('div',{},hb,pb)),row(btn('Run 1',()=>run(1)),btn('Run 100',()=>run(100)),btn('Run 2,000',()=>run(2000)),btn('Start over',reset,'btn quiet')),wrap,ch,m,slider('Epsilon',0,.5,.05,eps,x=>x.toFixed(2),x=>{eps=x;reset()}),slider('Step size',.05,1,.05,al,x=>x.toFixed(2),x=>{al=x;reset()}));
})();

/* three targets of one step */
(()=>{
  const Qn=[2,5,1],g=.9;let eps=.3,D=[];const W=620,H=190,pic=svg(W,H,'Targets of the three methods'),m=say(),X=v=>150+(v-1)/5*400,tg=v=>1+g*v;
  const pr=()=>Qn.map((v,i)=>eps/3+(i===1?1-eps:0)),exp=()=>tg(pr().reduce((t,p,i)=>t+p*Qn[i],0));
  function draw(){const c=[0,0,0];D.forEach(i=>c[i]++);const E=exp(),M=tg(5),mean=D.length?D.reduce((t,i)=>t+tg(Qn[i]),0)/D.length:null;pic.replaceChildren();
    [['SARSA',46],['Expected',100],['Q-learning',146]].forEach(([t,y])=>pic.append(S('text',{x:134,y:y+5,class:'lab','text-anchor':'end'},t),S('path',{d:`M150 ${y}H560`,class:'axis'})));
    c.forEach((k,i)=>{if(k)pic.append(S('circle',{cx:X(tg(Qn[i])),cy:46,r:5+13*Math.sqrt(k/D.length),class:'f-b',opacity:.55}))});if(D.length){const x=X(tg(Qn[D[D.length-1]]));pic.append(S('circle',{cx:x,cy:46,r:4,class:'ac'}))}
    if(mean!==null)pic.append(S('line',{x1:X(mean),x2:X(mean),y1:24,y2:100,class:'cur'}));pic.append(S('circle',{cx:X(E),cy:100,r:8,class:'f-b'}),S('text',{x:X(E),y:126,class:'tick','text-anchor':'middle'},E.toFixed(2)),S('circle',{cx:X(M),cy:146,r:8,class:'f-o'}),S('text',{x:X(M),y:172,class:'tick','text-anchor':'middle'},M.toFixed(2)));[1.9,2.8].forEach(v=>pic.append(S('text',{x:X(v),y:20,class:'tick','text-anchor':'middle'},v.toFixed(1))));pic.append(S('text',{x:X(5.5),y:20,class:'tick','text-anchor':'middle'},'5.5'));
    m.textContent=D.length?`Last draw: action ${'ABC'[D[D.length-1]]}, SARSA target ${tg(Qn[D[D.length-1]]).toFixed(1)}. Average of ${D.length.toLocaleString('en')} SARSA target${D.length>1?'s':''} (vertical line): ${mean.toFixed(2)}. Expected SARSA: ${E.toFixed(2)} every time. Q-learning: 5.50 every time.`:`Expected SARSA: ${E.toFixed(2)}. Q-learning: 5.50. SARSA depends on the action it draws.`}
  const one=()=>Math.random()<eps?Math.floor(Math.random()*3):1,go=k=>{for(let i=0;i<k;i++)D.push(one());draw()};draw();
  body('d-three').append(pic,row(btn('Draw 1',()=>go(1)),btn('Draw 200',()=>go(200)),btn('Start over',()=>{D=[];draw()},'btn quiet')),m,slider('Epsilon',0,1,.05,eps,x=>x.toFixed(2),x=>{eps=x;D=[];draw()}));
})();

/* maximisation bias */
(()=>{
  const E=300,R=800,al=.1,eps=.1;let N=10;const W=620,H=230,pic=svg(W,H,'How often each method goes left'),m=say(),am=(a,b)=>{let M=-Infinity,k=0,c=0;for(let i=0;i<a.length;i++){const v=b?a[i]+b[i]:a[i];if(v>M){M=v;k=i;c=1}else if(v===M&&Math.random()*++c<1)k=i}return k};
  function sim(dbl){const L=Array(E).fill(0);for(let r=0;r<R;r++){const A=[[0,0],[0,0]],Z=[Array(N).fill(0),Array(N).fill(0)];for(let e=0;e<E;e++){const a=Math.random()<eps?Math.floor(Math.random()*2):am(A[0],dbl&&A[1]),c=dbl&&Math.random()<.5?1:0,o=dbl?1-c:0;if(a){A[c][1]+=al*(0-A[c][1]);continue}L[e]++;A[c][0]+=al*(Z[o][am(Z[c])]-A[c][0]);const b=Math.random()<eps?Math.floor(Math.random()*N):am(Z[0],dbl&&Z[1]),k=dbl&&Math.random()<.5?1:0;Z[k][b]+=al*(-.1+gauss()-Z[k][b])}}return L.map(x=>100*x/R)}
  function draw(){const a=sim(false),b=sim(true),X=i=>44+i/(E-1)*430,Y=v=>H-34-v/100*(H-48);pic.replaceChildren(S('path',{d:`M44 10V${H-34}H474`,class:'axis'}),S('line',{x1:44,x2:474,y1:Y(5),y2:Y(5),class:'c-truth'}));[0,50,100].forEach(t=>pic.append(S('text',{x:38,y:Y(t)+4,class:'tick','text-anchor':'end'},t+'%')));[1,100,200,300].forEach(t=>pic.append(S('text',{x:X(t-1),y:H-16,class:'tick','text-anchor':'middle'},t)));pic.append(S('text',{x:X(150),y:H-2,class:'tick','text-anchor':'middle'},'episodes'));
    const line=(L,c)=>pic.append(S('path',{d:'M'+L.map((v,i)=>X(i).toFixed(1)+' '+Y(v).toFixed(1)).join('L'),class:c}));line(a,'c-o');line(b,'c-b');const tail=L=>L.slice(-15).reduce((x,y)=>x+y)/15,ya=Y(tail(a));let yb=Math.min(Y(tail(b)),Y(5)-12);if(Math.abs(ya-yb)<17)yb=ya+17>Y(5)-8?ya:ya+17;pic.append(S('text',{x:482,y:(Math.abs(ya-yb)<17?ya-17:ya)+4,class:'lab co'},'Q-learning'),S('text',{x:482,y:yb+4,class:'lab cb'},'double'),S('text',{x:482,y:Y(5)+10,class:'tick'},'best 5%'));
    m.textContent=`Average of ${R} runs. At worst, Q-learning goes left in ${Math.round(Math.max(...a))}% of the episodes, and double Q-learning in ${Math.round(Math.max(...b))}%. In the last 15 episodes: ${Math.round(tail(a))}% and ${Math.round(tail(b))}%.`}
  m.textContent='The runs are being computed.';body('d-bias').append(pic,m,slider('Actions in B',2,50,1,N,x=>x.toFixed(0),x=>{N=x;clearTimeout(m.t);m.t=setTimeout(draw,150)}));seen($('#d-bias'),draw);
})();

