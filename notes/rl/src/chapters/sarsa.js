/* one SARSA step per click */
(()=>{
  const al=.5,eps=.2,g=TDL.g;let L,s,a,n,ep,P,over;const pic=GRID.pic('Cliff grid with the agent and its path'),m=say(),m2=say(),tb=el('table',{class:'nums'}),wrap=el('div',{class:'scroll'},tb),cell=x=>`row ${Math.floor(x/GRID.C)+1}, column ${x%GRID.C+1}`;pic.classList.add('gridpic');
  const pick=x=>{const e=Math.random()<eps,b=e?Math.floor(Math.random()*4):L.pick(x,0);return[b,L.Q[x][b]<Math.max(...L.Q[x])]};
  function table(rows){tb.replaceChildren(el('thead',{},el('tr',{},...['Values of',...GRID.names].map(t=>el('th',{text:t})))),el('tbody',{},...rows.map(([t,q,h])=>el('tr',{},el('td',{text:t}),...q.map((v,i)=>el('td',i===h?{class:'bestq'}:{},neg(v,2)))))))}
  function draw(){const v=L.view();GRID.draw(pic,{...v,path:P,at:s})}
  function begin(){s=GRID.start;P=[s];over=false;ep++;[a]=pick(s);m.textContent=`Episode ${ep}. The agent is at the start and has picked “${GRID.names[a]}”.`;m2.textContent='No update yet.';table([['this state',L.Q[s],a]]);draw()}
  function step(){if(over)return begin();const old=L.Q[s][a],[x,r,d]=GRID.step(s,a,0),q0=L.Q[x].slice(),p=d?null:pick(x),t=r+(d?0:g*q0[p[0]]),was=s,act=a;L.Q[s][a]+=al*(t-old);L.seen.add(s);n++;
    m.textContent=`It took “${GRID.names[a]}”, got ${neg(r,0)} and is now in ${x===GRID.goal?'the goal':d?'the cliff':cell(x)}. `+(d?'The episode is over, so there is no next action.':`It picks “${GRID.names[p[0]]}” next${p[1]?', which is not the best action: it is exploring':''}.`);
    const c=L.Q[was][act]-old;m2.textContent=`${d?'The target is just the reward,':'Target:'} ${neg(r,0)}${d?'':` + 0.9 × ${q0[p[0]]<0?`(${neg(q0[p[0]],2)})`:neg(q0[p[0]],2)} = ${neg(t,2)}`}. The value of “${GRID.names[act]}” ${Math.abs(c)<.005?'stays at':c>0?'goes up from':'goes down from'} ${neg(old,2)}${Math.abs(c)<.005?'':` to ${neg(L.Q[was][act],2)}`}.`;
    const rows=[['state it left, after the update',L.Q[was],act]];if(!d)rows.push(['next state, before the update',q0,p[0]]);table(rows);P.push(x);s=x;if(d)over=true;else a=p[0];draw()}
  const finish=()=>{if(over)begin();let i=0;while(!over&&i++<3000)step()},many=()=>{for(let i=0;i<50;i++)L.episode(eps,al);ep+=50;begin();m2.textContent='50 episodes were played. Now go step by step again.'};
  const reset=()=>{L=TDL.make('s');n=0;ep=0;begin()};reset();
  body('d-step').append(pic,row(btn('Next step',step),btn('Finish the episode',finish),btn('Play 50 episodes',many),btn('Start over',reset,'btn quiet')),m,m2,wrap);
})();

/* learn the cliff grid */
(()=>{
  let mode='fixed',eps=.2,al=.1,L,hist,falls,n;const pic=GRID.pic('Cliff grid with the learned values and best actions'),W=620,H=190,ch=svg(W,H,'Average reward per episode during learning'),m=say();pic.classList.add('gridpic');
  const e=()=>mode==='none'?0:mode==='fixed'?eps:eps/Math.sqrt(1+n/25);
  function draw(){const p=L.path();GRID.draw(pic,{...L.view(),path:n?p[0]:[GRID.start],at:GRID.start});rewardChart(ch,W,H,[[hist,['c-b','cb'],'reward']],n);const k=Math.min(500,n),f=falls.slice(-k).reduce((x,y)=>x+y,0);
    m.textContent=n?`After ${n.toLocaleString('en')} episodes, with epsilon now ${e().toFixed(3).replace(/0$/,'')}. ${TDL.where(p)} In the last ${k} episodes it fell ${f} time${f===1?'':'s'}, and the average reward was ${neg(hist.slice(-k).reduce((x,y)=>x+y,0)/k,1)}.`:'Nothing learned yet.'}
  const run=k=>{for(let i=0;i<k;i++){const r=L.episode(e(),al);hist.push(r.R);falls.push(+r.fall);n++}draw()},reset=()=>{L=TDL.make('s');hist=[];falls=[];n=0;draw()};
  const se=slider('Epsilon at the start',.05,.5,.05,eps,x=>x.toFixed(2),x=>{eps=x;reset()});reset();
  body('d-learn').append(row(choice('Exploration',[['Constant epsilon','fixed'],['Shrinking epsilon','shrink'],['No exploration','none']],mode,v=>{mode=v;se.hidden=v==='none';reset()})),pic,row(btn('Run 1',()=>run(1)),btn('Run 100',()=>run(100)),btn('Run 2,000',()=>run(2000)),btn('Start over',reset,'btn quiet')),ch,m,se,slider('Step size',.05,1,.05,al,x=>x.toFixed(2),x=>{al=x;reset()}));
})();

